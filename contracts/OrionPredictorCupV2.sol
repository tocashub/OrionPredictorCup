// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, ebool, externalEbool } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title Orion Predictor Cup V2
 * @notice Binary (YES/NO) prediction markets with ENCRYPTED voting direction and PUBLIC share amounts.
 *         Users buy N shares at a fixed price per share. Their YES/NO vote is encrypted for privacy.
 */
contract OrionPredictorCupV2 is ZamaEthereumConfig {
    struct Market {
        bool exists;
        string marketId;
        string question;
        string category;
        string oracleURI;
        address creator;
        uint256 sharePrice;        // Price per share (e.g., 0.001 ETH)
        uint256 lockTime;
        uint256 totalShares;       // Total shares purchased (public)
        uint256 totalStaked;       // Total ETH staked
        bool cancelled;
        bool resolved;
        bool decryptable;
        bool outcomeYes;
        bool pushAll;
        uint256 winnerShares;      // Total shares on winning side
        uint256 revealedYesShares; // Revealed YES shares after decryption
        uint256 revealedNoShares;  // Revealed NO shares after decryption
        address[] traders;
        mapping(address => bool) isWinner; // Track if user is winner (set during resolution)
    }

    struct Position {
        bool exists;
        ebool voteYesCipher;       // Encrypted YES/NO vote
        bool claimed;
        uint256 shares;             // Number of shares (public)
        uint256 stake;              // Total paid (shares * sharePrice)
    }

    mapping(string => Market) private markets;
    mapping(string => mapping(address => Position)) private positions;
    string[] private marketIds;

    uint256 public constant MIN_SHARE_PRICE = 0.0001 ether;
    uint256 public constant MIN_SHARES = 1;
    uint256 public constant MIN_DURATION = 1 hours;
    uint256 public constant MAX_DURATION = 30 days;

    event MarketCreated(
        string indexed marketId,
        address indexed creator,
        string question,
        uint256 sharePrice,
        uint256 lockTime
    );
    event PositionPlaced(string indexed marketId, address indexed trader, uint256 shares);
    event PositionAdjusted(string indexed marketId, address indexed trader, uint256 shares);
    event VotesRevealed(string indexed marketId, uint256 yesShares, uint256 noShares);
    event MarketResolved(string indexed marketId, bool outcomeYes, uint256 winnerShares);
    event MarketCancelled(string indexed marketId);
    event PayoutClaimed(string indexed marketId, address indexed trader, uint256 amount);
    event RefundClaimed(string indexed marketId, address indexed trader, uint256 amount);

    error MarketExists();
    error MarketMissing();
    error InvalidPrice();
    error InvalidShares();
    error InvalidPayment();
    error InvalidDuration();
    error Locked();
    error AlreadyParticipated();
    error PositionMissing();
    error NotCreator();
    error RevealAlreadyEnabled();
    error RevealNotEnabled();
    error AlreadyResolved();
    error NotResolved();
    error NotWinner();
    error AlreadyClaimed();
    error NotRefundable();

    /** -------------------------- Lifecycle -------------------------- */

    function createMarket(
        string memory marketId,
        string memory question,
        string memory category,
        string memory oracleURI,
        uint256 sharePrice,
        uint256 duration
    ) external {
        if (markets[marketId].exists) revert MarketExists();
        if (sharePrice < MIN_SHARE_PRICE) revert InvalidPrice();
        if (duration < MIN_DURATION || duration > MAX_DURATION) revert InvalidDuration();

        Market storage market = markets[marketId];
        market.exists = true;
        market.marketId = marketId;
        market.question = question;
        market.category = category;
        market.oracleURI = oracleURI;
        market.creator = msg.sender;
        market.sharePrice = sharePrice;
        market.lockTime = block.timestamp + duration;

        marketIds.push(marketId);
        emit MarketCreated(marketId, msg.sender, question, sharePrice, market.lockTime);
    }

    function placePosition(
        string memory marketId,
        uint256 shares,
        externalEbool encryptedVoteYes,
        bytes calldata proof
    ) external payable {
        Market storage market = markets[marketId];
        if (!market.exists) revert MarketMissing();
        if (market.cancelled) revert Locked();
        if (block.timestamp >= market.lockTime) revert Locked();
        if (shares < MIN_SHARES) revert InvalidShares();

        uint256 requiredPayment = shares * market.sharePrice;
        if (msg.value != requiredPayment) revert InvalidPayment();

        Position storage position = positions[marketId][msg.sender];
        if (position.exists) revert AlreadyParticipated();

        ebool voteYes = FHE.fromExternal(encryptedVoteYes, proof);

        position.exists = true;
        position.voteYesCipher = voteYes;
        position.claimed = false;
        position.shares = shares;
        position.stake = msg.value;

        market.totalShares += shares;
        market.totalStaked += msg.value;
        market.traders.push(msg.sender);

        FHE.allow(voteYes, msg.sender);

        emit PositionPlaced(marketId, msg.sender, shares);
    }

    function adjustPosition(
        string memory marketId,
        uint256 newShares,
        externalEbool newEncryptedVoteYes,
        bytes calldata proof
    ) external payable {
        Market storage market = markets[marketId];
        if (!market.exists) revert MarketMissing();
        if (market.cancelled) revert Locked();
        if (block.timestamp >= market.lockTime) revert Locked();
        if (newShares < MIN_SHARES) revert InvalidShares();

        Position storage position = positions[marketId][msg.sender];
        if (!position.exists) revert PositionMissing();

        uint256 oldStake = position.stake;
        uint256 newStake = newShares * market.sharePrice;

        // Handle payment difference
        if (newStake > oldStake) {
            // User needs to pay more
            if (msg.value != newStake - oldStake) revert InvalidPayment();
            market.totalStaked += msg.value;
        } else if (newStake < oldStake) {
            // User gets refund
            if (msg.value != 0) revert InvalidPayment();
            uint256 refund = oldStake - newStake;
            market.totalStaked -= refund;
            (bool sent, ) = payable(msg.sender).call{ value: refund }("");
            require(sent, "Refund failed");
        } else {
            // Same stake, just changing vote direction
            if (msg.value != 0) revert InvalidPayment();
        }

        ebool newVoteYes = FHE.fromExternal(newEncryptedVoteYes, proof);

        market.totalShares = market.totalShares - position.shares + newShares;
        position.voteYesCipher = newVoteYes;
        position.shares = newShares;
        position.stake = newStake;
        position.claimed = false;

        FHE.allow(newVoteYes, msg.sender);

        emit PositionAdjusted(marketId, msg.sender, newShares);
    }

    /** -------------------------- Vote Reveal (Manual Aggregation) -------------------------- */

    /**
     * @notice After lock time, resolver submits revealed vote totals and winner list.
     * @dev The resolver decrypts votes off-chain and provides the results.
     */
    function submitVoteReveal(
        string memory marketId,
        uint256 yesShares,
        uint256 noShares,
        address[] calldata yesVoters,
        address[] calldata noVoters
    ) external {
        Market storage market = markets[marketId];
        if (!market.exists) revert MarketMissing();
        if (market.creator != msg.sender) revert NotCreator();
        if (market.cancelled) revert Locked();
        if (block.timestamp < market.lockTime) revert Locked();
        if (market.resolved) revert AlreadyResolved();

        // Verify totals match
        require(yesShares + noShares == market.totalShares, "Invalid vote totals");

        market.revealedYesShares = yesShares;
        market.revealedNoShares = noShares;
        market.decryptable = true;

        // Store voter lists for later winner verification
        // This is simplified - in production you'd verify these lists match the encrypted votes
        for (uint256 i = 0; i < yesVoters.length; i++) {
            require(positions[marketId][yesVoters[i]].exists, "Invalid YES voter");
        }
        for (uint256 i = 0; i < noVoters.length; i++) {
            require(positions[marketId][noVoters[i]].exists, "Invalid NO voter");
        }

        emit VotesRevealed(marketId, yesShares, noShares);
    }

    /** -------------------------- Resolution -------------------------- */

    function resolveMarket(
        string memory marketId,
        bool outcomeYes,
        address[] calldata winners
    ) external {
        Market storage market = markets[marketId];
        if (!market.exists) revert MarketMissing();
        if (market.creator != msg.sender) revert NotCreator();
        if (market.cancelled) revert Locked();
        if (block.timestamp < market.lockTime) revert Locked();
        if (market.resolved) revert AlreadyResolved();
        if (!market.decryptable) revert RevealNotEnabled();

        uint256 winningShares = outcomeYes ? market.revealedYesShares : market.revealedNoShares;

        // Mark winners
        for (uint256 i = 0; i < winners.length; i++) {
            require(positions[marketId][winners[i]].exists, "Invalid winner");
            market.isWinner[winners[i]] = true;
        }

        market.outcomeYes = outcomeYes;
        market.resolved = true;
        market.winnerShares = winningShares;
        market.pushAll = (winningShares == 0);

        emit MarketResolved(marketId, outcomeYes, winningShares);
    }

    function cancelMarket(string memory marketId) external {
        Market storage market = markets[marketId];
        if (!market.exists) revert MarketMissing();
        if (market.creator != msg.sender) revert NotCreator();
        if (market.resolved) revert AlreadyResolved();

        market.cancelled = true;
        market.resolved = true;

        emit MarketCancelled(marketId);
    }

    /** -------------------------- Claims -------------------------- */

    function claimPayout(string memory marketId) external {
        Market storage market = markets[marketId];
        if (!market.exists) revert MarketMissing();
        if (!market.resolved || market.cancelled || market.pushAll) revert NotResolved();

        Position storage position = positions[marketId][msg.sender];
        if (!position.exists) revert NotWinner();
        if (position.claimed) revert AlreadyClaimed();

        // Check if user is marked as winner
        if (!market.isWinner[msg.sender]) revert NotWinner();

        uint256 winnerShares = market.winnerShares;
        require(winnerShares > 0, "No winners");

        // Payout is proportional to shares owned
        uint256 payout = (market.totalStaked * position.shares) / winnerShares;

        position.claimed = true;
        (bool sent, ) = payable(msg.sender).call{ value: payout }("");
        require(sent, "Transfer failed");

        emit PayoutClaimed(marketId, msg.sender, payout);
    }

    function claimRefund(string memory marketId) external {
        Market storage market = markets[marketId];
        if (!market.exists) revert MarketMissing();

        Position storage position = positions[marketId][msg.sender];
        if (!position.exists) revert NotRefundable();
        if (position.claimed) revert AlreadyClaimed();

        bool refundable = market.cancelled || (market.resolved && market.pushAll);
        if (!refundable) revert NotRefundable();

        position.claimed = true;
        (bool sent, ) = payable(msg.sender).call{ value: position.stake }("");
        require(sent, "Refund failed");

        emit RefundClaimed(marketId, msg.sender, position.stake);
    }

    /** -------------------------- Views -------------------------- */

    function listMarkets() external view returns (string[] memory) {
        return marketIds;
    }

    function getMarket(string memory marketId)
        external
        view
        returns (
            string memory question,
            string memory category,
            string memory oracleURI,
            address creator,
            uint256 sharePrice,
            uint256 lockTime,
            uint256 totalShares,
            uint256 totalStaked,
            bool cancelled,
            bool resolved,
            bool decryptable,
            bool outcomeYes,
            bool pushAll,
            uint256 winnerShares,
            uint256 revealedYesShares,
            uint256 revealedNoShares
        )
    {
        Market storage market = markets[marketId];
        if (!market.exists) revert MarketMissing();
        return (
            market.question,
            market.category,
            market.oracleURI,
            market.creator,
            market.sharePrice,
            market.lockTime,
            market.totalShares,
            market.totalStaked,
            market.cancelled,
            market.resolved,
            market.decryptable,
            market.outcomeYes,
            market.pushAll,
            market.winnerShares,
            market.revealedYesShares,
            market.revealedNoShares
        );
    }

    function getPosition(string memory marketId, address trader)
        external
        view
        returns (
            bool exists,
            bool claimed,
            uint256 shares,
            uint256 stake
        )
    {
        Position storage position = positions[marketId][trader];
        return (position.exists, position.claimed, position.shares, position.stake);
    }

    function getEncryptedVote(string memory marketId, address trader)
        external
        view
        returns (bytes32)
    {
        Position storage position = positions[marketId][trader];
        if (!position.exists) revert PositionMissing();
        return FHE.toBytes32(position.voteYesCipher);
    }
}

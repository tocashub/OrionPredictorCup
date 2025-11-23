const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("OrionPredictorCupV2", function () {
  let contract;
  let owner;
  let user1;
  let user2;
  let user3;

  const MARKET_ID = "test-market-001";
  const QUESTION = "Will Bitcoin reach $150,000 by Q1 2025?";
  const CATEGORY = "crypto";
  const ORACLE_URI = "https://api.coingecko.com/api/v3/coins/bitcoin";
  const SHARE_PRICE = ethers.parseEther("0.001"); // 0.001 ETH per share
  const DURATION = 7 * 24 * 60 * 60; // 7 days

  beforeEach(async function () {
    [owner, user1, user2, user3] = await ethers.getSigners();

    const OrionPredictorCupV2 = await ethers.getContractFactory("OrionPredictorCupV2");
    contract = await OrionPredictorCupV2.deploy();
    await contract.waitForDeployment();
  });

  describe("Market Creation", function () {
    it("Should create a market successfully", async function () {
      const tx = await contract.createMarket(
        MARKET_ID,
        QUESTION,
        CATEGORY,
        ORACLE_URI,
        SHARE_PRICE,
        DURATION
      );

      await expect(tx).to.emit(contract, "MarketCreated");

      const market = await contract.getMarket(MARKET_ID);
      expect(market[0]).to.equal(QUESTION);
      expect(market[1]).to.equal(CATEGORY);
      expect(market[3]).to.equal(owner.address);
      expect(market[4]).to.equal(SHARE_PRICE);
    });

    it("Should reject market with duplicate ID", async function () {
      await contract.createMarket(
        MARKET_ID,
        QUESTION,
        CATEGORY,
        ORACLE_URI,
        SHARE_PRICE,
        DURATION
      );

      await expect(
        contract.createMarket(
          MARKET_ID,
          "Another question",
          CATEGORY,
          ORACLE_URI,
          SHARE_PRICE,
          DURATION
        )
      ).to.be.revertedWithCustomError(contract, "MarketAlreadyExists");
    });

    it("Should reject market with zero share price", async function () {
      await expect(
        contract.createMarket(
          MARKET_ID,
          QUESTION,
          CATEGORY,
          ORACLE_URI,
          0,
          DURATION
        )
      ).to.be.revertedWithCustomError(contract, "InvalidSharePrice");
    });

    it("Should reject market with invalid duration (too short)", async function () {
      await expect(
        contract.createMarket(
          MARKET_ID,
          QUESTION,
          CATEGORY,
          ORACLE_URI,
          SHARE_PRICE,
          30 * 60 // 30 minutes
        )
      ).to.be.revertedWithCustomError(contract, "InvalidDuration");
    });

    it("Should reject market with invalid duration (too long)", async function () {
      await expect(
        contract.createMarket(
          MARKET_ID,
          QUESTION,
          CATEGORY,
          ORACLE_URI,
          SHARE_PRICE,
          31 * 24 * 60 * 60 // 31 days
        )
      ).to.be.revertedWithCustomError(contract, "InvalidDuration");
    });

    it("Should list all created markets", async function () {
      await contract.createMarket(MARKET_ID, QUESTION, CATEGORY, ORACLE_URI, SHARE_PRICE, DURATION);
      await contract.createMarket("market-002", "Question 2", CATEGORY, ORACLE_URI, SHARE_PRICE, DURATION);

      const markets = await contract.listMarkets();
      expect(markets.length).to.equal(2);
      expect(markets[0]).to.equal(MARKET_ID);
      expect(markets[1]).to.equal("market-002");
    });
  });

  describe("Position Placement", function () {
    beforeEach(async function () {
      await contract.createMarket(
        MARKET_ID,
        QUESTION,
        CATEGORY,
        ORACLE_URI,
        SHARE_PRICE,
        DURATION
      );
    });

    it("Should place position with correct payment", async function () {
      const shares = 10n;
      const requiredPayment = SHARE_PRICE * shares;
      const encryptedVote = ethers.randomBytes(32);
      const proof = ethers.randomBytes(64);

      await expect(
        contract.connect(user1).placePosition(
          MARKET_ID,
          shares,
          encryptedVote,
          proof,
          { value: requiredPayment }
        )
      )
        .to.emit(contract, "PositionPlaced")
        .withArgs(MARKET_ID, user1.address, shares);

      const position = await contract.getPosition(MARKET_ID, user1.address);
      expect(position[0]).to.be.true; // exists
      expect(position[2]).to.equal(shares); // shares
      expect(position[3]).to.equal(requiredPayment); // stake
    });

    it("Should reject position with incorrect payment", async function () {
      const shares = 10n;
      const incorrectPayment = SHARE_PRICE * shares - 1n;
      const encryptedVote = ethers.randomBytes(32);
      const proof = ethers.randomBytes(64);

      await expect(
        contract.connect(user1).placePosition(
          MARKET_ID,
          shares,
          encryptedVote,
          proof,
          { value: incorrectPayment }
        )
      ).to.be.revertedWithCustomError(contract, "InvalidPayment");
    });

    it("Should reject position with zero shares", async function () {
      const encryptedVote = ethers.randomBytes(32);
      const proof = ethers.randomBytes(64);

      await expect(
        contract.connect(user1).placePosition(
          MARKET_ID,
          0,
          encryptedVote,
          proof,
          { value: 0 }
        )
      ).to.be.revertedWithCustomError(contract, "InvalidShares");
    });

    it("Should reject position on non-existent market", async function () {
      const shares = 10n;
      const payment = SHARE_PRICE * shares;
      const encryptedVote = ethers.randomBytes(32);
      const proof = ethers.randomBytes(64);

      await expect(
        contract.connect(user1).placePosition(
          "non-existent-market",
          shares,
          encryptedVote,
          proof,
          { value: payment }
        )
      ).to.be.revertedWithCustomError(contract, "MarketNotFound");
    });

    it("Should reject position after market lock time", async function () {
      await time.increase(DURATION + 1);

      const shares = 10n;
      const payment = SHARE_PRICE * shares;
      const encryptedVote = ethers.randomBytes(32);
      const proof = ethers.randomBytes(64);

      await expect(
        contract.connect(user1).placePosition(
          MARKET_ID,
          shares,
          encryptedVote,
          proof,
          { value: payment }
        )
      ).to.be.revertedWithCustomError(contract, "MarketLocked");
    });

    it("Should reject duplicate position from same user", async function () {
      const shares = 10n;
      const payment = SHARE_PRICE * shares;
      const encryptedVote = ethers.randomBytes(32);
      const proof = ethers.randomBytes(64);

      await contract.connect(user1).placePosition(
        MARKET_ID,
        shares,
        encryptedVote,
        proof,
        { value: payment }
      );

      await expect(
        contract.connect(user1).placePosition(
          MARKET_ID,
          shares,
          encryptedVote,
          proof,
          { value: payment }
        )
      ).to.be.revertedWithCustomError(contract, "PositionExists");
    });

    it("Should update total shares and total staked correctly", async function () {
      const shares1 = 10n;
      const shares2 = 20n;
      const payment1 = SHARE_PRICE * shares1;
      const payment2 = SHARE_PRICE * shares2;

      await contract.connect(user1).placePosition(
        MARKET_ID,
        shares1,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: payment1 }
      );

      await contract.connect(user2).placePosition(
        MARKET_ID,
        shares2,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: payment2 }
      );

      const market = await contract.getMarket(MARKET_ID);
      expect(market[6]).to.equal(shares1 + shares2); // totalShares
      expect(market[7]).to.equal(payment1 + payment2); // totalStaked
    });
  });

  describe("Position Adjustment", function () {
    beforeEach(async function () {
      await contract.createMarket(
        MARKET_ID,
        QUESTION,
        CATEGORY,
        ORACLE_URI,
        SHARE_PRICE,
        DURATION
      );

      // User1 places initial position
      const shares = 10n;
      const payment = SHARE_PRICE * shares;
      await contract.connect(user1).placePosition(
        MARKET_ID,
        shares,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: payment }
      );
    });

    it("Should adjust position with additional shares", async function () {
      const newShares = 20n;
      const additionalPayment = SHARE_PRICE * (newShares - 10n);

      await expect(
        contract.connect(user1).adjustPosition(
          MARKET_ID,
          newShares,
          ethers.randomBytes(32),
          ethers.randomBytes(64),
          { value: additionalPayment }
        )
      )
        .to.emit(contract, "PositionAdjusted")
        .withArgs(MARKET_ID, user1.address, newShares);

      const position = await contract.getPosition(MARKET_ID, user1.address);
      expect(position[2]).to.equal(newShares);
    });

    it("Should adjust position with fewer shares (refund)", async function () {
      const newShares = 5n;

      await expect(
        contract.connect(user1).adjustPosition(
          MARKET_ID,
          newShares,
          ethers.randomBytes(32),
          ethers.randomBytes(64),
          { value: 0 }
        )
      )
        .to.emit(contract, "PositionAdjusted")
        .withArgs(MARKET_ID, user1.address, newShares);

      const position = await contract.getPosition(MARKET_ID, user1.address);
      expect(position[2]).to.equal(newShares);
    });

    it("Should reject adjustment to same shares", async function () {
      await expect(
        contract.connect(user1).adjustPosition(
          MARKET_ID,
          10n,
          ethers.randomBytes(32),
          ethers.randomBytes(64),
          { value: 0 }
        )
      ).to.be.revertedWithCustomError(contract, "InvalidShares");
    });

    it("Should reject adjustment without existing position", async function () {
      await expect(
        contract.connect(user2).adjustPosition(
          MARKET_ID,
          20n,
          ethers.randomBytes(32),
          ethers.randomBytes(64),
          { value: SHARE_PRICE * 20n }
        )
      ).to.be.revertedWithCustomError(contract, "NoPosition");
    });
  });

  describe("Market Resolution", function () {
    beforeEach(async function () {
      await contract.createMarket(
        MARKET_ID,
        QUESTION,
        CATEGORY,
        ORACLE_URI,
        SHARE_PRICE,
        DURATION
      );

      // Three users place positions
      await contract.connect(user1).placePosition(
        MARKET_ID,
        50n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 50n }
      );

      await contract.connect(user2).placePosition(
        MARKET_ID,
        30n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 30n }
      );

      await contract.connect(user3).placePosition(
        MARKET_ID,
        20n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 20n }
      );

      // Submit vote reveal
      await contract.submitVoteReveal(
        MARKET_ID,
        80n, // 50 + 30 shares voted YES
        20n, // 20 shares voted NO
        [user1.address, user2.address],
        [user3.address]
      );
    });

    it("Should resolve market with YES outcome", async function () {
      await expect(
        contract.resolveMarket(
          MARKET_ID,
          true, // YES wins
          [user1.address, user2.address]
        )
      )
        .to.emit(contract, "MarketResolved")
        .withArgs(MARKET_ID, true, 80n);

      const market = await contract.getMarket(MARKET_ID);
      expect(market[9]).to.be.true; // resolved
      expect(market[11]).to.be.true; // outcomeYes
      expect(market[13]).to.equal(80n); // winnerShares
    });

    it("Should resolve market with NO outcome", async function () {
      await expect(
        contract.resolveMarket(
          MARKET_ID,
          false, // NO wins
          [user3.address]
        )
      )
        .to.emit(contract, "MarketResolved")
        .withArgs(MARKET_ID, false, 20n);

      const market = await contract.getMarket(MARKET_ID);
      expect(market[9]).to.be.true; // resolved
      expect(market[11]).to.be.false; // outcomeYes
      expect(market[13]).to.equal(20n); // winnerShares
    });

    it("Should reject resolution before vote reveal", async function () {
      await contract.createMarket(
        "market-002",
        "Question 2",
        CATEGORY,
        ORACLE_URI,
        SHARE_PRICE,
        DURATION
      );

      await expect(
        contract.resolveMarket(
          "market-002",
          true,
          []
        )
      ).to.be.revertedWithCustomError(contract, "VotesNotRevealed");
    });

    it("Should reject duplicate resolution", async function () {
      await contract.resolveMarket(
        MARKET_ID,
        true,
        [user1.address, user2.address]
      );

      await expect(
        contract.resolveMarket(
          MARKET_ID,
          true,
          [user1.address, user2.address]
        )
      ).to.be.revertedWithCustomError(contract, "MarketAlreadyResolved");
    });

    it("Should reject resolution by non-creator", async function () {
      await expect(
        contract.connect(user1).resolveMarket(
          MARKET_ID,
          true,
          [user1.address, user2.address]
        )
      ).to.be.revertedWithCustomError(contract, "NotMarketCreator");
    });
  });

  describe("Payout Claims", function () {
    beforeEach(async function () {
      await contract.createMarket(
        MARKET_ID,
        QUESTION,
        CATEGORY,
        ORACLE_URI,
        SHARE_PRICE,
        DURATION
      );

      // Place positions
      await contract.connect(user1).placePosition(
        MARKET_ID,
        50n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 50n }
      );

      await contract.connect(user2).placePosition(
        MARKET_ID,
        30n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 30n }
      );

      await contract.connect(user3).placePosition(
        MARKET_ID,
        20n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 20n }
      );

      // Submit vote reveal and resolve
      await contract.submitVoteReveal(
        MARKET_ID,
        80n,
        20n,
        [user1.address, user2.address],
        [user3.address]
      );

      await contract.resolveMarket(
        MARKET_ID,
        true,
        [user1.address, user2.address]
      );
    });

    it("Should calculate proportional payout correctly", async function () {
      const totalStaked = SHARE_PRICE * 100n; // 50 + 30 + 20 shares
      const winnerShares = 80n; // 50 + 30

      const user1Shares = 50n;
      const expectedPayout = (totalStaked * user1Shares) / winnerShares;

      const balanceBefore = await ethers.provider.getBalance(user1.address);
      const tx = await contract.connect(user1).claimPayout(MARKET_ID);
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      const balanceAfter = await ethers.provider.getBalance(user1.address);

      expect(balanceAfter + gasUsed - balanceBefore).to.equal(expectedPayout);
    });

    it("Should emit PayoutClaimed event", async function () {
      const totalStaked = SHARE_PRICE * 100n;
      const user2Shares = 30n;
      const winnerShares = 80n;
      const expectedPayout = (totalStaked * user2Shares) / winnerShares;

      await expect(contract.connect(user2).claimPayout(MARKET_ID))
        .to.emit(contract, "PayoutClaimed")
        .withArgs(MARKET_ID, user2.address, expectedPayout);
    });

    it("Should reject claim by loser", async function () {
      await expect(
        contract.connect(user3).claimPayout(MARKET_ID)
      ).to.be.revertedWithCustomError(contract, "NotWinner");
    });

    it("Should reject duplicate claim", async function () {
      await contract.connect(user1).claimPayout(MARKET_ID);

      await expect(
        contract.connect(user1).claimPayout(MARKET_ID)
      ).to.be.revertedWithCustomError(contract, "AlreadyClaimed");
    });

    it("Should reject claim on unresolved market", async function () {
      await contract.createMarket(
        "market-002",
        "Question 2",
        CATEGORY,
        ORACLE_URI,
        SHARE_PRICE,
        DURATION
      );

      await contract.connect(user1).placePosition(
        "market-002",
        10n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 10n }
      );

      await expect(
        contract.connect(user1).claimPayout("market-002")
      ).to.be.revertedWithCustomError(contract, "MarketNotResolved");
    });
  });

  describe("Refund Claims", function () {
    beforeEach(async function () {
      await contract.createMarket(
        MARKET_ID,
        QUESTION,
        CATEGORY,
        ORACLE_URI,
        SHARE_PRICE,
        DURATION
      );

      await contract.connect(user1).placePosition(
        MARKET_ID,
        50n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 50n }
      );

      await contract.connect(user2).placePosition(
        MARKET_ID,
        30n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 30n }
      );
    });

    it("Should process refund after market cancellation", async function () {
      await contract.cancelMarket(MARKET_ID);

      const user1Stake = SHARE_PRICE * 50n;
      const balanceBefore = await ethers.provider.getBalance(user1.address);
      const tx = await contract.connect(user1).claimRefund(MARKET_ID);
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      const balanceAfter = await ethers.provider.getBalance(user1.address);

      expect(balanceAfter + gasUsed - balanceBefore).to.equal(user1Stake);
    });

    it("Should emit RefundClaimed event", async function () {
      await contract.cancelMarket(MARKET_ID);
      const user2Stake = SHARE_PRICE * 30n;

      await expect(contract.connect(user2).claimRefund(MARKET_ID))
        .to.emit(contract, "RefundClaimed")
        .withArgs(MARKET_ID, user2.address, user2Stake);
    });

    it("Should reject refund on non-cancelled market", async function () {
      await expect(
        contract.connect(user1).claimRefund(MARKET_ID)
      ).to.be.revertedWithCustomError(contract, "MarketNotCancelled");
    });

    it("Should reject duplicate refund", async function () {
      await contract.cancelMarket(MARKET_ID);
      await contract.connect(user1).claimRefund(MARKET_ID);

      await expect(
        contract.connect(user1).claimRefund(MARKET_ID)
      ).to.be.revertedWithCustomError(contract, "AlreadyClaimed");
    });
  });

  describe("Market Cancellation", function () {
    beforeEach(async function () {
      await contract.createMarket(
        MARKET_ID,
        QUESTION,
        CATEGORY,
        ORACLE_URI,
        SHARE_PRICE,
        DURATION
      );
    });

    it("Should cancel market successfully", async function () {
      await expect(contract.cancelMarket(MARKET_ID))
        .to.emit(contract, "MarketCancelled")
        .withArgs(MARKET_ID);

      const market = await contract.getMarket(MARKET_ID);
      expect(market[8]).to.be.true; // cancelled
    });

    it("Should reject cancellation by non-creator", async function () {
      await expect(
        contract.connect(user1).cancelMarket(MARKET_ID)
      ).to.be.revertedWithCustomError(contract, "NotMarketCreator");
    });

    it("Should reject duplicate cancellation", async function () {
      await contract.cancelMarket(MARKET_ID);

      await expect(
        contract.cancelMarket(MARKET_ID)
      ).to.be.revertedWithCustomError(contract, "MarketAlreadyCancelled");
    });
  });
});

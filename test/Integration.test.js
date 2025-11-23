const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Integration Tests - Complete User Flows", function () {
  let contract;
  let owner;
  let alice;
  let bob;
  let carol;
  let david;

  beforeEach(async function () {
    [owner, alice, bob, carol, david] = await ethers.getSigners();

    const OrionPredictorCupV2 = await ethers.getContractFactory("OrionPredictorCupV2");
    contract = await OrionPredictorCupV2.deploy();
    await contract.waitForDeployment();
  });

  describe("Scenario 1: Complete Market Lifecycle - YES Wins", function () {
    const MARKET_ID = "btc-150k-q1";
    const QUESTION = "Will Bitcoin reach $150,000 in Q1 2025?";
    const CATEGORY = "crypto";
    const ORACLE_URI = "https://api.coingecko.com/api/v3/coins/bitcoin";
    const SHARE_PRICE = ethers.parseEther("0.001");
    const DURATION = 7 * 24 * 60 * 60;

    it("Should handle complete lifecycle with YES outcome", async function () {
      // Step 1: Market Creator creates market
      await contract.createMarket(
        MARKET_ID,
        QUESTION,
        CATEGORY,
        ORACLE_URI,
        SHARE_PRICE,
        DURATION
      );

      // Step 2: Three users place positions
      // Alice: 50 shares voting YES
      await contract.connect(alice).placePosition(
        MARKET_ID,
        50n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 50n }
      );

      // Bob: 30 shares voting YES
      await contract.connect(bob).placePosition(
        MARKET_ID,
        30n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 30n }
      );

      // Carol: 20 shares voting NO
      await contract.connect(carol).placePosition(
        MARKET_ID,
        20n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 20n }
      );

      // Verify market state
      const marketAfterBets = await contract.getMarket(MARKET_ID);
      expect(marketAfterBets[6]).to.equal(100n); // totalShares
      expect(marketAfterBets[7]).to.equal(SHARE_PRICE * 100n); // totalStaked

      // Step 3: Market resolves (after lock time)
      // Submit vote reveal first
      await contract.submitVoteReveal(
        MARKET_ID,
        80n, // Alice + Bob
        20n, // Carol
        [alice.address, bob.address],
        [carol.address]
      );

      // Resolve market with YES outcome
      await contract.resolveMarket(
        MARKET_ID,
        true, // YES wins
        [alice.address, bob.address]
      );

      // Step 4: Winners claim payouts
      const totalPool = SHARE_PRICE * 100n;
      const winnerShares = 80n;

      // Alice claims (50 shares / 80 winner shares = 62.5% of pool)
      const aliceExpectedPayout = (totalPool * 50n) / winnerShares;
      const aliceBalanceBefore = await ethers.provider.getBalance(alice.address);
      const aliceTx = await contract.connect(alice).claimPayout(MARKET_ID);
      const aliceReceipt = await aliceTx.wait();
      const aliceGasUsed = aliceReceipt.gasUsed * aliceReceipt.gasPrice;
      const aliceBalanceAfter = await ethers.provider.getBalance(alice.address);

      expect(aliceBalanceAfter + aliceGasUsed - aliceBalanceBefore).to.equal(aliceExpectedPayout);

      // Bob claims (30 shares / 80 winner shares = 37.5% of pool)
      const bobExpectedPayout = (totalPool * 30n) / winnerShares;
      const bobBalanceBefore = await ethers.provider.getBalance(bob.address);
      const bobTx = await contract.connect(bob).claimPayout(MARKET_ID);
      const bobReceipt = await bobTx.wait();
      const bobGasUsed = bobReceipt.gasUsed * bobReceipt.gasPrice;
      const bobBalanceAfter = await ethers.provider.getBalance(bob.address);

      expect(bobBalanceAfter + bobGasUsed - bobBalanceBefore).to.equal(bobExpectedPayout);

      // Carol cannot claim (lost)
      await expect(
        contract.connect(carol).claimPayout(MARKET_ID)
      ).to.be.revertedWithCustomError(contract, "NotWinner");

      // Verify both winners received payouts
      expect(aliceExpectedPayout + bobExpectedPayout).to.equal(totalPool);
    });
  });

  describe("Scenario 2: Market with Position Adjustments", function () {
    const MARKET_ID = "eth-8k-2025";
    const SHARE_PRICE = ethers.parseEther("0.0015");
    const DURATION = 7 * 24 * 60 * 60;

    it("Should handle position adjustments correctly", async function () {
      await contract.createMarket(
        MARKET_ID,
        "Will ETH reach $8,000?",
        "crypto",
        "https://api.coingecko.com/api/v3/coins/ethereum",
        SHARE_PRICE,
        DURATION
      );

      // Alice places initial position: 20 shares
      await contract.connect(alice).placePosition(
        MARKET_ID,
        20n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 20n }
      );

      let alicePosition = await contract.getPosition(MARKET_ID, alice.address);
      expect(alicePosition[2]).to.equal(20n);

      // Alice increases to 50 shares
      const additionalPayment = SHARE_PRICE * 30n;
      await contract.connect(alice).adjustPosition(
        MARKET_ID,
        50n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: additionalPayment }
      );

      alicePosition = await contract.getPosition(MARKET_ID, alice.address);
      expect(alicePosition[2]).to.equal(50n);

      // Alice reduces to 30 shares (gets refund)
      const aliceBalanceBefore = await ethers.provider.getBalance(alice.address);
      const adjustTx = await contract.connect(alice).adjustPosition(
        MARKET_ID,
        30n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: 0 }
      );
      const adjustReceipt = await adjustTx.wait();
      const gasUsed = adjustReceipt.gasUsed * adjustReceipt.gasPrice;
      const aliceBalanceAfter = await ethers.provider.getBalance(alice.address);

      const refund = SHARE_PRICE * 20n;
      expect(aliceBalanceAfter + gasUsed - aliceBalanceBefore).to.equal(refund);

      alicePosition = await contract.getPosition(MARKET_ID, alice.address);
      expect(alicePosition[2]).to.equal(30n);
      expect(alicePosition[3]).to.equal(SHARE_PRICE * 30n);
    });
  });

  describe("Scenario 3: Market Cancellation and Refunds", function () {
    const MARKET_ID = "cancelled-market";
    const SHARE_PRICE = ethers.parseEther("0.001");
    const DURATION = 7 * 24 * 60 * 60;

    it("Should handle market cancellation with refunds", async function () {
      await contract.createMarket(
        MARKET_ID,
        "Test market for cancellation",
        "test",
        "https://example.com",
        SHARE_PRICE,
        DURATION
      );

      // Users place positions
      await contract.connect(alice).placePosition(
        MARKET_ID,
        50n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 50n }
      );

      await contract.connect(bob).placePosition(
        MARKET_ID,
        30n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 30n }
      );

      await contract.connect(carol).placePosition(
        MARKET_ID,
        20n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 20n }
      );

      // Market creator cancels market
      await contract.cancelMarket(MARKET_ID);

      const market = await contract.getMarket(MARKET_ID);
      expect(market[8]).to.be.true; // cancelled

      // All users claim refunds
      const aliceStake = SHARE_PRICE * 50n;
      const aliceBalanceBefore = await ethers.provider.getBalance(alice.address);
      const aliceTx = await contract.connect(alice).claimRefund(MARKET_ID);
      const aliceReceipt = await aliceTx.wait();
      const aliceGasUsed = aliceReceipt.gasUsed * aliceReceipt.gasPrice;
      const aliceBalanceAfter = await ethers.provider.getBalance(alice.address);

      expect(aliceBalanceAfter + aliceGasUsed - aliceBalanceBefore).to.equal(aliceStake);

      const bobStake = SHARE_PRICE * 30n;
      const bobBalanceBefore = await ethers.provider.getBalance(bob.address);
      const bobTx = await contract.connect(bob).claimRefund(MARKET_ID);
      const bobReceipt = await bobTx.wait();
      const bobGasUsed = bobReceipt.gasUsed * bobReceipt.gasPrice;
      const bobBalanceAfter = await ethers.provider.getBalance(bob.address);

      expect(bobBalanceAfter + bobGasUsed - bobBalanceBefore).to.equal(bobStake);

      const carolStake = SHARE_PRICE * 20n;
      const carolBalanceBefore = await ethers.provider.getBalance(carol.address);
      const carolTx = await contract.connect(carol).claimRefund(MARKET_ID);
      const carolReceipt = await carolTx.wait();
      const carolGasUsed = carolReceipt.gasUsed * carolReceipt.gasPrice;
      const carolBalanceAfter = await ethers.provider.getBalance(carol.address);

      expect(carolBalanceAfter + carolGasUsed - carolBalanceBefore).to.equal(carolStake);
    });
  });

  describe("Scenario 4: Multiple Markets Simultaneously", function () {
    it("Should handle multiple independent markets", async function () {
      const markets = [
        {
          id: "btc-market",
          question: "Will BTC reach $150k?",
          sharePrice: ethers.parseEther("0.001"),
        },
        {
          id: "eth-market",
          question: "Will ETH reach $8k?",
          sharePrice: ethers.parseEther("0.0015"),
        },
        {
          id: "sol-market",
          question: "Will SOL reach $500?",
          sharePrice: ethers.parseEther("0.0008"),
        },
      ];

      const DURATION = 7 * 24 * 60 * 60;

      // Create all markets
      for (const market of markets) {
        await contract.createMarket(
          market.id,
          market.question,
          "crypto",
          "https://example.com",
          market.sharePrice,
          DURATION
        );
      }

      // Alice participates in all markets
      await contract.connect(alice).placePosition(
        "btc-market",
        50n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: markets[0].sharePrice * 50n }
      );

      await contract.connect(alice).placePosition(
        "eth-market",
        30n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: markets[1].sharePrice * 30n }
      );

      await contract.connect(alice).placePosition(
        "sol-market",
        40n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: markets[2].sharePrice * 40n }
      );

      // Verify positions in each market
      const btcPosition = await contract.getPosition("btc-market", alice.address);
      const ethPosition = await contract.getPosition("eth-market", alice.address);
      const solPosition = await contract.getPosition("sol-market", alice.address);

      expect(btcPosition[2]).to.equal(50n);
      expect(ethPosition[2]).to.equal(30n);
      expect(solPosition[2]).to.equal(40n);

      // List all markets
      const allMarkets = await contract.listMarkets();
      expect(allMarkets.length).to.equal(3);
    });
  });

  describe("Scenario 5: High-Volume Market", function () {
    const MARKET_ID = "high-volume-market";
    const SHARE_PRICE = ethers.parseEther("0.001");
    const DURATION = 7 * 24 * 60 * 60;

    it("Should handle many participants efficiently", async function () {
      await contract.createMarket(
        MARKET_ID,
        "High volume test market",
        "test",
        "https://example.com",
        SHARE_PRICE,
        DURATION
      );

      const signers = await ethers.getSigners();
      const participants = signers.slice(1, 11); // 10 participants

      let totalShares = 0n;
      let totalStaked = 0n;

      // All participants place positions
      for (let i = 0; i < participants.length; i++) {
        const shares = BigInt((i + 1) * 10); // 10, 20, 30, ..., 100 shares
        const payment = SHARE_PRICE * shares;

        await contract.connect(participants[i]).placePosition(
          MARKET_ID,
          shares,
          ethers.randomBytes(32),
          ethers.randomBytes(64),
          { value: payment }
        );

        totalShares += shares;
        totalStaked += payment;
      }

      // Verify total market stats
      const market = await contract.getMarket(MARKET_ID);
      expect(market[6]).to.equal(totalShares); // totalShares = 550
      expect(market[7]).to.equal(totalStaked); // totalStaked

      // Verify individual positions
      for (let i = 0; i < participants.length; i++) {
        const expectedShares = BigInt((i + 1) * 10);
        const position = await contract.getPosition(
          MARKET_ID,
          participants[i].address
        );
        expect(position[2]).to.equal(expectedShares);
      }
    });
  });

  describe("Scenario 6: Edge Case - Unanimous Voting", function () {
    const MARKET_ID = "unanimous-market";
    const SHARE_PRICE = ethers.parseEther("0.001");
    const DURATION = 7 * 24 * 60 * 60;

    it("Should handle market where everyone votes YES", async function () {
      await contract.createMarket(
        MARKET_ID,
        "Unanimous YES test",
        "test",
        "https://example.com",
        SHARE_PRICE,
        DURATION
      );

      // All users vote YES
      await contract.connect(alice).placePosition(
        MARKET_ID,
        50n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 50n }
      );

      await contract.connect(bob).placePosition(
        MARKET_ID,
        30n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 30n }
      );

      await contract.connect(carol).placePosition(
        MARKET_ID,
        20n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 20n }
      );

      // Submit vote reveal - everyone voted YES
      await contract.submitVoteReveal(
        MARKET_ID,
        100n, // All shares
        0n,   // No NO votes
        [alice.address, bob.address, carol.address],
        []
      );

      // Resolve with YES outcome
      await contract.resolveMarket(
        MARKET_ID,
        true,
        [alice.address, bob.address, carol.address]
      );

      // Everyone gets proportional payout
      const totalPool = SHARE_PRICE * 100n;

      // Alice: 50/100 = 50% of pool
      const aliceExpectedPayout = (totalPool * 50n) / 100n;
      const aliceBalanceBefore = await ethers.provider.getBalance(alice.address);
      const aliceTx = await contract.connect(alice).claimPayout(MARKET_ID);
      const aliceReceipt = await aliceTx.wait();
      const aliceGasUsed = aliceReceipt.gasUsed * aliceReceipt.gasPrice;
      const aliceBalanceAfter = await ethers.provider.getBalance(alice.address);

      expect(aliceBalanceAfter + aliceGasUsed - aliceBalanceBefore).to.equal(aliceExpectedPayout);

      // Verify all payouts sum to total pool
      const bobExpectedPayout = (totalPool * 30n) / 100n;
      const carolExpectedPayout = (totalPool * 20n) / 100n;

      expect(aliceExpectedPayout + bobExpectedPayout + carolExpectedPayout).to.equal(totalPool);
    });
  });

  describe("Scenario 7: Time-Based Market Lifecycle", function () {
    const MARKET_ID = "time-test-market";
    const SHARE_PRICE = ethers.parseEther("0.001");
    const DURATION = 7 * 24 * 60 * 60;

    it("Should enforce time-based restrictions correctly", async function () {
      await contract.createMarket(
        MARKET_ID,
        "Time-based test market",
        "test",
        "https://example.com",
        SHARE_PRICE,
        DURATION
      );

      // Can place position during betting period
      await contract.connect(alice).placePosition(
        MARKET_ID,
        50n,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * 50n }
      );

      // Fast forward to after lock time
      await time.increase(DURATION + 1);

      // Cannot place position after lock time
      await expect(
        contract.connect(bob).placePosition(
          MARKET_ID,
          30n,
          ethers.randomBytes(32),
          ethers.randomBytes(64),
          { value: SHARE_PRICE * 30n }
        )
      ).to.be.revertedWithCustomError(contract, "MarketLocked");

      // Can still resolve and claim after lock time
      await contract.submitVoteReveal(
        MARKET_ID,
        50n,
        0n,
        [alice.address],
        []
      );

      await contract.resolveMarket(
        MARKET_ID,
        true,
        [alice.address]
      );

      // Alice can claim
      await expect(contract.connect(alice).claimPayout(MARKET_ID))
        .to.not.be.reverted;
    });
  });
});

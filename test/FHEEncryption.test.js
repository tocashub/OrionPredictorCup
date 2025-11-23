const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FHE Encryption Tests", function () {
  let contract;
  let owner;
  let user1;
  let user2;

  const MARKET_ID = "fhe-test-market";
  const QUESTION = "Test FHE encryption";
  const CATEGORY = "test";
  const ORACLE_URI = "https://example.com";
  const SHARE_PRICE = ethers.parseEther("0.001");
  const DURATION = 7 * 24 * 60 * 60;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    const OrionPredictorCupV2 = await ethers.getContractFactory("OrionPredictorCupV2");
    contract = await OrionPredictorCupV2.deploy();
    await contract.waitForDeployment();

    await contract.createMarket(
      MARKET_ID,
      QUESTION,
      CATEGORY,
      ORACLE_URI,
      SHARE_PRICE,
      DURATION
    );
  });

  describe("Encrypted Vote Storage", function () {
    it("Should store encrypted vote for user", async function () {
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

      const storedEncryptedVote = await contract.getEncryptedVote(
        MARKET_ID,
        user1.address
      );

      expect(storedEncryptedVote).to.equal(ethers.hexlify(encryptedVote));
    });

    it("Should store different encrypted votes for different users", async function () {
      const shares = 10n;
      const payment = SHARE_PRICE * shares;
      const encryptedVote1 = ethers.randomBytes(32);
      const encryptedVote2 = ethers.randomBytes(32);
      const proof = ethers.randomBytes(64);

      await contract.connect(user1).placePosition(
        MARKET_ID,
        shares,
        encryptedVote1,
        proof,
        { value: payment }
      );

      await contract.connect(user2).placePosition(
        MARKET_ID,
        shares,
        encryptedVote2,
        proof,
        { value: payment }
      );

      const vote1 = await contract.getEncryptedVote(MARKET_ID, user1.address);
      const vote2 = await contract.getEncryptedVote(MARKET_ID, user2.address);

      expect(vote1).to.not.equal(vote2);
      expect(vote1).to.equal(ethers.hexlify(encryptedVote1));
      expect(vote2).to.equal(ethers.hexlify(encryptedVote2));
    });

    it("Should return zero bytes for non-existent position", async function () {
      const encryptedVote = await contract.getEncryptedVote(
        MARKET_ID,
        user1.address
      );

      expect(encryptedVote).to.equal(ethers.ZeroHash);
    });
  });

  describe("Vote Privacy", function () {
    it("Should keep votes private until reveal", async function () {
      const shares1 = 50n;
      const shares2 = 30n;
      const shares3 = 20n;

      await contract.connect(user1).placePosition(
        MARKET_ID,
        shares1,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * shares1 }
      );

      await contract.connect(user2).placePosition(
        MARKET_ID,
        shares2,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * shares2 }
      );

      await contract.connect(owner).placePosition(
        MARKET_ID,
        shares3,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * shares3 }
      );

      const market = await contract.getMarket(MARKET_ID);

      // Before reveal, revealedYesShares and revealedNoShares should be 0
      expect(market[14]).to.equal(0n); // revealedYesShares
      expect(market[15]).to.equal(0n); // revealedNoShares

      // But total shares should be known (public)
      expect(market[6]).to.equal(shares1 + shares2 + shares3);
    });

    it("Should reveal votes only after submitVoteReveal", async function () {
      const shares1 = 50n;
      const shares2 = 30n;
      const shares3 = 20n;

      await contract.connect(user1).placePosition(
        MARKET_ID,
        shares1,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * shares1 }
      );

      await contract.connect(user2).placePosition(
        MARKET_ID,
        shares2,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * shares2 }
      );

      await contract.connect(owner).placePosition(
        MARKET_ID,
        shares3,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * shares3 }
      );

      // Submit vote reveal: user1 and user2 voted YES, owner voted NO
      await contract.submitVoteReveal(
        MARKET_ID,
        shares1 + shares2, // yesShares
        shares3, // noShares
        [user1.address, user2.address],
        [owner.address]
      );

      const market = await contract.getMarket(MARKET_ID);
      expect(market[14]).to.equal(shares1 + shares2); // revealedYesShares
      expect(market[15]).to.equal(shares3); // revealedNoShares
    });
  });

  describe("Vote Reveal Validation", function () {
    beforeEach(async function () {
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

    it("Should emit VotesRevealed event", async function () {
      await expect(
        contract.submitVoteReveal(
          MARKET_ID,
          50n,
          30n,
          [user1.address],
          [user2.address]
        )
      )
        .to.emit(contract, "VotesRevealed")
        .withArgs(MARKET_ID, 50n, 30n);
    });

    it("Should reject vote reveal by non-creator", async function () {
      await expect(
        contract.connect(user1).submitVoteReveal(
          MARKET_ID,
          50n,
          30n,
          [user1.address],
          [user2.address]
        )
      ).to.be.revertedWithCustomError(contract, "NotMarketCreator");
    });

    it("Should reject vote reveal with mismatched shares", async function () {
      await expect(
        contract.submitVoteReveal(
          MARKET_ID,
          40n, // Wrong total
          30n,
          [user1.address],
          [user2.address]
        )
      ).to.be.revertedWithCustomError(contract, "InvalidShareCount");
    });

    it("Should reject duplicate vote reveal", async function () {
      await contract.submitVoteReveal(
        MARKET_ID,
        50n,
        30n,
        [user1.address],
        [user2.address]
      );

      await expect(
        contract.submitVoteReveal(
          MARKET_ID,
          50n,
          30n,
          [user1.address],
          [user2.address]
        )
      ).to.be.revertedWithCustomError(contract, "VotesAlreadyRevealed");
    });
  });

  describe("Encrypted Vote Updates", function () {
    it("Should update encrypted vote when adjusting position", async function () {
      const initialShares = 10n;
      const initialEncryptedVote = ethers.randomBytes(32);
      const proof = ethers.randomBytes(64);

      await contract.connect(user1).placePosition(
        MARKET_ID,
        initialShares,
        initialEncryptedVote,
        proof,
        { value: SHARE_PRICE * initialShares }
      );

      const newShares = 20n;
      const newEncryptedVote = ethers.randomBytes(32);
      const additionalPayment = SHARE_PRICE * (newShares - initialShares);

      await contract.connect(user1).adjustPosition(
        MARKET_ID,
        newShares,
        newEncryptedVote,
        proof,
        { value: additionalPayment }
      );

      const updatedVote = await contract.getEncryptedVote(
        MARKET_ID,
        user1.address
      );

      expect(updatedVote).to.equal(ethers.hexlify(newEncryptedVote));
      expect(updatedVote).to.not.equal(ethers.hexlify(initialEncryptedVote));
    });
  });

  describe("Privacy Guarantees", function () {
    it("Share amounts should be public", async function () {
      const user1Shares = 50n;
      const user2Shares = 30n;

      await contract.connect(user1).placePosition(
        MARKET_ID,
        user1Shares,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * user1Shares }
      );

      await contract.connect(user2).placePosition(
        MARKET_ID,
        user2Shares,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: SHARE_PRICE * user2Shares }
      );

      // Anyone can query share amounts
      const user1Position = await contract.getPosition(MARKET_ID, user1.address);
      const user2Position = await contract.getPosition(MARKET_ID, user2.address);

      expect(user1Position[2]).to.equal(user1Shares);
      expect(user2Position[2]).to.equal(user2Shares);

      const market = await contract.getMarket(MARKET_ID);
      expect(market[6]).to.equal(user1Shares + user2Shares); // totalShares
    });

    it("Vote directions should remain encrypted until reveal", async function () {
      const shares = 50n;
      const encryptedVote = ethers.randomBytes(32);
      const proof = ethers.randomBytes(64);

      await contract.connect(user1).placePosition(
        MARKET_ID,
        shares,
        encryptedVote,
        proof,
        { value: SHARE_PRICE * shares }
      );

      const storedVote = await contract.getEncryptedVote(
        MARKET_ID,
        user1.address
      );

      // Vote is stored in encrypted form
      expect(storedVote).to.equal(ethers.hexlify(encryptedVote));

      // Cannot determine YES/NO from public data
      const market = await contract.getMarket(MARKET_ID);
      expect(market[14]).to.equal(0n); // revealedYesShares still 0
      expect(market[15]).to.equal(0n); // revealedNoShares still 0
    });

    it("Total pool amount should be public", async function () {
      const user1Shares = 50n;
      const user2Shares = 30n;
      const user1Payment = SHARE_PRICE * user1Shares;
      const user2Payment = SHARE_PRICE * user2Shares;

      await contract.connect(user1).placePosition(
        MARKET_ID,
        user1Shares,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: user1Payment }
      );

      await contract.connect(user2).placePosition(
        MARKET_ID,
        user2Shares,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: user2Payment }
      );

      const market = await contract.getMarket(MARKET_ID);
      expect(market[7]).to.equal(user1Payment + user2Payment); // totalStaked
    });
  });

  describe("Edge Cases", function () {
    it("Should handle maximum shares correctly", async function () {
      const maxShares = ethers.MaxUint256 / SHARE_PRICE; // Avoid overflow
      const payment = SHARE_PRICE * maxShares;

      // This might revert due to gas limits, but shouldn't revert due to logic
      try {
        await contract.connect(user1).placePosition(
          MARKET_ID,
          maxShares,
          ethers.randomBytes(32),
          ethers.randomBytes(64),
          { value: payment }
        );

        const position = await contract.getPosition(MARKET_ID, user1.address);
        expect(position[2]).to.equal(maxShares);
      } catch (error) {
        // Expected to fail due to gas or value limits, not contract logic
        expect(error.message).to.not.include("InvalidShares");
        expect(error.message).to.not.include("InvalidPayment");
      }
    });

    it("Should handle single share position", async function () {
      const shares = 1n;
      const payment = SHARE_PRICE * shares;

      await contract.connect(user1).placePosition(
        MARKET_ID,
        shares,
        ethers.randomBytes(32),
        ethers.randomBytes(64),
        { value: payment }
      );

      const position = await contract.getPosition(MARKET_ID, user1.address);
      expect(position[2]).to.equal(shares);
      expect(position[3]).to.equal(payment);
    });

    it("Should handle empty encrypted vote bytes", async function () {
      const shares = 10n;
      const payment = SHARE_PRICE * shares;
      const emptyVote = ethers.ZeroHash;
      const proof = ethers.randomBytes(64);

      // Should accept zero hash as valid encrypted vote
      await expect(
        contract.connect(user1).placePosition(
          MARKET_ID,
          shares,
          emptyVote,
          proof,
          { value: payment }
        )
      ).to.not.be.reverted;

      const storedVote = await contract.getEncryptedVote(
        MARKET_ID,
        user1.address
      );
      expect(storedVote).to.equal(emptyVote);
    });
  });
});

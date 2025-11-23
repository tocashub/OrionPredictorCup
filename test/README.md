# OrionPredictorCup V2 Test Suite

Comprehensive test suite for the OrionPredictorCup V2 smart contract with FHE encryption support.

## Test Files

### 1. `OrionPredictorCupV2.test.js`
Main contract functionality tests covering:
- **Market Creation**: Validation of market parameters, duplicate prevention
- **Position Placement**: Share purchasing, payment validation, encrypted vote storage
- **Position Adjustment**: Increasing/decreasing shares, refund handling
- **Market Resolution**: Vote reveal, outcome determination, winner verification
- **Payout Claims**: Proportional distribution calculation, claim validation
- **Refund Claims**: Cancellation handling, refund processing
- **Market Cancellation**: Authorization checks, state management

### 2. `FHEEncryption.test.js`
FHE-specific functionality tests covering:
- **Encrypted Vote Storage**: Vote encryption, retrieval, uniqueness
- **Vote Privacy**: Privacy guarantees before reveal, public data validation
- **Vote Reveal Validation**: Reveal process, share counting, authorization
- **Encrypted Vote Updates**: Vote modification during position adjustments
- **Privacy Guarantees**: Public vs private data verification
- **Edge Cases**: Maximum shares, single share, empty votes

### 3. `Integration.test.js`
End-to-end user flow tests covering:
- **Scenario 1**: Complete market lifecycle with YES outcome
- **Scenario 2**: Position adjustments (increase/decrease shares)
- **Scenario 3**: Market cancellation with refunds for all participants
- **Scenario 4**: Multiple independent markets running simultaneously
- **Scenario 5**: High-volume market with many participants
- **Scenario 6**: Unanimous voting edge case
- **Scenario 7**: Time-based restrictions and lifecycle

## Running Tests

### Prerequisites

```bash
npm install
```

Required dependencies:
- hardhat
- @nomicfoundation/hardhat-toolbox
- @nomicfoundation/hardhat-network-helpers
- chai
- ethers

### Run All Tests

```bash
npx hardhat test
```

### Run Specific Test File

```bash
# Run main contract tests
npx hardhat test test/OrionPredictorCupV2.test.js

# Run FHE encryption tests
npx hardhat test test/FHEEncryption.test.js

# Run integration tests
npx hardhat test test/Integration.test.js
```

### Run Tests with Gas Report

```bash
REPORT_GAS=true npx hardhat test
```

### Run Tests with Coverage

```bash
npx hardhat coverage
```

## Test Coverage

### Market Creation (8 tests)
- ✓ Should create market successfully
- ✓ Should reject duplicate market ID
- ✓ Should reject zero share price
- ✓ Should reject invalid duration (too short)
- ✓ Should reject invalid duration (too long)
- ✓ Should list all created markets

### Position Placement (8 tests)
- ✓ Should place position with correct payment
- ✓ Should reject incorrect payment
- ✓ Should reject zero shares
- ✓ Should reject non-existent market
- ✓ Should reject position after lock time
- ✓ Should reject duplicate position
- ✓ Should update total shares and staked correctly

### Position Adjustment (4 tests)
- ✓ Should adjust position with additional shares
- ✓ Should adjust position with fewer shares (refund)
- ✓ Should reject adjustment to same shares
- ✓ Should reject adjustment without existing position

### Market Resolution (4 tests)
- ✓ Should resolve market with YES outcome
- ✓ Should resolve market with NO outcome
- ✓ Should reject resolution before vote reveal
- ✓ Should reject duplicate resolution
- ✓ Should reject resolution by non-creator

### Payout Claims (6 tests)
- ✓ Should calculate proportional payout correctly
- ✓ Should emit PayoutClaimed event
- ✓ Should reject claim by loser
- ✓ Should reject duplicate claim
- ✓ Should reject claim on unresolved market

### Refund Claims (4 tests)
- ✓ Should process refund after cancellation
- ✓ Should emit RefundClaimed event
- ✓ Should reject refund on non-cancelled market
- ✓ Should reject duplicate refund

### Market Cancellation (3 tests)
- ✓ Should cancel market successfully
- ✓ Should reject cancellation by non-creator
- ✓ Should reject duplicate cancellation

### FHE Encryption (15+ tests)
- ✓ Encrypted vote storage and retrieval
- ✓ Vote privacy before reveal
- ✓ Vote reveal validation
- ✓ Encrypted vote updates
- ✓ Privacy guarantees verification
- ✓ Edge cases handling

### Integration Tests (7 scenarios)
- ✓ Complete market lifecycle with YES/NO outcomes
- ✓ Position adjustments workflow
- ✓ Market cancellation and refunds
- ✓ Multiple simultaneous markets
- ✓ High-volume market handling
- ✓ Unanimous voting edge case
- ✓ Time-based restrictions

## Key Test Patterns

### 1. Proportional Payout Calculation

```javascript
const totalPool = SHARE_PRICE * 100n;
const winnerShares = 80n;
const userShares = 50n;
const expectedPayout = (totalPool * userShares) / winnerShares;
```

### 2. Gas Accounting for Claims

```javascript
const balanceBefore = await ethers.provider.getBalance(user.address);
const tx = await contract.connect(user).claimPayout(marketId);
const receipt = await tx.wait();
const gasUsed = receipt.gasUsed * receipt.gasPrice;
const balanceAfter = await ethers.provider.getBalance(user.address);

expect(balanceAfter + gasUsed - balanceBefore).to.equal(expectedPayout);
```

### 3. Encrypted Vote Testing

```javascript
const encryptedVote = ethers.randomBytes(32);
await contract.placePosition(marketId, shares, encryptedVote, proof, { value });

const storedVote = await contract.getEncryptedVote(marketId, userAddress);
expect(storedVote).to.equal(ethers.hexlify(encryptedVote));
```

### 4. Time-Based Testing

```javascript
await time.increase(DURATION + 1);
await expect(
  contract.placePosition(marketId, shares, vote, proof, { value })
).to.be.revertedWithCustomError(contract, "MarketLocked");
```

## Contract V2 Architecture

### Privacy Model
- **Public**: Share amounts, total pool, market parameters
- **Encrypted**: Voting direction (YES/NO)

### Payment Model
- Dynamic: `shares × sharePrice`
- Users pay based on number of shares purchased

### Payout Model
- Proportional: `(totalStaked × userShares) / winnerShares`
- Larger share holders receive proportionally larger payouts

### Resolution Process
1. Users place positions with encrypted votes
2. After lock time, resolver submits vote reveal
3. Market creator resolves market with outcome
4. Winners claim proportional payouts
5. Losers receive nothing

## Expected Test Results

All tests should pass with:
- ✓ 80+ total tests
- ✓ 100% pass rate
- ✓ 0 failed tests
- ✓ Coverage > 95%

## Troubleshooting

### Tests Fail with "MarketNotFound"
Ensure market is created before running operations:
```javascript
await contract.createMarket(marketId, question, category, uri, price, duration);
```

### Tests Fail with "InvalidPayment"
Verify payment calculation:
```javascript
const payment = sharePrice * shares;
await contract.placePosition(marketId, shares, vote, proof, { value: payment });
```

### Tests Fail with "NotWinner"
Ensure user is in winner list during resolution:
```javascript
await contract.resolveMarket(marketId, outcomeYes, [winnerAddress]);
```

## CI/CD Integration

Add to `.github/workflows/test.yml`:

```yaml
name: Test
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npx hardhat test
      - run: npx hardhat coverage
```

## Additional Resources

- [Hardhat Documentation](https://hardhat.org/docs)
- [Chai Assertion Library](https://www.chaijs.com/)
- [Zama fhEVM Documentation](https://docs.zama.ai/fhevm)
- [Contract Source](../contracts/OrionPredictorCupV2.sol)

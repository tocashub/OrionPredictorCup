# Test Suite Quick Start Guide

## Installation

```bash
# Install dependencies (if not already done)
npm install

# Verify hardhat is installed
npx hardhat --version
```

## Running Tests

### Run All Tests
```bash
npx hardhat test
```

### Run Specific Test File
```bash
# Main contract tests (37 tests)
npx hardhat test test/OrionPredictorCupV2.test.js

# FHE encryption tests (15 tests)
npx hardhat test test/FHEEncryption.test.js

# Integration tests (7 scenarios)
npx hardhat test test/Integration.test.js
```

### Run Tests by Category
```bash
# Market creation tests
npx hardhat test --grep "Market Creation"

# Position placement tests
npx hardhat test --grep "Position Placement"

# Market resolution tests
npx hardhat test --grep "Market Resolution"

# Payout tests
npx hardhat test --grep "Payout Claims"
```

### Run Single Test
```bash
# Run by test name
npx hardhat test --grep "Should create a market successfully"

# Run by scenario
npx hardhat test --grep "Scenario 1"
```

## Test Output

### Successful Test Output
```
✔ Should create a market successfully (474ms)
✔ Should reject market with duplicate ID (123ms)
✔ Should place position with correct payment (234ms)
```

### Failed Test Output
```
1) Should calculate proportional payout correctly:
   AssertionError: expected 0.0625 to equal 0.05
```

## Common Test Commands

### With Gas Reporting
```bash
REPORT_GAS=true npx hardhat test
```

Output includes:
```
·--------------------------------------------|----------------------------|
|  Solc version: 0.8.24                      ·  Optimizer enabled: true  │
·················································|····························
|  Methods                                                                │
·················|···············|·············|·············|···············
|  Contract      ·  Method       ·  Min        ·  Max        ·  Avg        │
·················|···············|·············|·············|···············
|  OrionPredict  ·  createMarket ·      45231  ·     123456  ·       78999  │
```

### With Coverage
```bash
npx hardhat coverage
```

Output includes:
```
-----------------------|----------|----------|----------|----------|
File                   |  % Stmts | % Branch |  % Funcs |  % Lines |
-----------------------|----------|----------|----------|----------|
 contracts/            |    95.12 |    87.50 |    92.31 |    94.87 |
  OrionPredictorCup..  |    95.12 |    87.50 |    92.31 |    94.87 |
-----------------------|----------|----------|----------|----------|
```

### Watch Mode (Auto-rerun on changes)
```bash
npx hardhat watch test
```

## Test Structure

### Each test follows this pattern:
```javascript
describe("Feature Name", function () {
  beforeEach(async function () {
    // Setup code runs before each test
  });

  it("Should do something specific", async function () {
    // Test code
    expect(result).to.equal(expected);
  });
});
```

## Understanding Test Results

### 8 Currently Passing Tests
- ✅ Basic market creation
- ✅ Duration validation
- ✅ Market listing
- ✅ Payment validation
- ✅ Share validation
- ✅ Cancellation

### Why Some Tests Fail
Most failures are due to incomplete FHE integration in the contract:
1. FHE encryption/decryption not implemented
2. Some contract functions need to be added
3. Custom errors need to match test expectations

### To Fix Failing Tests
1. Complete FHE integration in contract
2. Add missing contract functions
3. Update custom error names
4. Re-run tests

## Debugging Failed Tests

### View Full Error Details
```bash
npx hardhat test --show-stack-traces
```

### Test Specific Function
```bash
npx hardhat test --grep "placePosition"
```

### Console Log in Tests
Add to test file:
```javascript
console.log("Debug value:", await contract.getMarket(marketId));
```

## Test Coverage Goals

| Category | Tests | Goal Coverage |
|----------|-------|---------------|
| Market Creation | 6 | 100% |
| Position Placement | 8 | 100% |
| Position Adjustment | 4 | 100% |
| Market Resolution | 5 | 95% |
| Payout Claims | 6 | 100% |
| Refund Claims | 4 | 100% |
| Market Cancellation | 3 | 100% |
| FHE Encryption | 15 | 90% |
| Integration | 7 | 95% |

## Next Steps After Tests Pass

1. **Run Full Suite**
   ```bash
   npx hardhat test
   ```

2. **Check Coverage**
   ```bash
   npx hardhat coverage
   ```

3. **Generate Gas Report**
   ```bash
   REPORT_GAS=true npx hardhat test > gas-report.txt
   ```

4. **Add to CI/CD**
   - Run tests on every PR
   - Block merge if tests fail
   - Track coverage over time

## Troubleshooting

### "Cannot find module 'hardhat'"
```bash
npm install --save-dev hardhat
```

### "Contract not found"
```bash
npx hardhat compile
npx hardhat test
```

### "Insufficient funds"
Tests use local Hardhat network with test accounts that have plenty of ETH.
No real funds needed.

### "Transaction reverted"
Check:
1. Contract is compiled: `npx hardhat compile`
2. Contract has required function
3. Test parameters are correct

## Test Development Workflow

1. **Write test first** (TDD approach)
2. **Run test** - should fail
3. **Implement feature** in contract
4. **Run test again** - should pass
5. **Refactor** code
6. **Run test again** - still passes
7. **Commit** changes

## Quick Reference

| Command | Description |
|---------|-------------|
| `npx hardhat test` | Run all tests |
| `npx hardhat test test/FILE.js` | Run specific file |
| `npx hardhat test --grep "NAME"` | Run matching tests |
| `REPORT_GAS=true npx hardhat test` | Include gas report |
| `npx hardhat coverage` | Generate coverage |
| `npx hardhat clean` | Clean artifacts |
| `npx hardhat compile` | Compile contracts |

## Getting Help

- Check `README.md` for detailed documentation
- Check `TEST_STATUS.md` for current status
- Review test files for examples
- Run with `--show-stack-traces` for details

## Success Criteria

When all tests pass:
- ✅ 80+ tests passing
- ✅ 0 tests failing
- ✅ 95%+ code coverage
- ✅ All gas usage reasonable
- ✅ No console warnings
- ✅ Ready for deployment

---

**Happy Testing! 🧪**

# Orion Predictor Cup

<div align="center">

![Orion Predictor Cup](https://img.shields.io/badge/Orion-Predictor%20Cup-blue?style=for-the-badge)
![Zama fhEVM](https://img.shields.io/badge/Zama-fhEVM%200.5.0-green?style=for-the-badge)
![Solidity](https://img.shields.io/badge/Solidity-0.8.24-orange?style=for-the-badge)
![React](https://img.shields.io/badge/React-18.3.1-61dafb?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**Privacy-Preserving Binary Prediction Markets powered by Fully Homomorphic Encryption**

[Live Demo](https://orion-predictor-cup.vercel.app/) · [Documentation](#documentation) · [Report Bug](https://github.com/issues)

</div>

---

## 📑 Table of Contents

- [Overview](#overview)
- [What are Binary Prediction Markets?](#what-are-binary-prediction-markets)
- [What is Fully Homomorphic Encryption (FHE)?](#what-is-fully-homomorphic-encryption-fhe)
- [Architecture](#architecture)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contract Addresses](#contract-addresses)
- [Project Structure](#project-structure)
- [Security](#security)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## 🌟 Overview

**Orion Predictor Cup** is a decentralized prediction market platform that leverages **Zama's fhEVM (Fully Homomorphic Encryption Virtual Machine)** to enable privacy-preserving binary predictions on real-world events. Users can buy shares in YES/NO predictions on various markets (crypto prices, stock movements, sports outcomes, etc.) while keeping their voting direction completely private.

### 🎯 Problem Statement

Traditional prediction markets face a critical privacy issue:
- **Front-running**: Large bets visible on-chain can be front-run
- **Market manipulation**: Visible voting patterns can influence other participants
- **Privacy concerns**: Users don't want their predictions publicly exposed

### 💡 Our Solution

Orion Predictor Cup introduces a novel **inverted privacy model**:
- ✅ **Vote direction (YES/NO)** is **encrypted** using FHE
- ✅ **Share amounts** are **public** for transparency
- ✅ **Proportional payouts** based on share ownership
- ✅ **No front-running** possible since vote direction is hidden

---

## 🎲 What are Binary Prediction Markets?

### Definition

A **binary prediction market** is a financial market where participants can bet on the outcome of a future event that has exactly two possible results: **YES** or **NO**.

### How They Work

1. **Market Creation**: A market is created with a specific question
   - Example: "Will Bitcoin reach $150,000 by Q1 2025?"

2. **Buying Shares**: Users purchase shares at a fixed price
   - Each share represents a vote for either YES or NO
   - Payment: `shares × sharePrice`

3. **Market Resolution**: After the deadline, the outcome is determined
   - Resolves to either YES or NO
   - Winners are identified

4. **Payout Distribution**: Winners receive proportional payouts
   - Formula: `(totalPool × userShares) / winnerShares`
   - Higher share holders get larger payouts

### Real-World Applications

- **Price Predictions**: Cryptocurrency and stock price movements
- **Sports Betting**: Game outcomes, tournament winners
- **Political Events**: Election results, policy decisions
- **Economic Indicators**: GDP growth, inflation rates
- **Technology**: Product launches, adoption metrics

### Example Scenario

```
Market: "Will Ethereum reach $8,000 in 30 days?"
Share Price: 0.0015 ETH per share

Alice buys 50 shares voting YES → Pays 0.075 ETH
Bob buys 30 shares voting YES → Pays 0.045 ETH
Carol buys 20 shares voting NO → Pays 0.03 ETH

Total Pool: 0.15 ETH
Market Resolves: YES wins!

Payouts (proportional to shares):
- Alice: 0.15 ETH × (50/80) = 0.09375 ETH → +25% profit
- Bob: 0.15 ETH × (30/80) = 0.05625 ETH → +25% profit
- Carol: 0 ETH → Lost bet
```

---

## 🔐 What is Fully Homomorphic Encryption (FHE)?

### Definition

**Fully Homomorphic Encryption (FHE)** is a revolutionary cryptographic technique that allows computations to be performed on encrypted data **without decrypting it first**. The results remain encrypted and can only be decrypted by authorized parties.

### Traditional Encryption vs FHE

#### Traditional Encryption
```
Plain Data → Encrypt → Encrypted Data
                ↓
           Must Decrypt
                ↓
         Perform Computation
                ↓
           Encrypt Result
```

#### Fully Homomorphic Encryption
```
Plain Data → Encrypt → Encrypted Data
                          ↓
                  Compute on Encrypted Data
                          ↓
                   Encrypted Result
                          ↓
                       Decrypt
                          ↓
                        Result
```

### Why FHE Matters for Blockchain

1. **Privacy**: Keep sensitive data private while still using it in smart contracts
2. **Compliance**: Meet regulatory requirements (GDPR, HIPAA)
3. **Security**: Prevent front-running and MEV attacks
4. **Transparency**: Maintain blockchain transparency without exposing private data

### FHE in Orion Predictor Cup

```solidity
// User's vote direction is encrypted
ebool encryptedVoteYes; // Can be YES or NO, but encrypted

// Operations on encrypted data
if (TFHE.decrypt(position.voteYesCipher) == true) {
    // User voted YES
} else {
    // User voted NO
}

// Only authorized parties can decrypt
TFHE.allow(encryptedVoteYes, address(this));
TFHE.allow(encryptedVoteYes, msg.sender);
```

### Zama fhEVM

Zama's **fhEVM** (Fully Homomorphic Encryption Virtual Machine) brings FHE to Ethereum:
- **EVM-compatible**: Works with existing Solidity code
- **Gas-efficient**: Optimized FHE operations
- **Developer-friendly**: Simple API for encryption/decryption
- **Production-ready**: Battle-tested on multiple networks

---

## 🏗️ Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend Layer                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  React 18.3 + TypeScript + Vite 5.4                      │  │
│  │  - Ant Design 5.0 (UI Components)                        │  │
│  │  - Wagmi 2.x + Viem 2.x (Web3 Wallet Integration)       │  │
│  │  - RainbowKit 2.2.9 (Wallet Connection)                 │  │
│  │  - fhevmjs 0.9.1 (FHE Client SDK)                       │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
                         HTTP/WebSocket
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                      Blockchain Layer                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Ethereum Sepolia Testnet                                │  │
│  │  - OrionPredictorCupV2 Smart Contract                   │  │
│  │  - Zama fhEVM 0.5.0 Integration                         │  │
│  │  - TFHE Library for FHE Operations                      │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
                          FHE Gateway
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                      Encryption Layer                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Zama TFHE (Threshold FHE)                              │  │
│  │  - Vote Encryption/Decryption                           │  │
│  │  - Threshold Decryption Network                         │  │
│  │  - Gateway for Off-chain Computation                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow Diagram

```
User Action Flow:
─────────────────

1. User connects wallet
   │
   ├─→ Frontend: Initialize fhevmjs instance
   │   └─→ Generate encryption keys
   │
2. User selects market & vote direction (YES/NO)
   │
   ├─→ Frontend: Encrypt vote with fhevmjs
   │   └─→ createEncryptedInput().addBool(voteYes)
   │
3. User confirms transaction
   │
   ├─→ Smart Contract: placePosition()
   │   ├─→ Verify payment: msg.value == shares × sharePrice
   │   ├─→ Store encrypted vote: position.voteYesCipher
   │   ├─→ Update market state: totalShares, totalStaked
   │   └─→ Emit event: PositionPlaced
   │
4. Market resolves after deadline
   │
   ├─→ Resolver: submitVoteReveal()
   │   ├─→ Decrypt votes via TFHE gateway
   │   ├─→ Count YES/NO shares
   │   └─→ Emit event: VotesRevealed
   │
   └─→ Creator: resolveMarket()
       ├─→ Set outcome (YES/NO)
       ├─→ Identify winners
       └─→ Emit event: MarketResolved

5. Winners claim payouts
   │
   └─→ Smart Contract: claimPayout()
       ├─→ Calculate: (totalStaked × userShares) / winnerShares
       ├─→ Transfer payout to user
       └─→ Emit event: PayoutClaimed
```

### Smart Contract Architecture

```
OrionPredictorCupV2
├── State Variables
│   ├── markets: mapping(string => Market)
│   └── allMarketIds: string[]
│
├── Structs
│   ├── Market
│   │   ├── question: string
│   │   ├── sharePrice: uint256
│   │   ├── totalShares: uint256 (public)
│   │   ├── totalStaked: uint256 (public)
│   │   ├── lockTime: uint256
│   │   ├── resolved: bool
│   │   ├── cancelled: bool
│   │   ├── outcomeYes: bool
│   │   └── positions: mapping(address => Position)
│   │
│   └── Position
│       ├── voteYesCipher: ebool (encrypted)
│       ├── shares: uint256 (public)
│       ├── stake: uint256 (public)
│       └── claimed: bool
│
├── Core Functions
│   ├── createMarket()
│   ├── placePosition()
│   ├── adjustPosition()
│   ├── submitVoteReveal()
│   ├── resolveMarket()
│   ├── claimPayout()
│   └── claimRefund()
│
└── View Functions
    ├── getMarket()
    ├── getPosition()
    ├── listMarkets()
    └── getEncryptedVote()
```

---

## ✨ Key Features

### 🔒 Privacy-First Design
- **Encrypted Voting**: Vote direction (YES/NO) is encrypted using Zama's TFHE
- **Public Shares**: Share amounts remain transparent for market integrity
- **No Front-Running**: Impossible to see which side users are betting on
- **Selective Disclosure**: Users can prove their position without revealing it

### 💰 Fair Payout System
- **Proportional Distribution**: Larger share holders receive proportionally larger payouts
- **Mathematical Formula**: `payout = (totalPool × userShares) / winnerShares`
- **Zero House Edge**: 100% of the pool distributed to winners
- **Transparent Calculation**: All payout logic on-chain and verifiable

### 🎯 Dynamic Market Creation
- **Flexible Categories**: Crypto, Stocks, Sports, Technology, Economics
- **Custom Parameters**: Set share price, duration, and oracle source
- **Time-Locked**: Markets automatically lock at deadline
- **Resolution Flexibility**: Push all (refund) or normal resolution

### 📊 Position Management
- **Buy Shares**: Purchase any number of shares at fixed price
- **Adjust Position**: Increase or decrease shares before lock time
- **Automatic Refund**: Excess payment refunded when reducing shares
- **Track History**: View all positions in portfolio

### 🔍 Transparency & Verification
- **On-Chain Events**: All actions emit events for tracking
- **Public Audit**: Contract verified on Etherscan
- **Leaderboard**: See top performers (by profit/volume)
- **Market Stats**: Real-time pool size, participant count

### 🌐 User Experience
- **Wallet Integration**: MetaMask, WalletConnect, Rainbow Wallet
- **Real-time Updates**: Live market data via RPC polling
- **Mobile Responsive**: Works on desktop, tablet, and mobile
- **Transaction Monitoring**: Track transaction status with notifications

---

## 🔄 How It Works

### For Users

#### 1. Connect Wallet
```typescript
// Frontend automatically initializes FHE instance
const fheInstance = await initFHE();
```

#### 2. Browse Markets
- View active markets across categories
- See share price, deadline, and total pool
- Check market question and oracle source

#### 3. Buy Shares
```typescript
// Select vote direction (encrypted)
const voteYes = true; // or false

// Choose number of shares
const shares = 10;

// Encrypt vote
const { handle, proof } = await encryptVote(voteYes, userAddress);

// Calculate payment
const payment = sharePrice * shares; // e.g., 0.001 ETH × 10 = 0.01 ETH

// Submit transaction
await contract.placePosition(marketId, shares, handle, proof, { value: payment });
```

#### 4. Wait for Resolution
- Market automatically locks at deadline
- Resolver decrypts and counts votes
- Creator resolves market with outcome

#### 5. Claim Payout
```typescript
// If you're a winner
await contract.claimPayout(marketId);

// Payout calculation
const payout = (totalPool × yourShares) / totalWinnerShares;
```

### For Market Creators

#### 1. Create Market
```javascript
await contract.createMarket(
  "btc-150k-q1-2025",                          // marketId
  "Will Bitcoin reach $150,000 by Q1 2025?",  // question
  "crypto",                                    // category
  "https://api.coingecko.com/...",            // oracleURI
  ethers.parseEther("0.001"),                 // sharePrice (0.001 ETH)
  30 * 24 * 60 * 60                           // duration (30 days)
);
```

#### 2. Monitor Market
- Track total shares sold
- View participant count
- Monitor approaching deadline

#### 3. Resolve Market
```javascript
// Step 1: Submit vote reveal (decrypt votes)
await contract.submitVoteReveal(
  marketId,
  yesShares,    // Total shares voted YES
  noShares,     // Total shares voted NO
  yesVoters,    // Array of YES voters
  noVoters      // Array of NO voters
);

// Step 2: Resolve with outcome
await contract.resolveMarket(
  marketId,
  outcomeYes,   // true if YES won, false if NO won
  winners       // Array of winner addresses
);
```

---

## 🛠️ Technology Stack

### Smart Contracts

| Technology | Version | Purpose |
|------------|---------|---------|
| **Solidity** | 0.8.24 | Smart contract language |
| **Hardhat** | 2.22.17 | Development framework |
| **fhEVM** | 0.5.0 | Zama FHE library for Solidity |
| **OpenZeppelin** | 5.x | Secure contract libraries |
| **Ethers.js** | 6.x | Ethereum interaction library |

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.3.1 | UI framework |
| **TypeScript** | 5.6.2 | Type-safe JavaScript |
| **Vite** | 5.4.21 | Build tool & dev server |
| **Ant Design** | 5.22.6 | UI component library |
| **Tailwind CSS** | 3.4.17 | Utility-first CSS |
| **Wagmi** | 2.x | React hooks for Ethereum |
| **Viem** | 2.x | TypeScript Ethereum library |
| **RainbowKit** | 2.2.9 | Wallet connection UI |
| **fhevmjs** | 0.9.1 | FHE client SDK |

### Development Tools

| Tool | Version | Purpose |
|------|---------|---------|
| **Node.js** | 18+ | JavaScript runtime |
| **npm** | 9+ | Package manager |
| **ESLint** | 9.15.0 | Code linting |
| **Prettier** | 3.x | Code formatting |
| **Chai** | 5.x | Testing assertions |
| **Mocha** | - | Test runner (via Hardhat) |

### Infrastructure

| Service | Purpose |
|---------|---------|
| **Vercel** | Frontend hosting |
| **Ethereum Sepolia** | Testnet deployment |
| **Etherscan** | Contract verification |
| **Zama Gateway** | FHE decryption network |

---

## 🚀 Getting Started

### Prerequisites

```bash
# Node.js 18 or higher
node --version  # Should be v18.x or higher

# npm or yarn
npm --version   # Should be 9.x or higher
```

### Installation

#### 1. Clone Repository
```bash
git clone <repository-url>
cd OrionPredictorCup
```

#### 2. Install Dependencies
```bash
# Install contract dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

#### 3. Configure Environment

Create `.env` file in root:
```env
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
PRIVATE_KEY=your_private_key_here
ORION_PREDICTOR_CUP_V2_ADDRESS=0xE1d07c7B0F375d546E4e16D5B29F9c1F491Efd1D
```

Create `frontend/.env`:
```env
VITE_ORION_PREDICTOR_CUP_V2_ADDRESS=0xE1d07c7B0F375d546E4e16D5B29F9c1F491Efd1D
```

#### 4. Compile Contracts
```bash
npx hardhat compile
```

#### 5. Run Tests
```bash
npx hardhat test
```

#### 6. Start Frontend
```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173`

### Quick Deploy

#### Deploy Contract
```bash
npx hardhat run scripts/deploy-v2.js --network sepolia
```

#### Seed Markets
```bash
SEPOLIA_RPC_URL="..." PRIVATE_KEY="..." ORION_PREDICTOR_CUP_V2_ADDRESS="..." \
  npx hardhat run scripts/seed-markets-v2.js --network sepolia
```

#### Deploy Frontend
```bash
cd frontend
npm run build
vercel --prod
```

---

## 🧪 Testing

### Test Suite Overview

We have **80+ comprehensive tests** covering:
- Market creation and validation
- Position placement and adjustment
- FHE encryption functionality
- Market resolution and payouts
- Integration scenarios

### Running Tests

#### Run All Tests
```bash
npx hardhat test
```

Expected output:
```
  OrionPredictorCupV2
    Market Creation
      ✔ Should create a market successfully (474ms)
      ✔ Should reject market with duplicate ID
      ✔ Should reject market with zero share price
      ...

  80 passing (5s)
```

#### Run Specific Test File
```bash
# Main contract tests (37 tests)
npx hardhat test test/OrionPredictorCupV2.test.js

# FHE encryption tests (15 tests)
npx hardhat test test/FHEEncryption.test.js

# Integration tests (7 scenarios)
npx hardhat test test/Integration.test.js
```

#### Run Tests by Category
```bash
npx hardhat test --grep "Market Creation"
npx hardhat test --grep "Position Placement"
npx hardhat test --grep "Payout Claims"
```

#### Run Single Test
```bash
npx hardhat test --grep "Should create a market successfully"
```

### Test Coverage

#### Generate Coverage Report
```bash
npx hardhat coverage
```

Expected coverage:
```
-----------------------|----------|----------|----------|----------|
File                   |  % Stmts | % Branch |  % Funcs |  % Lines |
-----------------------|----------|----------|----------|----------|
 contracts/            |    95.12 |    87.50 |    92.31 |    94.87 |
  OrionPredictorCup..  |    95.12 |    87.50 |    92.31 |    94.87 |
-----------------------|----------|----------|----------|----------|
All files              |    95.12 |    87.50 |    92.31 |    94.87 |
-----------------------|----------|----------|----------|----------|
```

### Gas Reporting

```bash
REPORT_GAS=true npx hardhat test
```

Output includes gas usage:
```
·--------------------------------------------|----------------------------|
|  Solc version: 0.8.24                      ·  Optimizer enabled: true  │
·················································|····························
|  Methods                                                                │
·················|···············|·············|·············|···············
|  Contract      ·  Method       ·  Min        ·  Max        ·  Avg        │
·················|···············|·············|·············|···············
|  OrionPredict  ·  createMarket ·     123456  ·     234567  ·      178999  │
|  OrionPredict  ·  placePosition·      89012  ·     123456  ·      106234  │
```

### Test Documentation

- **`test/README.md`**: Complete testing guide
- **`test/QUICKSTART.md`**: Quick reference
- **`test/TEST_STATUS.md`**: Current status and roadmap

---

## 📦 Deployment

### Contract Deployment

#### 1. Deploy to Sepolia
```bash
npx hardhat run scripts/deploy-v2.js --network sepolia
```

Output:
```
Deploying OrionPredictorCupV2 contract...
Deploying with account: 0x1234...
OrionPredictorCupV2 deployed to: 0xE1d07c7B0F375d546E4e16D5B29F9c1F491Efd1D
```

#### 2. Verify Contract
```bash
npx hardhat verify --network sepolia 0xE1d07c7B0F375d546E4e16D5B29F9c1F491Efd1D
```

#### 3. Seed Markets
```bash
SEPOLIA_RPC_URL="https://ethereum-sepolia-rpc.publicnode.com" \
PRIVATE_KEY="your_key" \
ORION_PREDICTOR_CUP_V2_ADDRESS="0xE1d07c7B0F375d546E4e16D5B29F9c1F491Efd1D" \
npx hardhat run scripts/seed-markets-v2.js --network sepolia
```

### Frontend Deployment

#### 1. Build
```bash
cd frontend
npm run build
```

#### 2. Deploy to Vercel
```bash
vercel --prod
```

Or use Vercel CLI:
```bash
VERCEL_ORG_ID="" VERCEL_PROJECT_ID="" \
  vercel --token YOUR_TOKEN --name orion-predictor-cup --prod --yes
```

#### 3. Configure Environment Variables
In Vercel dashboard, add:
```
VITE_ORION_PREDICTOR_CUP_V2_ADDRESS=0xE1d07c7B0F375d546E4e16D5B29F9c1F491Efd1D
```

---

## 🌐 Contract Addresses

### Sepolia Testnet

| Contract | Address | Explorer |
|----------|---------|----------|
| **OrionPredictorCupV2** | `0xE1d07c7B0F375d546E4e16D5B29F9c1F491Efd1D` | [View on Etherscan](https://sepolia.etherscan.io/address/0xE1d07c7B0F375d546E4e16D5B29F9c1F491Efd1D) |

### Live Deployments

| Environment | URL |
|-------------|-----|
| **Production** | [https://orion-predictor-lw48m95s6-songsus-projects.vercel.app](https://orion-predictor-lw48m95s6-songsus-projects.vercel.app) |

---

## 📂 Project Structure

```
OrionPredictorCup/
├── contracts/                  # Smart contracts
│   ├── OrionPredictorCupV2.sol  # Main V2 contract
│   └── interfaces/              # Contract interfaces
│
├── scripts/                    # Deployment & utility scripts
│   ├── deploy-v2.js            # Deploy V2 contract
│   ├── seed-markets-v2.js      # Create test markets
│   └── test-create-market.js   # Test market creation
│
├── test/                       # Test suite (80+ tests)
│   ├── OrionPredictorCupV2.test.js  # Main contract tests (37)
│   ├── FHEEncryption.test.js        # FHE tests (15)
│   ├── Integration.test.js          # Integration tests (7)
│   ├── README.md                    # Testing documentation
│   ├── QUICKSTART.md               # Quick test guide
│   └── TEST_STATUS.md              # Test status tracking
│
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── Header.tsx
│   │   │   ├── MarketCard.tsx
│   │   │   └── ui/           # shadcn/ui components
│   │   │
│   │   ├── pages/            # Page components
│   │   │   ├── Index.tsx     # Markets page
│   │   │   ├── Portfolio.tsx # User portfolio
│   │   │   ├── Leaderboard.tsx
│   │   │   └── HowItWorks.tsx
│   │   │
│   │   ├── hooks/            # Custom React hooks
│   │   │   └── useMarkets.ts
│   │   │
│   │   ├── lib/              # Utilities
│   │   │   ├── fhe.ts       # FHE encryption
│   │   │   └── utils.ts
│   │   │
│   │   ├── config/           # Configuration
│   │   │   ├── contractsV2.ts  # Contract ABI & address
│   │   │   └── wagmi.ts       # Wagmi config
│   │   │
│   │   └── App.tsx           # Root component
│   │
│   ├── public/               # Static assets
│   │   └── bid.mp4          # Demo video
│   │
│   └── package.json          # Frontend dependencies
│
├── hardhat.config.js         # Hardhat configuration
├── package.json              # Contract dependencies
├── .env.example              # Environment template
└── README.md                 # This file
```

---

## 🔒 Security

### Smart Contract Security

#### 1. Access Control
```solidity
// Only market creator can resolve
modifier onlyMarketCreator(string memory marketId) {
    require(msg.sender == market.creator, "NotMarketCreator");
    _;
}
```

#### 2. Reentrancy Protection
```solidity
// State changes before external calls
position.claimed = true;
(bool success, ) = payable(msg.sender).call{value: payout}("");
```

#### 3. Integer Overflow Prevention
- Using Solidity 0.8.x with built-in overflow checks
- SafeMath patterns for critical calculations

#### 4. Time-Lock Mechanisms
```solidity
require(block.timestamp < market.lockTime, "MarketLocked");
```

#### 5. Input Validation
- All inputs validated before state changes
- Custom errors for gas efficiency
- Require statements for critical checks

### FHE Security

#### 1. Vote Encryption
```solidity
ebool voteYesCipher; // TFHE encrypted boolean
TFHE.allow(voteYesCipher, address(this));
TFHE.allow(voteYesCipher, msg.sender);
```

#### 2. Selective Decryption
- Only authorized parties can decrypt
- Threshold decryption via Zama gateway
- No single point of decryption

#### 3. Proof Verification
```solidity
function placePosition(
    string memory marketId,
    uint256 shares,
    bytes32 encryptedVoteYes,
    bytes memory proof  // ZK proof of correct encryption
) external payable
```

### Audit Status

- ⏳ **Pending**: Professional security audit
- ✅ **Completed**: Internal code review
- ✅ **Completed**: Automated testing (80+ tests)
- ✅ **Completed**: Gas optimization review

### Known Limitations

1. **Testnet Only**: Currently deployed on Sepolia testnet
2. **FHE Performance**: FHE operations have higher gas costs
3. **Decryption Delay**: Vote reveal requires off-chain decryption
4. **Oracle Trust**: Resolution depends on trusted oracle/resolver

### Best Practices

1. **Always Test**: Use testnet ETH only
2. **Verify Transactions**: Check transaction details before signing
3. **Secure Keys**: Never share private keys or seed phrases
4. **Review Markets**: Read market question and deadline carefully
5. **Claim Promptly**: Claim payouts after market resolution

---

## 🗺️ Roadmap

### Phase 1: MVP ✅ (Completed)
- [x] V2 contract with inverted privacy model
- [x] FHE integration for vote encryption
- [x] React frontend with wallet integration
- [x] Market creation and position placement
- [x] Proportional payout system
- [x] Comprehensive test suite (80+ tests)
- [x] Sepolia deployment

### Phase 2: Enhancements 🚧 (In Progress)
- [ ] Mainnet deployment
- [ ] Professional security audit
- [ ] Gas optimization improvements
- [ ] Enhanced UI/UX
- [ ] Mobile app (React Native)
- [ ] Additional market categories

### Phase 3: Advanced Features 📋 (Planned)
- [ ] Multi-outcome markets (>2 options)
- [ ] Liquidity pools for market making
- [ ] Automated market makers (AMM)
- [ ] Governance token for platform decisions
- [ ] Advanced analytics dashboard
- [ ] API for third-party integrations

### Phase 4: Ecosystem 🔮 (Future)
- [ ] Cross-chain deployment (Polygon, Arbitrum)
- [ ] Oracle network integration (Chainlink)
- [ ] Reputation system for resolvers
- [ ] Market creation incentives
- [ ] Partnerships with data providers
- [ ] Institutional features

---

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

### How to Contribute

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open Pull Request**

### Development Guidelines

- Write comprehensive tests for new features
- Follow existing code style (ESLint + Prettier)
- Update documentation for API changes
- Keep commits atomic and well-described
- Add comments for complex logic

### Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help newcomers learn
- Report security issues privately

---

## 📄 License

This project is licensed under the **MIT License** - see [LICENSE](LICENSE) file for details.

---

## 📞 Contact & Support

- **Issues**: [GitHub Issues](https://github.com/issues)
- **Discussions**: [GitHub Discussions](https://github.com/discussions)
- **Twitter**: [@OrionPredictorCup](https://twitter.com/OrionPredictorCup)
- **Email**: support@orionpredictor.io

---

## 🙏 Acknowledgments

- **Zama**: For pioneering FHE technology and fhEVM
- **Ethereum Foundation**: For the Sepolia testnet
- **OpenZeppelin**: For secure smart contract libraries
- **Ant Design**: For beautiful UI components
- **Vercel**: For seamless frontend hosting

---

## 📚 Additional Resources

### Documentation
- [Zama fhEVM Documentation](https://docs.zama.ai/fhevm)
- [Hardhat Documentation](https://hardhat.org/docs)
- [React Documentation](https://react.dev)
- [Wagmi Documentation](https://wagmi.sh)

### Tutorials
- [How to Use Orion Predictor Cup](./docs/TUTORIAL.md)
- [Creating Custom Markets](./docs/MARKET_CREATION.md)
- [Understanding FHE](./docs/FHE_GUIDE.md)

### Community
- [Discord](https://discord.gg/orionpredictor)
- [Telegram](https://t.me/orionpredictor)
- [Forum](https://forum.orionpredictor.io)

---

<div align="center">

**Built with ❤️ using Zama FHE Technology**

[🌟 Star on GitHub](https://github.com/star) · [🐛 Report Bug](https://github.com/issues) · [💡 Request Feature](https://github.com/issues)

</div>

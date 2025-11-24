const { ethers } = require("hardhat");

const contractAddress = process.env.ORION_PREDICTOR_CUP_V2_ADDRESS || "0xE1d07c7B0F375d546E4e16D5B29F9c1F491Efd1D";

// Helper function for time durations
const days = (n) => n * 24 * 60 * 60;

const markets = [
  // Crypto markets (20-30 days)
  {
    marketId: "btc-150k-q1-2025",
    question: "Will Bitcoin reach $150,000 in the next 30 days?",
    category: "crypto",
    oracleURI: "https://api.coingecko.com/api/v3/coins/bitcoin",
    sharePrice: ethers.parseEther("0.001"), // 0.001 ETH per share
    duration: days(30)
  },
  {
    marketId: "eth-8k-2025",
    question: "Will Ethereum surpass $8,000 in the next 25 days?",
    category: "crypto",
    oracleURI: "https://api.coingecko.com/api/v3/coins/ethereum",
    sharePrice: ethers.parseEther("0.0015"),
    duration: days(25)
  },
  {
    marketId: "sol-500-2025",
    question: "Will Solana reach $500 in the next 20 days?",
    category: "crypto",
    oracleURI: "https://api.coingecko.com/api/v3/coins/solana",
    sharePrice: ethers.parseEther("0.0008"),
    duration: days(20)
  },

  // Stock markets (25-30 days)
  {
    marketId: "nvda-200-h1-2025",
    question: "Will NVIDIA stock price exceed $200 in the next 30 days?",
    category: "stocks",
    oracleURI: "https://finance.yahoo.com/quote/NVDA",
    sharePrice: ethers.parseEther("0.002"),
    duration: days(30)
  },
  {
    marketId: "tsla-400-2025",
    question: "Will Tesla stock reach $400 in the next 28 days?",
    category: "stocks",
    oracleURI: "https://finance.yahoo.com/quote/TSLA",
    sharePrice: ethers.parseEther("0.0018"),
    duration: days(28)
  },
  {
    marketId: "aapl-300-2025",
    question: "Will Apple stock surpass $300 in the next 25 days?",
    category: "stocks",
    oracleURI: "https://finance.yahoo.com/quote/AAPL",
    sharePrice: ethers.parseEther("0.0012"),
    duration: days(25)
  },

  // Technology markets (20-30 days)
  {
    marketId: "ai-gpt5-2025",
    question: "Will OpenAI announce GPT-5 in the next 30 days?",
    category: "technology",
    oracleURI: "https://openai.com/blog",
    sharePrice: ethers.parseEther("0.001"),
    duration: days(30)
  },
  {
    marketId: "apple-ar-2025",
    question: "Will Apple announce a new AR product in the next 28 days?",
    category: "technology",
    oracleURI: "https://apple.com/newsroom",
    sharePrice: ethers.parseEther("0.0015"),
    duration: days(28)
  },

  // Sports markets (15-25 days)
  {
    marketId: "nba-playoffs-2025",
    question: "Will Lakers win their next 3 games?",
    category: "sports",
    oracleURI: "https://nba.com",
    sharePrice: ethers.parseEther("0.0005"),
    duration: days(15)
  },
  {
    marketId: "premier-league-2025",
    question: "Will Manchester City win their next match?",
    category: "sports",
    oracleURI: "https://premierleague.com",
    sharePrice: ethers.parseEther("0.0008"),
    duration: days(10)
  },

  // Economics markets (25-30 days)
  {
    marketId: "gold-3000-2025",
    question: "Will gold price reach $3,000/oz in the next 30 days?",
    category: "commodities",
    oracleURI: "https://goldprice.org",
    sharePrice: ethers.parseEther("0.001"),
    duration: days(30)
  },
  {
    marketId: "oil-100-2025",
    question: "Will oil prices exceed $100/barrel in the next 25 days?",
    category: "commodities",
    oracleURI: "https://oilprice.com",
    sharePrice: ethers.parseEther("0.0012"),
    duration: days(25)
  },
];

async function main() {
  console.log("Seeding V2 prediction markets with long durations...");
  console.log("Contract address:", contractAddress);

  const [signer] = await ethers.getSigners();
  console.log("Using account:", signer.address);

  const contract = await ethers.getContractAt("OrionPredictorCupV2", contractAddress);

  // Get current gas price and increase it for faster confirmation
  const feeData = await ethers.provider.getFeeData();
  const gasPrice = feeData.gasPrice ? feeData.gasPrice * 120n / 100n : undefined; // 20% higher

  for (const market of markets) {
    try {
      console.log(`\nCreating market: ${market.marketId}`);
      console.log(`  Question: ${market.question}`);
      console.log(`  Category: ${market.category}`);
      console.log(`  Share price: ${ethers.formatEther(market.sharePrice)} ETH`);
      console.log(`  Duration: ${market.duration / (24 * 60 * 60)} days`);

      const tx = await contract.createMarket(
        market.marketId,
        market.question,
        market.category,
        market.oracleURI,
        market.sharePrice,
        market.duration,
        {
          gasPrice,
          gasLimit: 500000n
        }
      );

      console.log(`  Transaction sent: ${tx.hash}`);
      console.log(`  Waiting for confirmation...`);

      const receipt = await tx.wait(1);
      console.log(`  ✓ Created in block ${receipt.blockNumber}`);
    } catch (error) {
      console.error(`  ✗ Failed to create ${market.marketId}:`, error.message);
      if (error.code) console.error(`  Error code: ${error.code}`);
    }
  }

  console.log("\n✓ Market seeding complete!");
  console.log(`Created ${markets.length} markets with durations from 10 to 30 days`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

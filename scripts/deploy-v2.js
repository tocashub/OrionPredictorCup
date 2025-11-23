const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying OrionPredictorCupV2 contract...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  const OrionPredictorCupV2 = await ethers.getContractFactory("OrionPredictorCupV2");
  const contract = await OrionPredictorCupV2.deploy();

  await contract.waitForDeployment();
  const address = await contract.getAddress();

  console.log("OrionPredictorCupV2 deployed to:", address);
  console.log("Deployment successful!");
  console.log("\nUpdate this address in frontend/src/config/contractsV2.ts");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

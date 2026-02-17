const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying contracts...");
  
  // Deploy TestToken
  const TestToken = await ethers.getContractFactory("TestToken");
  const testToken = await TestToken.deploy();
  await testToken.waitForDeployment();
  
  console.log("TestToken deployed to:", await testToken.getAddress());
  
  // Deploy L2Bridge
  const L2Bridge = await ethers.getContractFactory("L2Bridge");
  const l2Bridge = await L2Bridge.deploy(await testToken.getAddress());
  await l2Bridge.waitForDeployment();
  
  console.log("L2Bridge deployed to:", await l2Bridge.getAddress());
  
  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deployer address:", deployer.address);
  
  // Check token balance
  const balance = await testToken.balanceOf(deployer.address);
  console.log("Deployer token balance:", ethers.formatEther(balance));
  
  return {
    testToken: await testToken.getAddress(),
    l2Bridge: await l2Bridge.getAddress(),
    deployer: deployer.address
  };
}

if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = main;
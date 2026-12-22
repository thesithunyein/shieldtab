import { ethers } from "hardhat";

async function main() {
  const Escrow = await ethers.getContractFactory("ShieldTabEscrow");
  const escrow = await Escrow.deploy();
  await escrow.waitForDeployment();
  console.log("ShieldTabEscrow deployed to:", await escrow.getAddress());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

import { ethers } from "hardhat";
async function main() {
  const e = await ethers.getContractAt("ShieldTabEscrow", "0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff");
  const tx = await e.attachZecProof(1, "0xcd836161cd0138d7088da0b13a90348302d8ea5cab99e8c8f42c72b7be181ba8", { gasPrice: ethers.parseUnits("0.1", "gwei") });
  const r = await tx.wait();
  console.log("ATTACH_ZEC_TX:", "https://testnet.bscscan.com/tx/" + r?.hash);
}
main();

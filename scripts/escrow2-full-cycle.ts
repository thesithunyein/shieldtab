import { ethers } from "hardhat";

const ESCROW_ADDR = "0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff";
const MUSDT_ADDR = "0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d";
const GAS_PRICE = ethers.parseUnits("0.1", "gwei");

async function main() {
  const [signer] = await ethers.getSigners();
  const bnbBal = await ethers.provider.getBalance(signer.address);
  console.log("SIGNER:", signer.address);
  console.log("TBNB_BALANCE:", ethers.formatEther(bnbBal));

  if (bnbBal < ethers.parseEther("0.0005")) {
    console.error("ERROR: Send at least ~0.002 tBNB to", signer.address, "on BSC Testnet first.");
    process.exit(1);
  }

  const token = await ethers.getContractAt(
    [
      "function balanceOf(address) view returns (uint256)",
      "function approve(address,uint256) returns (bool)",
      "function mint(address,uint256)"
    ],
    MUSDT_ADDR
  );

  const m1Amt = ethers.parseUnits("35", 6);
  const m2Amt = ethers.parseUnits("15", 6);
  const totalAmt = m1Amt + m2Amt;

  let bal: bigint = await token.balanceOf(signer.address);
  console.log("MUSDT_BALANCE_BEFORE:", ethers.formatUnits(bal, 6));

  if (bal < totalAmt) {
    console.log("Minting 50 mUSDT test tokens to signer...");
    const mintTx = await token.mint(signer.address, totalAmt, { gasPrice: GAS_PRICE });
    const mr = await mintTx.wait();
    console.log("MINT_TX:", "https://testnet.bscscan.com/tx/" + mr?.hash);
    bal = await token.balanceOf(signer.address);
    console.log("MUSDT_BALANCE_AFTER_MINT:", ethers.formatUnits(bal, 6));
  }

  const e = await ethers.getContractAt("ShieldTabEscrow", ESCROW_ADDR);
  const nextId = await e.nextEscrowId();
  const block = await ethers.provider.getBlock("latest");
  const now = BigInt(block!.timestamp);
  const m1Deadline = now + 86400n;
  const m2Deadline = now + 25n;

  console.log(`Approving 50 mUSDT and creating Escrow #${nextId} (35 M1 / 15 M2 uneven split, zero zecFundingHash)...`);
  const appTx = await token.approve(ESCROW_ADDR, totalAmt, { gasPrice: GAS_PRICE });
  await appTx.wait();

  const createTx = await e.createEscrow(
    MUSDT_ADDR,
    signer.address,
    signer.address,
    [m1Amt, m2Amt],
    [m1Deadline, m2Deadline],
    ethers.ZeroHash,
    { gasPrice: GAS_PRICE }
  );
  const cr = await createTx.wait();
  console.log("ESCROW_ID:", nextId.toString());
  console.log("CREATE_TX:", "https://testnet.bscscan.com/tx/" + cr?.hash);

  console.log("Releasing M1 (35 mUSDT)...");
  const relTx = await e.approveAndRelease(nextId, 0, { gasPrice: GAS_PRICE });
  const rr = await relTx.wait();
  console.log("M1_RELEASE_TX:", "https://testnet.bscscan.com/tx/" + rr?.hash);

  console.log("Waiting 30s for M2 deadline to pass on BSC Testnet...");
  await new Promise((res) => setTimeout(res, 30000));

  console.log("Refunding M2 (15 mUSDT)...");
  const refTx = await e.refundMilestone(nextId, 1, { gasPrice: GAS_PRICE });
  const fr = await refTx.wait();
  console.log("M2_REFUND_TX:", "https://testnet.bscscan.com/tx/" + fr?.hash);

  const after = await e.getEscrow(nextId);
  console.log("\nESCROW_FINAL_STATE (ID #" + nextId.toString() + "):");
  after.milestones.forEach((m: any, i: number) => {
    console.log(
      `  M${i + 1}: amount=${ethers.formatUnits(m.amount, 6)} mUSDT released=${m.released} refunded=${m.refunded} deadline=${m.deadline}`
    );
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

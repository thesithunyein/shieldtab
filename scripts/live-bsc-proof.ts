import { ethers } from "hardhat";

const ESCROW = "0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff";
const TOKEN  = "0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d";
const TX_OPT = { gasPrice: ethers.parseUnits("0.1", "gwei") };

async function main() {
  const [payer] = await ethers.getSigners();
  const bal = await ethers.provider.getBalance(payer.address);
  console.log("Payer:", payer.address, "| tBNB:", ethers.formatEther(bal));

  const escrow = await ethers.getContractAt("ShieldTabEscrow", ESCROW);
  const now = Math.floor(Date.now() / 1000);
  const amounts = [300n * 10n ** 6n, 400n * 10n ** 6n, 300n * 10n ** 6n];
  const deadlines = [now + 7 * 86400, now + 14 * 86400, now + 21 * 86400];
  const zecHash = process.env.ZEC_TX_HASH || ethers.ZeroHash;

  const createTx = await escrow.createEscrow(
    TOKEN,
    payer.address,
    payer.address,
    amounts,
    deadlines,
    zecHash,
    TX_OPT
  );
  const createRcpt = await createTx.wait();
  const escrowId = (await escrow.nextEscrowId()) - 1n;
  console.log("ESCROW_ID:", escrowId.toString());
  console.log("BSCSCAN_CREATE:", "https://testnet.bscscan.com/tx/" + createRcpt?.hash);

  const releaseTx = await escrow.approveAndRelease(escrowId, 0, TX_OPT);
  const releaseRcpt = await releaseTx.wait();
  console.log("BSCSCAN_PAYOUT:", "https://testnet.bscscan.com/tx/" + releaseRcpt?.hash);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

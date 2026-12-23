<p align="center">
  <img src="./web/logo-readme.png" alt="ShieldTab Logo" width="84" height="84" />
</p>

<h1 align="center">ShieldTab</h1>

<p align="center">
  <strong>Private milestone-escrow and verifiable payment receipts: shielded ZEC in, clean USDT payouts on BNB Chain.</strong>
</p>

<p align="center">
  <a href="https://shieldtabapp.vercel.app/"><img src="https://img.shields.io/badge/Live_App-shieldtabapp.vercel.app-000000?style=flat-square" alt="Live App" /></a>
  <a href="https://testnet.bscscan.com/address/0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff"><img src="https://img.shields.io/badge/BSC_Testnet-Chain_97-F0B90B?style=flat-square&logo=bnbchain&logoColor=white" alt="BSC Testnet" /></a>
  <img src="https://img.shields.io/badge/Zcash-Shielded_Testnet-F4B728?style=flat-square&logo=zcash&logoColor=white" alt="Zcash Shielded Testnet" />
  <img src="https://img.shields.io/badge/Hardhat_Tests-5%2F5_Passing-22C55E?style=flat-square" alt="Hardhat Tests 5/5 Passing" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="https://shieldtabapp.vercel.app/">Live App</a> ·
  <a href="#for-judges-quick-verification">For Judges</a> ·
  <a href="#product-highlights">Highlights</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#verifiable-on-chain-evidence">On-Chain Proof</a> ·
  <a href="./THREAT_MODEL.md">Threat Model</a> ·
  <a href="./SECURITY.md">Security</a>
</p>

ShieldTab is a private contractor escrow and verifiable receipt rail built for the **BNB Privacy Hackathon: Shielded Labs x NoirWallet ($10,000 track)**. Payers fund milestone invoices privately from shielded **ZEC** (via NoirWallet or ZIP-321 QR), value locks inside a minimal non-custodial **BSC** escrow contract (`ShieldTabEscrow.sol`), contractors receive **USDT/USDC** on BNB Chain, missed deadlines unlock permissionless refunds to a fresh address, and both sides get a read-only **Payment Receipt** that proves a specific payout without exposing the payer's full treasury.

## For Judges: Quick Verification

Every required artifact and on-chain hash is verified and linked below:

| Check | Link / Evidence |
| :--- | :--- |
| **Live Web App** | [shieldtabapp.vercel.app](https://shieldtabapp.vercel.app/) |
| **GitHub Repository** | [thesithunyein/shieldtab](https://github.com/thesithunyein/shieldtab) |
| **Escrow Contract (BSC Testnet, Chain 97)** | [`0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff`](https://testnet.bscscan.com/address/0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff) |
| **MockERC20 (`mUSDT`, 6 decimals)** | [`0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d`](https://testnet.bscscan.com/address/0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d) |
| **Shielded ZEC Tx (Block 4,767,255, 1 TAZ)** | `cd836161cd0138d7088da0b13a90348302d8ea5cab99e8c8f42c72b7be181ba8` |
| **Escrow #1 Created (`createEscrow`)** | [`0x5e7ef8...e37c57`](https://testnet.bscscan.com/tx/0x5e7ef893a844336c81c4ae1f1aa749df50e636b6a6fcec6ade3dd2354ce37c57) |
| **On-Chain ZEC Proof (`attachZecProof`)** | [`0x6769df...fb3dde`](https://testnet.bscscan.com/tx/0x6769df6f6487c75b62d1499e61c0b6b304778d03d09b0c3027111a91bafb3dde) |
| **Milestone 1 Payout (300 mUSDT)** | [`0x91f2c9...36bdf1`](https://testnet.bscscan.com/tx/0x91f2c992dfa0f419cc48c2f55b6b004164fbcfb6827e46290242a5f28836bdf1) |
| **Automated Tests** | `5 / 5 passing` via Hardhat (`npm install && npm test`) |

> **Honest Scope Note:** Both Zcash and BNB Smart Chain transactions above are confirmed **Testnet** transactions. The shielded ZEC TXID (`cd836161...181ba8`) is cryptographically bound on-chain to Escrow `#1` via `attachZecProof(1, bytes32)`. Cross-chain ZEC-to-BSC liquidity routing (intent solver / HTLC) is scoped as a future milestone rather than claimed as live.

## Product Highlights

- **Verified Escrow #1 Replay:** Opening **Escrow** or **Receipt** directly (or clicking **Try it ->**) loads real on-chain Escrow `#1` state (`Shielded ZEC`, `$300` released, `$700` locked, Milestone 1 marked **Paid on BSC**) and syncs live from BSC Testnet RPC (`getEscrow(1)`).
- **NoirWallet + ZIP-321 Support:** Detects `window.noirwallet.zcash` (`fundingSource: "shielded"`), provides a ZIP-321 QR fallback for any Zcash wallet, auto-switches EVM wallets to BSC Testnet (chain `97`), and supports signed `attachZecProof(1, bytes32)` broadcasts (`0.1 gwei`).
- **Auto-Verified Payment Receipts:** Computes a live browser `SHA-256` receipt digest (`crypto.subtle.digest`) with selective disclosure separating private payer balance from verifiable on-chain payouts.
- **Privacy Split Score:** Scores invoice milestone splits (`Strong`, `Better`, `Basic`) with hover guidance explaining how uneven milestones and staggered timing reduce correlation risk.
- **Honest Real vs. Preview Labels:** Verified on-chain transactions link straight to BscScan; local interactive preview actions on unfunded milestones are explicitly labeled `Paid (Preview)` / `Refunded (Preview)` and never generate dead explorer links.
- **Calm Monochrome Product UI:** Pure `#000000` canvas, `#060606` hairline surfaces, `tabular-nums` alignment, visible **How it works** and **FAQ** navigation, a dual-row horizontal showcase reel, collapsed wallet/contract drawers when verified, and dark glass status toast notifications.

## Architecture

```mermaid
flowchart LR
  P["Payer<br/>(Shielded ZEC)"] -->|"NoirWallet / ZIP-321"| Z["Zcash Shielded Pool<br/>(1 TAZ · Block 4,767,255)"]
  Z -->|"TXID bound on-chain"| E["ShieldTabEscrow.sol<br/>(BSC Testnet · Chain 97)"]
  E -->|"approveAndRelease"| C["Contractor<br/>(USDT Payout)"]
  E -->|"refundMilestone (post-deadline)"| R["Fresh Refund Address"]
  E -->|"Read-only proof + SHA-256"| V["Payment Receipt"]
```

## Verifiable On-Chain Evidence

| Item | Network | Value / Explorer Link |
| :--- | :--- | :--- |
| `ShieldTabEscrow` | BSC Testnet (97) | [`0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff`](https://testnet.bscscan.com/address/0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff) |
| `MockERC20` (`mUSDT`) | BSC Testnet (97) | [`0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d`](https://testnet.bscscan.com/address/0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d) |
| Deployer Burner Wallet | BSC Testnet (97) | `0xb67ef1FFCfd8fe97e8Ef953945463eEA99B72F35` |
| Shielded ZEC Funding | Zcash Testnet | `cd836161cd0138d7088da0b13a90348302d8ea5cab99e8c8f42c72b7be181ba8` |
| `createEscrow` (Escrow #1) | BSC Testnet (97) | [`0x5e7ef893...e37c57`](https://testnet.bscscan.com/tx/0x5e7ef893a844336c81c4ae1f1aa749df50e636b6a6fcec6ade3dd2354ce37c57) |
| `attachZecProof(1, bytes32)` | BSC Testnet (97) | [`0x6769df6f...fb3dde`](https://testnet.bscscan.com/tx/0x6769df6f6487c75b62d1499e61c0b6b304778d03d09b0c3027111a91bafb3dde) |
| `approveAndRelease(1, 0)` | BSC Testnet (97) | [`0x91f2c992...36bdf1`](https://testnet.bscscan.com/tx/0x91f2c992dfa0f419cc48c2f55b6b004164fbcfb6827e46290242a5f28836bdf1) |

## Reproducing Locally

```bash
git clone https://github.com/thesithunyein/shieldtab.git
cd shieldtab
npm install
npm test
```

### Minting Testnet `mUSDT` (BSC Testnet, Chain 97)

BSC Testnet enforces a `0.1 gwei` gas price on standard calls. To fund a test wallet with `1,000 mUSDT` (6 decimals):

```js
const token = new ethers.Contract(
  "0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d",
  ["function mint(address to, uint256 amount) external"],
  signer
);
await token.mint(signer.address, ethers.parseUnits("1000", 6), {
  gasPrice: ethers.parseUnits("0.1", "gwei")
});
```

### Running the Web App Locally

Open `web/index.html` directly in a browser or deploy the `web` folder on Vercel with framework preset `Other`.

## Repository Structure

```text
shieldtab/
├── contracts/
│   ├── ShieldTabEscrow.sol
│   └── MockERC20.sol
├── scripts/
│   ├── live-bsc-proof.ts
│   └── attach-zec.ts
├── test/
│   └── ShieldTabEscrow.test.ts
├── web/
│   ├── index.html
│   ├── logo.png
│   └── logo-readme.png
├── THREAT_MODEL.md
├── SECURITY.md
├── CODE_OF_CONDUCT.md
├── LICENSE
└── README.md
```

## Security & Privacy Notes

- Read [`THREAT_MODEL.md`](./THREAT_MODEL.md) for what stays private (shielded ZEC wallet, balance, unrelated history) versus what is public on BNB Chain (contractor address, released USDT amount, timing).
- Read [`SECURITY.md`](./SECURITY.md) for responsible disclosure guidance and contract invariants (`ProofAlreadySet`, `NotPayer`, deadline refunds, non-reentrancy).
- Never reuse the burner testnet wallet (`0xb67e...F35`) on mainnet.

## License

Released under the [MIT License](./LICENSE).

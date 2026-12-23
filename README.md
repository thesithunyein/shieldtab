# ShieldTab

Private milestone-escrow and verifiable receipt rail for the **Shielded Labs × NoirWallet** track (BNB Privacy Hackathon): fund contractor milestones privately with **shielded ZEC**, release **USDT/USDC on BNB Chain**, auto-refund after deadline, and share a tax-ready **Auditor Receipt** (`/receipt/<id>`) without exposing the payer's treasury.

## Quick Start

```bash
npm install
npm test
npm run preview
```

## Deploy to BSC Testnet (chain ID 97)

```bash
cp .env.example .env
# Add a funded testnet PRIVATE_KEY
npm run deploy:bsc-testnet
```

## Core Flow
1. Create a milestone invoice (1–3 milestones, contractor BSC address, fresh `refundTo` address, deadlines).
2. Fund privately with **shielded ZEC** (`@rhea-finance/zcash-wallet-adapter`, `fundingSource: "shielded"`, or ZIP-321 QR).
3. Approve each milestone to pay USDT/USDC on BNB Chain, or trigger `refundMilestone` after deadline.
4. Share `/receipt/<id>` showing both the ZEC funding commitment and BSC payout hashes.

See `THREAT_MODEL.md` for honest privacy and trust boundaries.

## Live Deployment

- **Live App:** https://shieldtabapp.vercel.app/
- **GitHub:** https://github.com/thesithunyein/shieldtab
- **Network:** BNB Smart Chain Testnet (chainId `97`)
- **ShieldTabEscrow:** `0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff`
- **Explorer:** https://testnet.bscscan.com/address/0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff
- **Tests:** 5 passing (`npm test`)

## Verifiable On-Chain Evidence (BSC Testnet · Chain 97)
| Item | Address / Hash |
| :--- | :--- |
| **ShieldTabEscrow Contract** | [0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff](https://testnet.bscscan.com/address/0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff) |
| **Mock USDT (mUSDT, 6 dec)** | [0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d](https://testnet.bscscan.com/address/0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d) |
| **Escrow #1 Created (`createEscrow`)** | [0x5e7ef893a844336c81c4ae1f1aa749df50e636b6a6fcec6ade3dd2354ce37c57](https://testnet.bscscan.com/tx/0x5e7ef893a844336c81c4ae1f1aa749df50e636b6a6fcec6ade3dd2354ce37c57) |
| **Milestone 1 Released (300 mUSDT)** | [0x91f2c992dfa0f419cc48c2f55b6b004164fbcfb6827e46290242a5f28836bdf1](https://testnet.bscscan.com/tx/0x91f2c992dfa0f419cc48c2f55b6b004164fbcfb6827e46290242a5f28836bdf1) |
| **Shielded ZEC Tx (Testnet · Block 4,767,255 · 1 TAZ)** | `cd836161cd0138d7088da0b13a90348302d8ea5cab99e8c8f42c72b7be181ba8` (Unified Address · shielded) |
| **On-Chain ZEC Proof (`attachZecProof`)** | [0x6769df6f6487c75b62d1499e61c0b6b304778d03d09b0c3027111a91bafb3dde](https://testnet.bscscan.com/tx/0x6769df6f6487c75b62d1499e61c0b6b304778d03d09b0c3027111a91bafb3dde) |

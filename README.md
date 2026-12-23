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

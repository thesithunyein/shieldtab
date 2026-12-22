# ShieldTab Threat Model

## What Stays Private
- **Payer's shielded ZEC wallet & balance** (via `@rhea-finance/zcash-wallet-adapter` with `fundingSource: "shielded"`).
- **Unrelated payments & treasury history** outside the specific invoice funded.

## What Is Public on BNB Chain
- Contractor's BSC payout address.
- Settled USDT/USDC milestone amounts and settlement timestamps on BNB Smart Chain.
- Escrow contract calls (`createEscrow`, `approveAndRelease`, `refundMilestone`).

## Mitigations
- **Milestone splitting (1–3 tranches):** Reduces single lump-sum amount and timing correlation on public BSC.
- **Fresh refund address:** Timeout refunds go to `refundTo` (recommended: a fresh, disposable BSC address), not the payer's main public wallet.
- **Selective-disclosure receipt (`/receipt/<id>`):** Proves a specific milestone payment and links its ZEC funding commitment hash without exposing treasury balances or other invoices.

## Trust Boundaries
- **BSC escrow contract:** Non-custodial once funded; only `payer` can call `approveAndRelease` or `attachZecProof`; `refundMilestone` is permissionless after `deadline` and always sends funds to `refundTo`.
- **ZEC → BSC settlement rail:** In v1, cross-chain conversion via a solver (e.g., 1Click) carries solver fee, latency, and execution assumptions that must be shown in the UI before funding. Atomic HTLC settlement is the trust-minimized upgrade path.
- **Demo/preview notice:** The included `web/index.html` runs in interactive demo mode with sample hashes until wired to your deployed BSC Testnet contract and live NoirWallet adapter.

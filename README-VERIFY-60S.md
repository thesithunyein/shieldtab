## Verify Escrow #1 in 60 Seconds

1. **Zcash Shielded Funding (Testnet Block `4,767,255`, `1 TAZ`):** `cd836161cd0138d7088da0b13a90348302d8ea5cab99e8c8f42c72b7be181ba8`
2. **Contract (`ShieldTabEscrow`, BSC Testnet chain `97`):** `0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff`
3. **Create Escrow #1:** `0x5e7ef893a844336c81c4ae1f1aa749df50e636b6a6fcec6ade3dd2354ce37c57`
4. **Bind ZEC Proof (`attachZecProof(1, bytes32)`):** `0x6769df6f6487c75b62d1499e61c0b6b304778d03d09b0c3027111a91bafb3dde`
5. **Milestone 1 Release (`approveAndRelease(1, 0)`, `300 mUSDT`):** `0x91f2c992dfa0f419cc48c2f55b6b004164fbcfb6827e46290242a5f28836bdf1`
6. **Live Read-Only Check:** Call `getEscrow(1)` on BSC Testnet RPC (`https://data-seed-prebsc-1-s1.bnbchain.org:8545`) or click **Re-verify** on `https://shieldtabapp.vercel.app/` (`Receipt` tab) to confirm the on-chain `zecFundingHash` and milestone state directly.

## What Stays Private vs Public

| Data | Visibility | Why |
| --- | --- | --- |
| Payer's full Zcash wallet & treasury history | **Private** (shielded pool) | Funded from shielded ZEC via NoirWallet (`fundingSource: "shielded"`) or ZIP-321 QR |
| Payer's unrelated invoices & counterparties | **Private** | Receipt proves only the specific escrow digest (`SHA-256`) |
| Escrow contract amounts, milestone deadlines & release/refund txs | **Public** (BSC Testnet) | Enables trustless, non-custodial payout and permissionless timeout refunds |
| Bound `bytes32` ZEC funding commitment | **Public hash only** | Anchors cross-chain settlement without publishing the payer's shielded address |

## Privacy Split Score (Correlation Resistance)
Uneven milestone splits (such as `30 / 40 / 30` instead of a single lump `100%` transfer) reduce straightforward 1:1 amount/timing correlation between the shielded ZEC funding step and BSC Testnet payouts.

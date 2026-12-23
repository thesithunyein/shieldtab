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
  <a href="#for-judges--quick-verification">For Judges</a> ·
  <a href="#architecture--flow-diagram">Architecture</a> ·
  <a href="#verifiable-on-chain-evidence">On-Chain Proof</a> ·
  <a href="./THREAT_MODEL.md">Threat Model</a> ·
  <a href="./SECURITY.md">Security</a>
</p>

---

ShieldTab is a private contractor escrow and verifiable receipt rail built for the **BNB Privacy Hackathon — Shielded Labs × NoirWallet ($10,000 track)**. Payers fund milestone invoices privately from shielded **ZEC** (via NoirWallet or ZIP-321 QR), value locks inside a minimal non-custodial **BSC** escrow contract (`ShieldTabEscrow.sol`), contractors receive **USDT/USDC** on BNB Chain, missed deadlines unlock permissionless refunds to a fresh address, and both sides get a read-only **Payment Receipt** that proves a specific payout without exposing the payer's full treasury.

## For Judges — Quick Verification

Every required artifact and on-chain hash is verified and linked below:

| Check | Link / Evidence |
| :--- | :--- |
| **Live Web App** | [shieldtabapp.vercel.app](https://shieldtabapp.vercel.app/) |
| **GitHub Repository** | [thesithunyein/shieldtab](https://github.com/thesithunyein/shieldtab) |
| **Escrow Contract (BSC Testnet · Chain 97)** | [`0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff`](https://testnet.bscscan.com/address/0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff) |
| **Shielded ZEC Tx (Block 4,767,255 · 1 TAZ)** | `cd836161cd0138d7088da0b13a90348302d8ea5cab99e8c8f42c72b7be181ba8` |
| **Escrow #1 Created (`createEscrow`)** | [`0x5e7ef8...e37c57`](https://testnet.bscscan.com/tx/0x5e7ef893a844336c81c4ae1f1aa749df50e636b6a6fcec6ade3dd2354ce37c57) |
| **On-Chain ZEC Proof (`attachZecProof`)** | [`0x6769df...afb3dde`](https://testnet.bscscan.com/tx/0x6769df6f6487c75b62d1499e61c0b6b304778d03d09b0c3027111a91bafb3dde) |
| **Milestone 1 Payout (300 mUSDT)** | [`0x91f2c9...36bdf1`](https://testnet.bscscan.com/tx/0x91f2c992dfa0f419cc48c2f55b6b004164fbcfb6827e46290242a5f28836bdf1) |
| **Automated Tests** | `5 / 5 passing` via Hardhat (`npm install && npm test`) |

> **Honest Scope Note:** Both Zcash and BNB Smart Chain transactions above are confirmed **Testnet** transactions. The shielded ZEC TXID (`cd836161...1ba8`) is cryptographically bound on-chain to Escrow `#1` via `attachZecProof`. The live web app detects and connects **`window.noirwallet.zcash`** (NoirWallet shielded provider, `fundingSource: "shielded"`) and **`window.ethereum`** (auto-switches to BSC Testnet chain `97`). The live web app also uses **ethers v6** directly in-browser to read live **Escrow #1** state from BSC Testnet RPC (`getEscrow(1)`) and broadcast real signed `attachZecProof` / `approveAndRelease` transactions via EIP-1193 wallets. Automated mainnet cross-chain solver/HTLC execution stays honestly on the Roadmap.

## The Problem

- **Public treasury leaks:** Paying freelancers or contributors directly from a DAO or company wallet exposes total balances, vendor lists, payment timing, and contractor rates.
- **Asset mismatch:** Paying strictly in ZEC protects the payer, but most remote contractors want low-fee, liquid **USDT/USDC on BNB Chain**.
- **Opaque privacy flows:** Most private payment demos either trap users on one chain or rely on unexplained black-box bridges with no accounting trail.

## Who It's For

- **Payers:** Privacy-conscious DAOs, indie agencies, grant programs, and open-source maintainers managing contractor budgets.
- **Contractors:** Remote freelancers and builders who want milestone escrow protection, fast stablecoin payouts on BNB Chain, and verifiable proof of payment for accounting or taxes.

## Why ShieldTab Matters (Track Alignment)

| Judging Criterion | How ShieldTab Delivers |
| :--- | :--- |
| **Functionality** | Real confirmed shielded Zcash Testnet TXID bound on-chain to BSC Testnet Escrow `#1` via `attachZecProof`, real Milestone 1 payout (`300 mUSDT`), and `5/5` passing Hardhat invariant tests. |
| **ZEC Adoption** | Turns shielded ZEC into a practical B2B payroll and escrow rail instead of another collateral vault or one-off swap widget. |
| **BNB Chain Value** | Brings repeat stablecoin settlement volume and real contractor economic activity directly onto BNB Smart Chain. |
| **User Experience** | Plain-English 4-tab interface (`New Invoice`, `Escrow`, `Receipt`, `Safety`), empty form defaults, one-click `Try it →` walkthrough, ZIP-321 QR support, and zero developer jargon on the product surface. |
| **Adoption Potential** | Solves the real accounting objection via read-only shareable **Payment Receipts** and splits invoices into 1–3 milestones to reduce both counterparty risk and timing leakage. |

## Architecture & Flow Diagram

```mermaid
flowchart TD
    subgraph ZEC["Zcash (Private)"]
        P["Payer · NoirWallet / ZIP-321"] --> SP["Shielded Pool (UA)"]
    end

    subgraph BSC["BNB Smart Chain"]
        EC["ShieldTabEscrow.sol"]
        C["Contractor (USDT)"]
        R["Fresh refundTo"]
        EC -- "Release" --> C
        EC -- "Timeout refund" --> R
    end

    REC["Payment Receipt"]

    SP -- "ZEC txid proof" --> EC
    EC --> REC
    SP -. "txid ref" .-> REC
```

### Milestone Escrow Lifecycle

```mermaid
sequenceDiagram
    participant P as Payer
    participant N as NoirWallet
    participant E as BSC Escrow
    participant C as Contractor

    P->>N: Shielded ZEC (ST-104)
    N-->>P: ZEC txid
    P->>E: createEscrow + zecTxid
    alt Approved
        P->>E: approveAndRelease()
        E->>C: USDT payout
    else Timeout
        C->>E: refundMilestone()
        E-->>P: Refund to refundTo
    end
```

## Privacy & Trust Boundaries

Full details live in [`THREAT_MODEL.md`](./THREAT_MODEL.md).

| Data Layer | Visibility | Details & Mitigation |
| :--- | :---: | :--- |
| **Payer Zcash wallet & balance** | **Private** | Funded from a shielded Unified Address (NoirWallet / ZIP-321). Unrelated treasury activity is never revealed. |
| **Contractor BSC address** | **Public** | Required on BNB Chain to receive USDT/USDC settlement directly. |
| **Settled amount & timestamp** | **Public** | Mitigated by splitting large invoices into 2–3 smaller milestones rather than a single lump sum. |
| **Timeout refund wallet** | **Protected** | Refunds always route to a separate `refundTo` address chosen at invoice creation, not the payer's main wallet. |


- **Anti-correlation guidance:** The UI recommends splitting larger invoices into 2–3 uneven milestones with staggered release times rather than a single round-number lump sum.

## Verifiable On-Chain Evidence

| Item | Network | Address / Transaction Hash |
| :--- | :--- | :--- |
| **Shielded ZEC Tx (1 TAZ · Block 4,767,255)** | Zcash Testnet | `cd836161cd0138d7088da0b13a90348302d8ea5cab99e8c8f42c72b7be181ba8` |
| **ShieldTabEscrow Contract** | BSC Testnet (97) | [`0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff`](https://testnet.bscscan.com/address/0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff) |
| **MockERC20 (`mUSDT`, 6 decimals)** | BSC Testnet (97) | [`0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d`](https://testnet.bscscan.com/address/0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d) |
| **Escrow #1 Created (`createEscrow`)** | BSC Testnet (97) | [`0x5e7ef893a844336c81c4ae1f1aa749df50e636b6a6fcec6ade3dd2354ce37c57`](https://testnet.bscscan.com/tx/0x5e7ef893a844336c81c4ae1f1aa749df50e636b6a6fcec6ade3dd2354ce37c57) |
| **On-Chain ZEC Proof (`attachZecProof`)** | BSC Testnet (97) | [`0x6769df6f6487c75b62d1499e61c0b6b304778d03d09b0c3027111a91bafb3dde`](https://testnet.bscscan.com/tx/0x6769df6f6487c75b62d1499e61c0b6b304778d03d09b0c3027111a91bafb3dde) |
| **Milestone 1 Payout (300 mUSDT)** | BSC Testnet (97) | [`0x91f2c992dfa0f419cc48c2f55b6b004164fbcfb6827e46290242a5f28836bdf1`](https://testnet.bscscan.com/tx/0x91f2c992dfa0f419cc48c2f55b6b004164fbcfb6827e46290242a5f28836bdf1) |

## Project Structure

```text
shieldtab/
├── .github/
│   └── workflows/
│       └── test.yml              # CI workflow running Hardhat tests
├── contracts/
│   ├── ShieldTabEscrow.sol       # Minimal non-custodial milestone escrow contract
│   └── MockERC20.sol             # Testnet mUSDT (6 decimals) ERC-20 mock
├── scripts/
│   └── deploy.ts                 # BSC Testnet deployment script
├── test/
│   └── ShieldTabEscrow.test.ts   # 5 unit & negative-path guard tests
├── web/
│   ├── index.html                # Standalone product UI (Vercel Root Directory: web)
│   └── logo.png                  # Official ShieldTab transparent logo
├── .env.example                  # Sample environment variables (never commit .env)
├── CODE_OF_CONDUCT.md            # Community standards
├── hardhat.config.ts             # Solidity 0.8.24 + BSC Testnet (chain 97) config
├── LICENSE                       # MIT License
├── package.json                  # Scripts and Hardhat dependencies
├── README.md                     # Project overview, diagrams, and verified evidence
├── SECURITY.md                   # Responsible disclosure & security policy
├── THREAT_MODEL.md               # Honest privacy and trust boundary documentation
└── tsconfig.json                 # TypeScript configuration
```

## Quick Start & Reproducible Verification

### 1. Clone and install
```bash
git clone https://github.com/thesithunyein/shieldtab.git
cd shieldtab
npm install
```

### 2. Run the escrow contract test suite
```bash
npm test
```

Verified local output:
```text
  ShieldTabEscrow
    ✔ releases milestone to contractor on payer approval
    ✔ blocks unauthorized release
    ✔ blocks double release
    ✔ blocks refund before deadline
    ✔ refunds to refundTo after deadline and blocks double refund

  5 passing (2s)
```

### 3. Open the web app locally
Open `web/index.html` directly in your browser, or run a static server:
```bash
npx serve web
```

### 4. Deploy `ShieldTabEscrow.sol` to BSC Testnet
Use a **testnet-only** burner wallet with a small amount of tBNB (never commit private keys):
```bash
# PowerShell
$env:PRIVATE_KEY = "0x<your-testnet-private-key>"
npm run deploy:bsc-testnet
```


### 5. Reproducing Escrow #1 with Testnet `mUSDT`
To mint fresh testnet `mUSDT` (6 decimals) for your own test escrow on BSC Testnet:
- Token contract: [`0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d`](https://testnet.bscscan.com/address/0x1EC1C7B9a573159E401122189CCf3CacB9fBED2d)
- Call `mint(yourAddress, 1000000000)` (`1,000 mUSDT`), then `approve(0xb3855801D26B2a206734f80d9712Ea2F5DAD73ff, 1000000000)`.
- Use `ShieldTabEscrow.createEscrow(...)` or `attachZecProof(escrowId, "0x<64-hex-zec-txid>")` at `gasPrice: 0.1 gwei`.

## Security

Please review [`SECURITY.md`](./SECURITY.md) for responsible disclosure instructions and [`THREAT_MODEL.md`](./THREAT_MODEL.md) for known privacy and trust assumptions.

- **Non-custodial design:** Funds are held only by `ShieldTabEscrow.sol`; only the `payer` can release milestones early, and anyone can trigger a timeout refund to `refundTo` after the deadline.
- **Replay & double-claim protection:** Milestones cannot be released twice, refunded before deadline, or refunded after release (`AlreadySettled`, `DeadlineNotReached`, `NotPayer`, `ProofAlreadySet`).
- **Audit status:** Unaudited hackathon MVP — do **not** deposit production mainnet funds until independently audited.

## Roadmap

- Live browser signing via `@rhea-finance/zcash-wallet-adapter` (`fundingSource: "shielded"`) and MetaMask/EIP-1193 providers.
- Atomic HTLC-first ZEC → BSC routing option with transparent solver fallback disclosures.
- Mainnet proof with small production USDT/USDC settlement and third-party contract review.

## Code of Conduct & Contributing

Participation in this project follows the [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md). Issues and pull requests are welcome—please keep changes focused, include tests for any contract modifications, and never commit secrets or `.env` files.

## License

Released under the [MIT License](./LICENSE).

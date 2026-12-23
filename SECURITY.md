# Security Policy

## Scope

This policy covers the smart contracts in `contracts/` (`ShieldTabEscrow.sol`) and the static web application in `web/`.

## Reporting a Vulnerability

If you discover a security issue, privacy leak, or contract vulnerability:

1. **Do not** open a public issue with exploit details.
2. Report it privately through GitHub Security Advisories on [`thesithunyein/shieldtab`](https://github.com/thesithunyein/shieldtab/security/advisories).
3. Include a clear description, affected file or function, and reproducible steps or a Hardhat test case if possible.

## Security Status & Known Limitations

- **Unaudited MVP:** `ShieldTabEscrow.sol` is an open-source hackathon prototype verified with automated unit tests (`5/5 passing`), not an independently audited production protocol.
- **Testnet evidence only:** Do not send mainnet funds to the testnet deployment addresses listed in `README.md`.
- **Public BSC settlement:** Contractor addresses, payout amounts, and settlement timestamps are public on BNB Smart Chain. See [`THREAT_MODEL.md`](./THREAT_MODEL.md) for full privacy boundaries.

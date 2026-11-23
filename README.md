# CryptoTax FI

Personal Finnish crypto-tax workspace with a Finnish / English interface. No annual report paywall.

## Run

```sh
bun install
bun run dev
bun test
```

For Vitest suites, run `bunx vitest run`. Private persistence requires the connected Lovable Cloud environment and the integration-generated environment configuration; do not commit secrets. Demo mode works without an account.

## Classroom demonstration

1. Open **Tuo tapahtumat / Import transactions** and switch the language in the top-right corner.
2. Choose **Avaa demotila / Open demo mode**, inspect the sample preview, then import all 12 rows.
3. Review an ETH sale and its FIFO acquisition lot. The sample includes prior-year purchases.
4. Correct the UNKNOWN purchase's missing value to EUR 50 (demonstration data only).
5. Mark the fake USDC incoming token as spam, write a reason, and save its exclusion.
6. Review the annual tax summary, confirm the data and download the Finnish PDF and CSV exports.

Demo data is separate from private data and is cleared on reload. For persistence, create an email account, confirm the email and import the downloaded sample CSV in your signed-in workspace instead.

## Assignment files

- `PRD.md`: idea, audience, scope, flow, acceptance tests and limitations.
- `diagram.png`: visual import → review → report flow.
- `roadmap.md`: implementation checklist.

## Verified

17 automated tests cover routing, cross-year FIFO, gains/losses, swaps, internal transfers, duplicate reimports, missing prices, staking/lending/mining, contract identity and CSV formats. Browser checks covered signed-in CSV processing, private file storage, read-back after reload, corrections, exclusion, duplicate retry, PDF/CSV downloads and mobile layouts.

## Important limitations

This is a working core prototype, not a certified tax product. Review the report against your own records and official guidance before filing. It does not submit a tax return. Only 2026 core rules have been reviewed; other years are blocked pending rule review. NFT/derivative rules, crypto-denominated fee treatment, small-disposal exemptions and special cases need further treatment. Multi-row exchange formats may need consolidation. Historical pricing is an optional CoinGecko daily reference, not an exact execution-time valuation; missing prices remain manual review items. DexScreener current liquidity cannot establish historical value or prove token safety. Hosting/storage and data providers can incur usage costs.

# CryptoTax FI

Personal Finnish crypto-tax workspace with a Finnish / English interface. No annual report paywall.

## Run

```sh
bun install
bun run dev
bun test
```

For Vitest suites, run `bunx vitest run`. No account or sign-in is required. Personal transactions, original CSV text and correction history are stored in this browser's IndexedDB on this device. The core import, review and calculation flow does not send transaction files to Cloud.

## Personal installation and backups

Publish the app and open it in a browser. **Asetukset / Settings → Asenna äppi / Install app** offers the browser installation prompt or platform-specific home-screen instructions. This is an installable web app, not a native executable. Opening it may require internet; no offline service worker is installed. Optional public market lookups also require internet.

Use **Lataa varmuuskopio / Download backup** to save a JSON copy containing transactions, original files and correction history, and **Palauta varmuuskopio / Restore backup** to restore it on another device. Existing device data is replaced only after confirmation. Clearing browser data, using private browsing or changing the app's origin can lose access to local data; keep a separate backup. Other people using the same browser profile can access it. Legacy Cloud records and owner policies are left unchanged and are not automatically imported into the device workspace.

## Classroom demonstration

1. Open **Tuo tapahtumat / Import transactions** and switch the language in the top-right corner.
2. Choose **Avaa demotila / Open demo mode**, inspect the sample preview, then import all 12 rows.
3. Review an ETH sale and its FIFO acquisition lot. The sample includes prior-year purchases.
4. Correct the UNKNOWN purchase's missing value to EUR 50 (demonstration data only).
5. Mark the fake USDC incoming token as spam, write a reason, and save its exclusion.
6. Review the annual tax summary, confirm the data and download the Finnish PDF and CSV exports.

Demo data is separate from personal device data and is cleared on reload. Exiting a demo restores the personal workspace without changing it. Importing a selected CSV directly in the personal workspace persists it without an account; opening demo mode with a selected file keeps that file selected.

## Assignment files

- `PRD.md`: idea, audience, scope, flow, acceptance tests and limitations.
- `diagram.png`: visual import → review → report flow.
- `roadmap.md`: implementation checklist.

## Verified

Automated tests cover cross-year FIFO, gains/losses, swaps, internal transfers, duplicate reimports, missing prices, staking/lending/mining, contract identity, the complete 220-row Coinbase demo, UTC normalization, local persistence, backup validation and preservation of original CSVs. Browser checks cover account-free import, reload read-back, corrections, duplicate retry, demo isolation, backup and mobile Finnish/English views.

## Important limitations

This is a working core prototype, not a certified tax product. Review the report against your own records and official guidance before filing. It does not submit a tax return. Only 2026 core rules have been reviewed; other years are blocked pending rule review. NFT/derivative rules, crypto-denominated fee treatment, small-disposal exemptions and special cases need further treatment. Multi-row exchange formats may need consolidation. Historical pricing is an optional CoinGecko daily reference, not an exact execution-time valuation; missing prices remain manual review items. DexScreener current liquidity cannot establish historical value or prove token safety. Hosting/storage and data providers can incur usage costs.

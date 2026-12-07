# CryptoVero

Personal Finnish crypto-tax workspace with a Finnish / English interface.

Link for the website https://cryptovero.lovable.app/

## Run

```sh
bun install
bun run dev
bun test
```

For Vitest suites, run `bunx vitest run`. No account or sign-in is required. Personal transactions, original CSV text and correction history are stored in this browser's IndexedDB on this device. The core import, review and calculation flow does not send transaction files to Cloud.

## Installation and backups

Publish the app and open it in a browser. **Asetukset / Settings → Asenna äppi / Install app** offers the browser installation prompt or platform-specific home-screen instructions. This is an installable web app, not a native executable. Opening it may require internet; no offline service worker is installed. Optional public market lookups also require internet.

Use **Lataa varmuuskopio / Download backup** to save a JSON copy containing transactions, original files and correction history, and **Palauta varmuuskopio / Restore backup** to restore it on another device. Existing device data is replaced only after confirmation. Clearing browser data, using private browsing or changing the app's origin can lose access to local data; keep a separate backup. Other people using the same browser profile can access it. Legacy Cloud records and owner policies are left unchanged and are not automatically imported into the device workspace.

## Walkthrough

1. Open **Tuo tapahtumat / Import transactions** and switch the language in the top-right corner.
2. Import a CSV export (for example a Coinbase export) and inspect the preview, duplicates and rejected rows.
3. Open **Tapahtumat / Transactions**, review a sale and its FIFO acquisition lots, and fix the items marked for review.
4. Set the provider country for providers without one, using the bulk panel.
5. Add a round under **Krypto-seed-sijoitukset / Crypto seed investments** and export it to the transactions.
6. Review the overview and estimated tax, then download the PDF report in Finnish or English and the CSV exports.

Optional sample data (**Avaa esimerkkiaineisto / Open sample data**) is kept separate from personal device data and is cleared on reload.

## Repository layout

Everything needed to build, run or continue the application lives in this repository.

**Product and process documents**
- `PRD.md`: idea, audience, scope, flow, acceptance tests and limitations.
- `diagram.png`: visual import → review → report flow.
- `TASKS.md`: development checklist and verification status.
- `AGENTS.md`: rules for AI coding assistants (deterministic tax engine, local-only storage, shared CSV parsing).

**Application**
- `src/`: application code — tax engine, CSV import, UI components, routes and tests.
- `public/`: logo, icons, web manifest and the sample CSV download.
- `supabase/`: public market-reference functions.

**Required to run the app**
- `package.json`, `bun.lock`: dependencies and exact package versions.
- `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `components.json`, `.env`: build, test and runtime configuration.

**Tooling (optional)**
- `.gitignore`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `bunfig.toml`: version control, linting and code style.
- `.lovable/`: editor metadata only. Not used by the application and safe to delete when working elsewhere.

## Verified

Automated tests cover cross-year FIFO, gains/losses, swaps, internal transfers, duplicate reimports, missing prices, staking/lending/mining, contract identity, the complete 220-row Coinbase fixture, UTC normalization, local persistence, backup validation and preservation of original CSVs. Browser checks cover account-free import, reload read-back, corrections, duplicate retry, sample-data isolation, backup and mobile Finnish/English views.

## Important limitations

This is a working core prototype, not a certified tax product. Review the report against your own records and official guidance before filing. It does not submit a tax return. Only 2026 core rules have been reviewed; other years are blocked pending rule review. NFT/derivative rules, crypto-denominated fee treatment and special cases need further treatment. The 1 000 € small-disposal rule is applied to crypto only; the real rule covers all of a person's disposals for the year. Multi-row exchange formats may need consolidation. Historical pricing is an optional CoinGecko daily reference, not an exact execution-time valuation; missing prices remain manual review items. DexScreener current liquidity cannot establish historical value or prove token safety. Hosting/storage and data providers can incur usage costs.

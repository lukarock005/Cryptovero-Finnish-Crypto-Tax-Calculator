# CryptoVero — Development Checklist

Development checklist based on `PRD.md`, reconciled with the current application and verification on 1 December 2026.

## Product deliverables
- [x] Define the investor's problem, audience, inputs, outputs and acceptance criteria in `PRD.md`.
- [x] Document setup, local storage, backups, installation and limitations in `README.md`.
- [x] Include the import → review → report flow diagram (`diagram.png`).
- [x] Provide a working CryptoVero workspace rather than a separate marketing homepage.
- [x] Clearly distinguish optional sample data from personal tax records.

## Import and personal workspace
- [x] Support multiple CSV files, delimiter/BOM detection, positional mapping and preview.
- [x] Use the same parser and mapping for preview and saved transactions.
- [x] Normalize exchange UTC dates and reject invalid rows without inventing values.
- [x] Detect duplicates and preserve original CSVs with imported transactions.
- [x] Store personal transactions and correction history atomically in IndexedDB without sign-in.
- [x] Keep sample workspaces in separate memory; do not overwrite personal data.
- [x] Provide JSON backup/restore and manifest-based installation without an offline service worker.

## Calculation and review
- [x] Calculate cross-year FIFO lots, disposals, gains, losses and crypto swaps using Decimal.js.
- [x] Preserve acquisition costs for matched internal transfers.
- [x] Calculate staking/lending/airdrop capital income and mining earned income.
- [x] Test the €1,000 small-disposal calculation using cryptocurrency disposal proceeds and costs recorded in CryptoVero.
- [x] Cover deemed acquisition cost and the capital-tax estimate with tests.
- [x] Flag missing prices, acquisition history, suspicious tokens and unknown provider jurisdiction.
- [x] Allow corrections and reasoned exclusion/restoration with audit history.
- [x] Record crypto seed investments, USDC/USDT payments, token cost basis and vesting/unlocks.
- [x] Export seed payment/acquisition transactions without exporting them twice.

## Reports and interface
- [x] Provide the overview, transactions, import, crypto seed investments, report and settings pages.
- [x] Support Finnish/English display text and Finnish/English PDF selection.
- [x] Include annual figures, transaction details, FIFO calculations and calculation explanations in PDF exports.
- [x] Provide normalized transaction and disposal CSV exports.
- [x] Require the user's confirmation before downloading a report; keep unresolved items visible.
- [x] Use the shared workspace shell, professional green/gold identity and page-specific metadata.

## Verification performed
- [x] Run all seven Vitest suites: **41/41 tests passed**.
- [x] Confirm the latest preview compilation signal: **build OK**.
- [x] Inspect every content route: unique CryptoVero title, description, Open Graph metadata and Twitter card via `pageHead`.
- [x] Verify root-link entry redirects to `/yleiskatsaus` without sign-in.
- [x] Import the uploaded Coinbase 220-row CSV in a fresh browser: **220 imported, 0 duplicates, 0 rejected rows**.
- [x] Reload and confirm saved transactions remain visible (70 rows in the selected 2026 view; the file spans multiple years).
- [x] Check the main workspace pages in the browser without JavaScript runtime errors.
- [x] Run `eslint src` and record its result rather than treating passing tests as a clean lint result.

### Source-check findings / follow-up
The source is **not lint-clean**: `eslint src` reports 989 errors and 11 warnings. Of the errors, 987 are formatting findings; the other two are `prefer-const` in the importer and `no-control-regex` in language handling. Warnings concern shared component exports and a workspace effect dependency. These pre-existing findings were not suppressed or mass-reformatted during this documentation task.

- [ ] Review and fix the two non-formatting lint findings, then format owned source files without editing generated integration/router files.
- [ ] Review the workspace effect dependency without changing manual tax-year selection behavior.
- [ ] Review component-export development warnings and rerun lint after cleanup.
- [ ] Reconcile older PRD wording with current behavior: PDFs support both languages, reviewed reports may include unresolved warnings, and the small-disposal rule has partial coverage.

## Boundaries and future validation
- [ ] Validate specialized tax cases, NFTs, derivatives and crypto-denominated fees before expanding their support.
- [ ] Review tax rules for years other than 2026 before enabling those reports.
- [ ] Validate multi-row exchange trade consolidation before claiming universal CSV support.
- [ ] Recheck mobile layouts and both report languages/PDF contents before a release; this audit exercised desktop workspace navigation, not every report/export combination.

Historical market prices remain optional daily references, not verified execution-time valuations. The PDF is a supporting calculation, not an official tax return; users enter figures in OmaVero themselves. Automatic wallet/exchange synchronization is not implemented. Hosting and external data services may incur costs.

CryptoVero only processes cryptocurrency transactions. Its €1,000 threshold calculation is based on the crypto disposals recorded in the application and does not include other asset classes. If the taxpayer has other qualifying disposals, those must be considered separately when determining whether the statutory annual threshold is exceeded.
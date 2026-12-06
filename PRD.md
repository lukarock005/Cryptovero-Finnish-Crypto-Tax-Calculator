# CryptoVero — Product Requirements Document

**Product:** CryptoVero  
**Market and tax jurisdiction:** Finland  
**Application:** https://cryptovero.lovable.app  
**Document purpose:** Standalone product and implementation specification  
**Status:** Describes the current prototype and its documented limitations  
**Version:** 4.0 — 6 December 2026

## How to use this document

This document explains what CryptoVero is, who it is for, how its main workflows should behave, which technical boundaries apply, and what the current prototype does and does not support. It is intended to be understandable on its own and can be supplied to a developer or AI coding assistant together with the source repository.

When using it to plan or implement changes:

- Treat the requirements and limitations below as the product context; inspect the current source code before proposing changes.
- Preserve the Finnish tax scope. Do not silently generalise the tax engine to other countries or tax years.
- Do not claim universal CSV compatibility. Provider exports vary and must be mapped and verified.
- Keep financial calculations deterministic and covered by tests. Do not use an AI model at runtime to invent transaction values, acquisition costs or tax outcomes.
- Keep uncertainty visible. Do not replace missing prices or acquisition costs with invented values or silently treat them as zero.
- Do not describe the PDF as an official tax return, tax decision, or Vero-approved document. The user files in OmaVero.
- Treat the presale / vesting tracker as a secondary feature; the core product is Finnish crypto tax calculation and reporting.

## 1. Product summary

CryptoVero is a bilingual (Finnish / English), browser-based crypto tax workspace for private individuals in Finland. It helps users organise crypto-asset records and prepare a traceable annual tax calculation using Finnish tax rules and the Finnish Tax Administration's (Vero) published crypto-asset guidance.

The main workflow combines supported exchange and wallet CSV exports, maps and normalises transaction records, flags incomplete or suspicious entries for user review, calculates supported disposals using a deterministic FIFO engine, and generates a detailed PDF calculation plus CSV exports. The user then enters the required annual figures in OmaVero and attaches the detailed calculation where required.

**Language and tax jurisdiction:** The documentation is written in English. The application supports Finnish and English. Its tax logic is specifically scoped to Finland and the Finnish reporting workflow in OmaVero; CryptoVero is not a global, multi-country crypto tax calculator. The current implemented rule set is focused on tax year 2026 and must be reviewed before use for other tax years.

A supplementary **presale / token-vesting tracker** lets users record an agreed token allocation, a larger initial unlock and later scheduled or actual unlocks. Supported payment and token-receipt events can be exported into the same transaction ledger. This is an extra capability, not the primary product workflow.

CryptoVero is a tax-recording and calculation workspace — not an investment platform, exchange, wallet, tax authority product or automatic tax-filing service. Users remain responsible for checking source data, tax treatment, and the figures entered into OmaVero.

## 2. Problem and product opportunity

Finnish private crypto users may need to combine transaction histories from several exchanges, wallets and protocols. Provider exports differ in column names, event labels, timestamp conventions and data coverage. A single universal CSV template does not exist, and a user may need multiple export types from one provider to cover trades, ledgers, deposits, withdrawals, fees and rewards.

The main problems CryptoVero is designed to address are:

1. **Fragmented transaction history:** purchases, sales, swaps, transfers and rewards are spread across different exchanges and wallets.
2. **Inconsistent data exports:** CSV column names, event labels, timestamps and available details vary by provider and export type. Files need to be mapped and consolidated before they can be calculated consistently.
3. **Time-consuming FIFO calculations:** when a user has hundreds of transactions and acquisition lots across multiple years, matching disposals to the oldest available lots can be tedious and error-prone to do manually.
4. **Incomplete or uncertain data:** missing EUR prices, unknown acquisition history, spam-token deposits and unmatched transfers need investigation. A displayed wallet balance does not prove that a token has a reliable market value or can be sold at that value.
5. **Cost and privacy concerns:** financial transaction histories are sensitive, and paid plans for specialist tax tools may be a barrier for some users. The current prototype does not require an account or paid subscription.
6. **OmaVero preparation:** users need understandable annual figures and a traceable transaction-level calculation, while the actual tax return is still completed by the user.

The product opportunity is a Finland-specific, local-data workflow for consolidating transaction records, reviewing data quality and producing explainable tax calculations.

## 3. Target users

### Primary users
- Finnish private crypto investors using one or more exchanges or wallets who need annual transaction records and tax calculations for OmaVero.
- Users with a high volume of transactions who need acquisition-cost matching and FIFO calculations across their available history.

### Secondary users
- DeFi participants who receive staking, lending or airdrop rewards.
- Users who occasionally need to record a presale allocation or token-unlock schedule as an additional use case.

## 4. Product goals and value proposition

**One reviewable workflow from exchange records to a Finnish crypto tax working report.**

The prototype aims to:
- Reduce manual consolidation of multiple CSV exports.
- Map supported provider exports into a common transaction ledger.
- Make acquisition-cost matching and FIFO calculations traceable.
- Keep unresolved data issues visible for user review and correction.
- Keep core personal transaction records in the browser's local IndexedDB workspace, without a required sign-in.
- Produce Finnish and English PDF / CSV outputs that the user can inspect before filing.
- Offer optional recording of presale allocations and token unlocks without making that feature central to the product.

## 5. Scope and functional requirements

### 5.1 Export, import and transaction workspace

**User action before import:** The user downloads relevant transaction-history exports from each exchange or wallet. Depending on the provider, more than one file may be needed (for example, a trades export and a separate ledger, deposit or withdrawal export) to cover the required activity.

- Import one or multiple CSV files from supported exchanges and wallet-export sources.
- CSV is a common export option across major providers, but there is no single universal crypto CSV schema. Column names, event labels, timestamp conventions and data coverage vary by provider and export type.
- The current importer recognises a set of common header aliases and supports column mapping for supported file layouts. It does **not** promise automatic compatibility with every exchange, wallet, export or multi-row trade format.
- Detect common delimiter and BOM variations, preview rows and support column mapping where needed.
- Reuse the same parser and mapping logic for preview and committed import.
- Normalise supported timestamps and event types while preserving original source records.
- Detect duplicate imports and show accepted, duplicate and rejected rows before the user commits an import.
- Keep imported files associated with the transaction history.
- Store personal transactions, original CSV text, seed records and correction history in the browser's IndexedDB workspace.
- Keep optional sample data separate from personal records.
- Offer JSON backup and restore.

**Provider export examples:** Coinbase offers monthly and custom account statements in CSV; Binance offers transaction-history and spot-trade history exports, including CSV; Kraken provides separate Trades and Ledgers exports and allows CSV format selection. These examples show that CSV exports are available, not that providers use identical file layouts or include all relevant activity in one file.

### 5.2 Review, warnings and corrections

The review stage is a validation and human-review queue. It is not a promise that the application can identify every scam or independently verify every token market.

- Flag missing EUR prices, incomplete acquisition history, unknown provider jurisdiction, suspicious token / contract records, unclassified event types, possible unmatched transfers and crypto-denominated fee cases requiring separate tax review.
- Mark certain contract-address deposits / airdrops as suspicious and prompt the user to check the contract and price reliability.
- A token can appear in a wallet with a large displayed or quoted balance even though there is no credible market or sufficient liquidity to sell it at that value. A displayed balance alone is not proof of realizable value.
- Prompt the user to review token identity / contract and reliable price or liquidity evidence. **The current prototype does not independently run an on-chain liquidity audit, certify a token as a scam, or guarantee a realizable market price.**
- Allow user corrections and reasoned exclusion / restoration, preserving an audit history.
- Do not silently invent missing prices or present an unknown acquisition cost as a known zero cost.
- Keep unresolved warnings visible in the report. The user must review them before relying on figures for filing.

### 5.3 Finnish crypto tax calculation

This module is designed around Finnish personal taxation and Vero's published crypto-asset guidance. Changing the interface language does not change the tax jurisdiction or turn the product into a global tax calculator.

- Use Decimal.js deterministic calculations; AI is not used at runtime to invent prices, tax rules or financial results.
- Match supported acquisition lots using FIFO across available history, including prior-year lots.
- Treat supported crypto-to-crypto swaps as disposals and create a subsequent acquisition lot.
- Match qualifying own-wallet transfers using transaction details / hashes so internal movements are not automatically treated as sales.
- Separate gains and losses and track supported staking / lending / airdrop capital-income events and proof-of-work mining earned-income events.
- Include the prototype's current 2026 deemed acquisition cost options and the limitations stated in the report and README.
- Track provider jurisdiction for the 2026 reporting distinction between Finnish and foreign service providers.

### 5.4 Optional feature: presale / token-vesting tracker

The prototype includes a supplementary tracker for users who receive tokens through a presale or private allocation. It records the payment, agreed token allocation, initial unlock and later scheduled / actual unlocks. The feature is separate from the main exchange-CSV workflow and is not the product's primary value proposition.

Supported payment and actual token-receipt events can be exported into the common transaction ledger, with duplicate-export protection. Users should record actual receipt dates and amounts based on wallet history rather than assuming every scheduled unlock is automatically delivered.

**Implementation and tax boundary:** In the current prototype, the seed payment is exported as an outgoing USDC / USDT disposal record, and actual received token tranches are exported as acquisition lots using the reference allocation cost. This is a record-keeping and calculation implementation, not a universal legal conclusion about every presale, SAFT, token warrant, lock-up or vesting contract. The user must review the project agreement, actual receipt facts and Finnish tax treatment.

### 5.5 Reports and exports

- Provide overview, transactions, import, seed investments, tax report and settings screens.
- Support Finnish and English interface text and PDF report language selection.
- Generate an annual PDF with summary values, disposal detail, FIFO lots, income categories, calculation explanations, review warnings and reporting guidance.
- Provide normalised transaction and disposal CSV exports.
- Explain that the PDF is supporting calculation documentation, not an official tax return or tax decision.
- Require the user to enter and submit the information in OmaVero; CryptoVero does not submit the return.

## 6. Main user journey — six reporting steps

1. **Export:** Download the available transaction-history CSVs from each exchange / wallet. Include relevant trade, ledger, deposit, withdrawal, fee and reward exports where available. A provider may require several different exports.
2. **Import and map:** Upload one or multiple supported files. CryptoVero detects supported header aliases or lets the user map columns, previews valid / duplicate / rejected rows and normalises supported records into one reviewable ledger.
3. **Review and correct:** Inspect automatically flagged missing prices, missing acquisition history, suspicious token deposits / airdrops, unclassified records, unmatched transfers, provider-jurisdiction gaps and fee cases requiring review. Check token contract and price / liquidity evidence manually; correct or exclude items with a reason.
4. **Calculate:** Select the tax year and run the deterministic Decimal.js engine over the available acquisition history, FIFO lots, supported disposals / swaps, supported EUR fees and income events.
5. **Generate report:** Review annual gains, losses and other income, download the itemised PDF calculation / FIFO appendix and, where useful, normalised CSV exports.
6. **File in OmaVero:** Enter the annual figures in the relevant MyTax / OmaVero fields and attach the itemised PDF using the appropriate attachment type where applicable. For tax year 2026, follow Vero's current split between Finnish and foreign service providers and the required distinction between gains and losses. CryptoVero does not submit the return.

The optional presale / vesting feature can contribute supported payment and receipt events to the same ledger, but it does not change the main six-step tax-reporting workflow.

## 7. Technical architecture

The current prototype uses:
- **UI / framework:** React, TypeScript, TanStack Start / Router and Tailwind CSS.
- **CSV parsing:** Papa Parse.
- **Financial calculations:** Decimal.js, in deterministic tax-engine functions.
- **Local persistence:** idb-keyval over IndexedDB; Zod validates workspace / backup structures.
- **PDF generation:** jsPDF and jsPDF-AutoTable.
- **Tests:** Vitest, Testing Library and fake-indexeddb.
- **Optional reference data:** bounded public-market lookups may use external services. Such lookups are not verified execution-time historical prices and need manual review.

## 8. Privacy and data handling

- The personal workspace requires no sign-in.
- Personal transactions, original import text, seed records and correction history are stored in the user's browser IndexedDB on that device.
- The core import, review and calculation flow does not send transaction files to a cloud database, as documented in the project README.
- Users can export and restore a JSON backup. Clearing browser data, using private browsing or changing the app origin can remove access to local records; users need to keep their own backup.
- The app is browser-local for core records, but it is not guaranteed to be fully offline: opening the hosted app and optional market lookups can require internet access.

## 9. Current implementation and verification status

The following results describe the current prototype at the recorded verification points:

- **41/41 automated tests passed** across seven Vitest suites.
- A fresh-browser import test of a **220-row Coinbase CSV**: 220 imported, zero duplicates and zero rejected rows.
- The product owner reports manually testing **30+ CSV files of different sizes / layouts**, including personal transaction history as well as demo files. The owner reports that the tested files imported and deliberately included data issues were detected. This is owner-reported hands-on testing, not an independently audited compatibility claim.
- A successful preview / build signal and browser checks of the main workspace routes were recorded.
- A generated example PDF shows a 280-transaction year view, 88 disposals and 14 income events, with zero open review items after the user reviewed the records. This is an example report, not a final tax return or independent validation of tax correctness.

These verification results do not certify every tax scenario or prove compatibility with every exchange format.

## 10. Finnish reporting alignment and official boundary

The Finnish Tax Administration's MyTax instructions describe an annual-summary method for crypto disposals. The taxpayer enters the required annual totals and adds a separate calculation that itemises the year's disposals. Where a tax-year calculation contains both gains and losses, Vero instructs the taxpayer to separate the profitable and loss-making disposals and enter the respective calculations separately. The attachment type is **“Attachment regarding crypto assets”**; the detailed calculation should be saved as PDF because MyTax does not accept Excel as that attachment.

For tax year 2026, Vero's instructions add a distinction between gains / losses generated through Finnish and foreign crypto-asset service providers. The user must follow the current MyTax fields and reporting flow when filing. CryptoVero prepares annual figures and a supporting PDF; it does not submit exchange CSVs directly to Vero.

The final step is **manual filing by the user**. CryptoVero does not connect to OmaVero, submit the return or guarantee that its report is accepted as a tax decision. Vero's published instructions describe the attachment workflow; they do not approve, certify or endorse CryptoVero.

The generated PDF is a supporting calculation. The taxpayer remains responsible for source completeness, identifying all relevant transactions and wallets, resolving warnings, checking the tax treatment and entering the correct figures.

**Official reference:** [Vero — How to report income from crypto assets and virtual currencies in MyTax](https://www.vero.fi/en/individuals/property/investments/virtual-currencies/how-to-report-gains-and-losses-from-virtual-currencies-in-mytax/) (page marked last updated 1 January 2026; accessed 6 December 2026).

**Provider export references used to check the CSV wording:**
- [Coinbase — Account statements and gain/loss reports](https://help.coinbase.com/en/coinbase/taxes/tools/statements): monthly and custom statements can be downloaded in CSV format.
- [Binance — How to Generate Transaction History](https://www.binance.com/en/support/faq/detail/990afa0a0a9341f78e7a9298a9575163): account transaction records can be generated for selected periods; Binance also documents separate spot trade-history CSV exports.
- [Kraken — How to export your account history](https://support.kraken.com/articles/208267878-how-to-export-your-account-history): separate Trades and Ledgers export types are available, with CSV as a selectable format.

These provider examples support the statement that CSV is common, not that every provider uses an identical file layout or that every available export includes all relevant activity. Some providers require more than one export and the current CryptoVero importer only claims support for recognised / mapped layouts.

## 11. Non-goals and known limitations

- No automatic exchange or wallet API synchronisation.
- No automatic tax-return submission to OmaVero.
- No claim that every exchange CSV has the same structure, contains all activity, or imports without mapping / consolidation.
- No certification of the tax engine or blanket support for every Finnish tax scenario.
- NFTs, derivatives, crypto-denominated fee handling and other specialised situations need additional validation.
- Only the current 2026 core rules have been reviewed; other tax years require separate rule review.
- Historical daily market prices are optional references, not verified execution-time valuations. The prototype does not independently verify token pool liquidity or prove that a wallet's displayed token balance can be realised at a quoted price.
- Some multi-row exchange trade exports may require manual consolidation.
- The small-disposal rule is only partially covered in the current prototype and applies in law to all of the individual's disposals, not crypto alone.
- Seed / presale contract-specific legal and tax interpretation remains the user's responsibility; planned unlock schedules must be checked against actual token receipts.

## 12. Acceptance criteria

The product requirements are met when the application can:

1. Import one or more supported CSV files and preview accepted, duplicate and rejected rows before committing.
2. Use the same mapping logic for preview and saved transactions.
3. Store the personal workspace locally and create / restore a JSON backup.
4. Let the user inspect a disposal and the FIFO lots used in its calculation.
5. Keep missing prices, suspicious tokens and unmatched / incomplete acquisition histories visible for user review.
6. Optionally record a supported presale payment, token allocation and unlock receipts, then export supported events into the ledger without duplicate export.
7. Separate supported gains, losses and other income categories and explain the calculation method.
8. Generate Finnish / English PDF reports and normalised CSV exports.
9. Make clear in the UI and report that the user must review the figures and file them in OmaVero; CryptoVero does not submit returns.

---

**Product principle:** Make Finnish crypto tax records easier to understand, calculate and review. Never hide uncertainty behind a precise-looking number.

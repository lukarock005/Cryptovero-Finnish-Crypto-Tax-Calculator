# CryptoTax FI — Product Requirements Document

## Idea summary
CryptoTax FI helps a Finnish private investor calculate crypto gains, losses and reward income from exchange and wallet CSV exports. It replaces a recurring annual reporting subscription with a personally controlled tax workspace. A Finnish / English interface also makes the working prototype suitable for a classroom demonstration, while the tax report remains Finnish.

## Problem, users and value
- User: one Finnish private investor with transactions on several services and chains.
- Problem: fragmented exports, uncertain token valuations, missing history and recurring report fees.
- Value: one reviewable import → FIFO → report workflow, transparent calculations, no report paywall.

## Essential functions
- No sign-in; personal workspace, original CSVs and correction history stay in this browser on this device.
- Installable web app; opening it may require internet. JSON backups restore personal data on another device.
- Multiple CSV files, delimiter/BOM detection, positional mapping and preview.
- Normalised transaction categories, duplicate removal and hash-matched own transfers.
- Cross-year FIFO inventory, separate gains/losses and staking/lending/mining income.
- Missing prices/costs block a final report rather than silently default to zero.
- Contract-aware suspicious token review, reasoned exclusion/restoration, audit records.
- Finnish PDF with transaction appendix; normalised and disposal CSV exports.
- Finnish/English language selector and explicitly labelled opt-in demo data.

## Inputs and outputs
Inputs: UTC timestamp, type, sent/received asset and quantity, fee, fee currency, reliable EUR execution value, source, network, hash, wallet and token contracts. Provider jurisdiction is selected by the user, never inferred from a network.
Outputs: annual crypto income summary, FIFO lots, warnings, Finnish PDF and CSV files.

## Main flow
1. Open the personal device workspace directly or opt into the separate in-memory demo.
2. Upload CSV files and inspect detected mappings, rejected rows and duplicates.
3. Confirm valid rows; inspect and correct warnings.
4. Check deterministic calculations and selected tax year.
5. Confirm reviewed data and download reports; enter figures in OmaVero yourself.

## Design and technology
Light financial workspace, navy text, restrained teal accents, accessible tables and mobile layouts. TanStack Start, React, semantic Tailwind v4 tokens, IndexedDB via idb-keyval, Papa Parse, Decimal.js and jsPDF. Calculation code is deterministic, not AI-based. Optional public market-reference functions read no personal workspace data. Legacy Cloud storage is not used by the personal interface and is left unchanged.

## Acceptance tests
- Prior-year acquisition at EUR 100, disposal of 0.5 ETH at EUR 80: cost EUR 50, gain EUR 30.
- Swaps create both a disposal and the next acquisition lot.
- Matched own transfers preserve cost and do not create gains; reimports remain duplicates.
- Staking/lending produce capital income; proof-of-work mining produces earned income.
- Missing prices/costs and unreviewed suspicious valuations are never invented.
- Upload → correction → read-back after reload → PDF/CSV download works without sign-in.
- Demo entry/exit does not overwrite saved personal data; JSON backups retain original CSVs and corrections.
- Changing language preserves transaction data and all navigation remains usable on mobile.

## Honest limitations / later work
This is not certified tax advice or an official tax document. Special cases, small-disposal exemptions, derivatives, detailed crypto-denominated fees and NFT rules require additional treatment. Only 2026 core rules have been reviewed; other years are blocked pending rule review. Multi-row exchange trade exports may require consolidation before import. Current token liquidity cannot prove historical value or safety. CoinGecko daily reference prices are not exact timestamp execution prices, may be unavailable or require a paid plan, and must be manually verified before use. Hosting/storage and external data services may incur usage costs even without a reporting subscription.

## Classroom demonstration
Show the language toggle, open the sample CSV preview, import it, inspect a FIFO sale, correct the missing EUR 50 acquisition, exclude the unverified fake USDC with a reason, and download the Finnish report. Discuss privacy, testing and the difference between a prototype and a validated tax product.

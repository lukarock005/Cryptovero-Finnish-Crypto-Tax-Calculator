<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application rules
- Keep tax calculations in a browser-safe deterministic Decimal-based engine; never use AI or UI totals for financial calculations.
- Persist the personal workspace and original CSVs atomically in IndexedDB; keep opt-in demos in separate memory so they never overwrite personal data.
- Use the same browser-safe CSV parser and positional mapping for preview and import so reviewed rows match saved rows.
- Keep legacy Cloud records and owner policies untouched; the device-only interface does not call private workspace or auth functions.
- Public market-reference functions accept only bounded asset/date or contract/network inputs and never read personal data; lookup failure must leave manual correction available.
- Installation is manifest-only with app icons and browser install prompts; do not add an offline service worker unless offline opening is explicitly requested.
- Normalize exchange UTC date strings to ISO before parsing so Safari and server previews agree.
- Use leaf route metadata and the shared Finnish workspace shell; financial styling uses semantic global CSS tokens.
- Localize display text through the language context without translating stored asset identifiers or tax input; this preserves deterministic calculations across languages.
- Merge browser-safe baseline transaction filter choices with imported values and give options explicit stored values; empty workspaces stay usable and language changes cannot alter filtering.
- AI tax assistant: the browser sends the question plus an app-computed text snapshot to a server function that calls the AI Gateway; nothing is stored server-side, and AI never produces figures used in calculations or reports.

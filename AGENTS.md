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
- Persist personal workspace through authenticated server functions with owner RLS; demo data is opt-in and in-memory, separate from personal data.
- Keep CSV parsing and positional mapping shared between browser preview and authenticated processing so review matches imported rows.
- Normalize exchange UTC date strings to ISO before parsing so Safari and server previews agree.
- Use leaf route metadata and the shared Finnish workspace shell; financial styling uses semantic global CSS tokens.
- Localize display text through the language context without translating stored asset identifiers or tax input; this preserves deterministic calculations across languages.
- Merge browser-safe baseline transaction filter choices with imported values and give options explicit stored values; empty workspaces stay usable and language changes cannot alter filtering.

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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Imported application
- Keep the template's pinned TanStack packages and src/server.ts when merging imported code, to stay compatible with hosting.
- tsconfig keeps strict mode but turns off noUncheckedIndexedAccess, noPropertyAccessFromIndexSignature and exactOptionalPropertyTypes, because the imported suite was written without them.
- zod stays on v3, because the imported forms and schemas use the v3 API.
- All app data is browser-local (localStorage) and there is no sign-in; prototype roles are not access boundaries.
- Images are Lovable asset pointers in src/assets owned by this project; never copy pointers from another project, their URLs do not resolve here.

## HR workspace (imported)
- HR workspace pages live in `src/features/hr`, each under its own `/hr/*` route wrapped by `HRShell`; `src/routes/hr.tsx` mounts `HRProvider` once so state is shared across them.
- HR state is saved in the browser through `useCloudState` (`hr.suite.*` keys) instead of a database, to match the rest of the app; uploaded documents and temporary passwords stay in memory only.
- HR styles are in `src/features/hr/hr.css` and use the site theme tokens; its dashboard classes are prefixed `hrdash-` so they cannot clash with the home dashboard's.

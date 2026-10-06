<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Admin dashboard aggregates go through a dedicated read-only port (AdminStatsReader), never by widening domain repositories. Why: keeps write-side interfaces minimal and swappable.
- Root build:dev copies apps/web/dist to ./dist. Why: the hosting preview deploys from the repo root.

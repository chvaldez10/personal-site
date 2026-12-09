# Personal site

Christian Valdez’s personal site. The app lives in [`chvaldez10/`](chvaldez10/).

Start with the [app guide](chvaldez10/README.md) for local setup, a visual map of the Next.js and Convex architecture, and examples of forms, retrieval, validation, authentication, and media uploads.

Use Node 24 and the pnpm version in `chvaldez10/package.json`. From the app folder, run `corepack enable`, `pnpm install --frozen-lockfile`, then `pnpm dev:web` to start the frontend. It uses the configured shared Convex deployment. Use `pnpm dev` when you intend to start the Convex watcher too.

## Coding agents

[AGENTS.md](AGENTS.md) holds the project rules. The app also has managed Next.js and Convex guidance in [its AGENTS.md](chvaldez10/AGENTS.md). The adjacent `CLAUDE.md` files provide imports for Claude Code. If a session misses either import, open the applicable guidance directly.

Start Codex in `chvaldez10/` to discover both the repository's frontend skill and the app's Convex skills. Claude Code versions with project skill support use the app's `.claude/skills/` for Convex. Open the [frontend skill](.agents/skills/frontend-writing/SKILL.md) or the relevant [Convex skill](chvaldez10/.agents/skills/) directly when native discovery is unavailable. Keep the two Convex directories together when updating via the Convex installer.

The [local pre-commit hook](chvaldez10/docs/package-upgrade/git-hooks.md) runs lint and adds typechecking on `main`. Run `pnpm check` and `pnpm test:e2e` from the app folder for broader checks.

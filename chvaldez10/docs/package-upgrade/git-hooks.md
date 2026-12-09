# Local pre-commit hook

`.githooks/pre-commit` runs `pnpm lint` and adds `pnpm typecheck` on `main`. A failing check stops the commit. The hook uses the app's installed dependencies.

## Activation (once per clone/machine)

```bash
git config --local core.hooksPath .githooks
git config core.hooksPath   # verify: prints .githooks
```

Run this from the repository root in each clone where you want the hooks enabled. Check the current `core.hooksPath` before replacing an existing value.

## Caveats

- Automatic merges skip the pre-commit hook. `--no-verify` bypasses it on a regular commit.
- Run `pnpm check` and `pnpm test:e2e` from `chvaldez10/` for broader local verification.

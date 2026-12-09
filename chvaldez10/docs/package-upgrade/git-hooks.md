# Git Hooks (Optional)

The optional hooks live in the repository's `.githooks/` directory and use the app's installed dependencies.

## Layout

- `.githooks/pre-commit` runs `pnpm lint` and adds `pnpm typecheck` on `main`. A failing check stops the commit.
- `.githooks/pre-merge-commit` runs the same checks before an automatic merge commit. If you resolve a conflict and run `git commit`, the regular pre-commit hook applies.

## Activation (once per clone/machine)

```bash
git config core.hooksPath .githooks
git config core.hooksPath   # verify: prints .githooks
```

Run this from the repository root in each clone where you want the hooks enabled. Check the current `core.hooksPath` before replacing an existing value.

## Caveats

- Fast-forward merges create no commit and run neither hook. `--no-verify` bypasses these checks.
- GitHub Actions runs the broader `pnpm check` and browser suite. Check its result before reporting that CI passed.

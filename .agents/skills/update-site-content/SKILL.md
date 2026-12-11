---
name: update-site-content
description: Rewrite rough notes into copy for this personal site, update existing content, or add one or more entries across site sections. Use existing Convex functions for stored content and edit source-owned copy where it lives. Covers content edits and additions with no deletion.
---

# Update site content

Follow the [project guidance](../../../AGENTS.md). Keep the user's meaning, facts, and tone when polishing rough copy. Use the surrounding content to match length and voice. Apply the rewrite when the user asks to update a specific entry. Return a draft when they ask for wording only.

**Never delete anything.** Leave records, list items, assets, files, and existing field values outside the requested edit in place. Do not use delete, remove, clear, truncate, reset, or replace-all operations. Do not hide, archive, unpublish, or blank out content as a substitute for deletion. This also applies to cleanup and partial failures.

## Find the content and its write path

Trace the requested page or dashboard editor to the source that supplies the field. For Convex data, inspect the deployed function's local handler, validators, and editor caller before running it. Use existing owner-checked functions and the [architecture guide](../../../chvaldez10/docs/architecture.md) for route and deployment details. Edit the owning source file for hardcoded text. A fallback is not the source of truth when the live page reads from Convex.

| Content | Current Convex path |
| --- | --- |
| Tech Finds copy | Read through `brandLogos:pageForAdmin` or the bounded `brandLogos:listForAdmin`. Use `brandLogos:update` with `changes.description` for Details. Match by label, or use alt text and the link to identify an unlabeled logo. New logos use the existing verified image upload flow ending in `images:completeUpload`. |
| Project cards and section copy | Read through `projects:listForAdmin`. Use `projects:update` or `projects:updateSection`, passing the persisted values of required fields outside the edit, including any existing GitHub link. Use `projects:create` for new cards with valid names, descriptions, images, and statuses. |
| K-pop groups and songs | Read through `kpop:listGroups`. Use `kpop:saveGroup` to add or rename a group and `kpop:addSong` to add a track with verified preview details. Verify empty groups with the Convex query because the public page only displays groups with songs. |

For other content, follow its current caller to the owning function. If no existing function supports the change or a required asset is missing, identify the blocker. Do not write raw documents or deploy code to sidestep an existing validation, upload, or authorization requirement.

## Save through Convex

- Run the repo's Convex CLI from `chvaldez10/`. Before a write, check that `CONVEX_DEPLOYMENT` and the app's `NEXT_PUBLIC_CONVEX_URL` resolve to the same intended deployment. Local, preview, and hosted frontends share populated data. Pass the verified deployment explicitly with `pnpm exec convex run --deployment <name> <module:function> '<JSON args>'`. Leave off `--push`. Generate JSON with a serializer when passing user copy to the shell.
- Reuse an authorized Convex CLI session. If an owner-checked function needs an identity, use Convex's supported `--identity` option only with existing deployment permission to act as that user. Resolve the configured `OWNER_EMAIL` through the deployment's indexed `users.email` lookup, use the matched user ID as the Convex Auth subject and the deployment's site URL as issuer, and confirm access with the feature's owner query or a non-null result from `admin:current` when the feature only exposes a public query. Keep the email and identity out of output. If access is denied, report the blocker.
- For an update, match a unique record by ID or stable name, slug, or link. Read the current values before writing, skip an already-applied change, and submit only the requested fields where the function supports a patch. When it requires a full payload, carry forward the current values and check for conflicting edits before saving.

## Add multiple entries and verify

- Turn the request into a list of entries and validate the whole list against the feature's required fields before writing. Ask for information only when a required detail or a record match remains genuinely ambiguous. Check for duplicates within the list and against existing records by the feature's stable key. Skip exact matches and report conflicting matches rather than overwriting them.
- Use an existing batch function if it fits. Otherwise, use the individual create function in the requested order and track returned IDs or stable keys. If a write fails or its result is unclear, read back first. Resume only missing entries after resolving the failure. Never remove already-created entries to undo a partial batch.
- Read back each changed or created entry from the same deployment. When practical, make a fresh read of the affected route without browser automation and check that the intended values reach the page. Report what was saved, any existing matches skipped, and any entries that remain incomplete.

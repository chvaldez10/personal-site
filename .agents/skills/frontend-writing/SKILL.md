---
name: frontend-writing
description: Build or substantially revise UI in this personal site, including layouts, forms, navigation, and visual fixes. Use for frontend work where composition or rendered appearance matters; skip trivial copy edits.
---

# Frontend writing

Follow the [project guidance](../../../AGENTS.md) and apply its preservation check to the affected user flow.

## Establish the design and behavior

- Identify the route, the user's primary task, and what success looks like. For an existing screen, note what must survive the change, such as filters, selection, keyboard focus, or loading, empty, and error states. Preserve visuals and behavior in a code-only refactor.
- Read the target component and its parent. Find a comparable interaction in the app and inspect its primitives, variants, styles, and breakpoints. Check inherited colors and transparent surfaces before changing shared styles. For a visual fix or substantial refactor, capture the rendered baseline when practical.

## Build the complete interaction

- Start with a clear reading order, a reachable primary action, and feedback near the controls. Lay out the flow for narrow screens first, then use available width where it helps. Check longer labels and content on the actual surface. Preserve wording the user supplied.
- Compose from existing shadcn/Radix primitives and established Tailwind or CSS patterns. Use shared `Button` variants for actions and button-shaped links. Reserve `BrandedButton` and `BrandedLink` for prominent page calls to action. Keep feature styles local. Change a shared default only when its affected callers should all receive it, and preserve real exceptions.
- Wire each control through its typed handler to the visible result. Use links for navigation, buttons for actions, named inputs, and visible focus. Keep state with the component that owns the interaction and derive labels and counts from it. For forms, check pending, validation, and failed submission without losing input. For dialogs, provide a clear way out and restore focus to the trigger.
- Keep loading, empty, and failure views usable. Preserve access to surrounding content and controls when an image, animation, or WebGL scene fails. Use the existing fallback where one is available.

## Verify in the browser

- Run `pnpm dev:web` from `chvaldez10/` for a focused frontend check. It uses the shared Convex deployment. Keep routine checks read-only there. Use the existing local fixture for supported scenarios that need controlled failures or data. [App commands](../../../chvaldez10/README.md#commands)
- For meaningful layout or shared-control changes, check desktop and short-phone widths, such as 1280 × 800 and 360 × 640. Compare the same route and state before and after for existing UI, or compare a new screen to the established pattern. Check clipping, overflow, contrast, reading order, and action reachability with real content. Exercise the full affected flow with the keyboard and confirm the visible outcome.
- Match the failure check to the change. For image fixes, check successful loads and an intentionally failed request on first render. For motion, check both ordinary and reduced motion, including how controls and focus behave. Playwright defaults to reduced motion here. For WebGL, also check the fallback with WebGL disabled.
- Use `pnpm test:e2e` for affected existing browser scenarios or bugs that only reproduce in the production build, such as a hydration failure. Inspect relevant tests and fixtures when altering a covered interaction. Check visible outcomes and use roles and accessible names where they describe the UI. Confirm whether a failing test exposes a regression or an obsolete expectation before changing it. [Playwright spec](../../../chvaldez10/tests/browser/site.spec.ts)
- Run the code checks in `AGENTS.md`. In the handoff, name the route, viewport, interaction, and result you verified. When browser access is unavailable, inspect the affected code and report which behaviors remain unverified.

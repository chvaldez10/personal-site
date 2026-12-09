---
name: frontend-writing
description: Build or substantially revise UI in this personal site, including layouts, forms, navigation, and visual fixes. Use for frontend work where composition or rendered appearance matters; skip trivial copy edits.
---

# Frontend writing

Follow the [project guidance](../../../AGENTS.md) and apply its preservation check to the affected user flow.

## Understand the affected UI

- Read the target component and its parent page or layout. Find a comparable component already in the app, then inspect its controls, variants, styles, tokens, and responsive behavior before creating a new pattern. Look for inherited colors and transparent backgrounds before changing a surface.
- Identify the interactions and states the change must preserve. Follow how filters, selection, keyboard focus, and loading, empty, and error states work where relevant, including at responsive breakpoints.
- Identify the user's immediate goal and walk through the task from first view to completion. Decide what information they need at each step, which action should stand out, and how they will know it worked. Consider new and returning users, errors, and content that grows.
- Before changing shared styles or controls, identify which visible part or state the request targets and inspect the rendered baseline when practical. Check the full interaction, including opened panels, options, selected and focus states, and opening and closing motion. Preserve established behavior unless the user asks to change it; reduced-motion support should not remove ordinary animation.

## Implement

- Reuse project components, existing shadcn/Radix primitives, and established Tailwind or CSS patterns when they fit. Keep one-off styles local.
- Use the shared `Button` and its variants for app actions and button-shaped links. Reserve `BrandedButton` and `BrandedLink` for prominent page calls to action. Before adding button color, radius, height, or focus classes at a call site, check whether the shared variant already provides them.
- When a visual behavior should apply to every instance of a shared primitive, update its default instead of relying on each caller to opt in. Keep explicit opt-outs for genuine exceptions.
- Use semantic HTML and accurate props: links navigate, buttons act, labels name inputs, and focus remains visible. Preserve keyboard access and image fallbacks.
- Place controls and feedback where people need them in the task flow. Keep the primary action clear and reachable, distinguish secondary and destructive actions, and provide an obvious way back. Group content or reveal details as needed so longer states do not hide essential controls.
- Check the rendered combination of parent and child styles. Text, placeholders, borders, transparent fields, validation feedback, and disabled or focused controls must be readable on the actual surface.
- Treat copy as part of the layout. Preserve wording the user has chosen, and check that longer headlines or action labels do not wrap controls into nearby content.

## Verify the result

- Review the affected page at desktop and narrow widths when practical. Exercise the whole changed interaction, including opening, selection, keyboard use, and closing where relevant.
- For viewport-sized scenes, also check a short phone and the longest content state for clipping, overlays, and usable text and controls. A section matching viewport height does not prove its content fits; use a simpler composition or natural scrolling when the request permits.
- Walk through the real task at short and long content lengths, including the maximum supported item count when relevant. Check reading order, scrolling, action reachability, feedback, and keyboard use on a short phone and desktop. Fix friction found in the flow before calling the UI done.
- After a UI refactor, compare the changed and preserved interactions with the baseline in the browser. Check hover, click results, and icon placement where affected. When motion matters, check entrance and exit with ordinary and reduced motion settings.
- For pages with action controls, compare primary, secondary, destructive, disabled, hover, and keyboard focus states with a comparable page. Check button-shaped links alongside buttons so they share the same hierarchy and sizing.
- Run the checks required by `AGENTS.md`. If browser access is unavailable, inspect the page, parent, and shared styles in code and report that visual behavior was not verified.

# Home sections

`src/app/(main)/page.tsx` imports each active home section directly.

## Layout

Use `home-container` for consistent section width and responsive side padding.
Keep scene-specific styling in its CSS module.

## Retained explorations

`MainHeader`, `ThermalTicket`, `HeroStack`, and `BreadCrumbWithChangingContainers` are not mounted on the current home page. They remain available as references rather than alternate shared UI components.

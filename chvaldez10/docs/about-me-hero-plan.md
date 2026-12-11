# Implementation handoff for the first-person About Me hero

**Build the chosen check-in desk concept on the homepage `/`.** The visitor stands behind the desk at a real-looking 3D event venue. The door sign says **8 PM**, but the staff screen still says **7 PM**. This is a sample QA scenario that shows how Christian plans, builds, and tests. Use the chosen [first-person mockup](<C:/Users/chris/.codex/generated_images/01a2626a-cb8f-7042-9255-2fa133240615/exec-e661a1d2-c356-4eae-a91a-c735eb24c999.png>) as the visual reference.

## What must carry forward

Baseline verified at `60f08a3`. On desktop, all three Workbench steps respond to the keyboard, the 3D view controls are enabled, and all four hero actions work. On a phone with WebGL disabled, the step controls still work, all six mobile navbar links are present, and the menu closes after navigation. Recheck this baseline in the implementation checkout.

- **Identity and intent.** Keep “I’m Christian.” and the personality of “I tried AI. Now I have more to test.” Make **QA analyst at Showpass** explicit in the intro. Carry the current Sketch → Build → Test progression into **Plan → Build → Test**.
- **Hero actions.** Reuse **See my projects** with `#projects`, **Say hello** with the existing email link, **GitHub** with the existing profile and accessible label, and **Résumé** with the existing PDF dialog. Verify its open and download actions and keyboard focus restoration on close.
- **Navigation and components.** Keep the real navbar, rice-bowl home link, all six destinations, and mobile menu. Mount the new scene inside [AboutMeJumbotron3D](../src/components/home/showcase/AboutMeJumbotron3D.tsx), below the navbar. Retain [WorkbenchPreview](../src/components/home/showcase/WorkbenchPreview.tsx), its scene and model code, and its assets. Keep the separate Box Office demo, hobby routes, and other homepage sections in place.

## Build the experience

1. **Keep one venue and three viewpoints.** **Plan** starts at the entrance and explains which surfaces need to reflect the new doors time. **Build** looks toward the event setup desk and shows the sample event updated to 8 PM. **Test** puts the visitor behind the check-in desk, where they can compare the door sign and staff display. Let them select the stale display, explain the mismatch, and try again. Use a deterministic Plan state on refresh.
2. **Give visitors direct controls.** Make Plan, Build, and Test real buttons with a clear selected state. Keep drag or swipe to look around, plus visible look and reset buttons and keyboard equivalents. Let the visitor complete the scenario through HTML controls and text as well as through the 3D scene. The signs and result should remain understandable without relying on color or motion. Keep the ordinary page scroll available on phones.
3. **Reuse the existing 3D setup.** Use Three.js and React Three Fiber, the [existing WebGL preview and boundary](../src/components/ui/WebGLPreview.tsx), and the shared button and résumé components. Keep the scene code and styles local to the hero. Use the reference’s eye-level perspective, terracotta accents, and warm cream intro panel. On shorter phones, let the intro, stage, and controls stack so every action is reachable.
4. **Make refresh look intentional.** Render the intro, actions, step controls, and a sharp still of the actual starting camera on the first paint. Reserve the scene’s space so the page stays steady when the canvas loads. Reveal the canvas after its first usable frame. Keep the still and the HTML scenario usable if WebGL is unavailable, the scene fails to load, or the context is lost.
5. **Keep the scene sharp on real screens.** Capture matching desktop and phone stills from the finished scene. Serve responsive, optimized images with enough resolution for high-density displays. Keep in-scene signage sharp and its information available as readable HTML. Use demand rendering and a bounded pixel ratio so the venue stays responsive on phones.

## Acceptance checks

- Compare the current and new `/` at desktop and short-phone widths. Verify the navbar, all four actions, and the Plan → Build → Test story by mouse, keyboard, and touch.
- Test cold refresh, slow loading, repeated step changes, WebGL disabled, and context loss. Check for blank frames, layout shifts, clipped controls, and horizontal overflow. Check signage readability and both system motion settings.
- Smoke-test the separate Box Office print and double-scan flow and the existing hobby links. Review the diff for deleted or renamed components and assets.
- Follow [AGENTS.md](../../AGENTS.md) and the [frontend-writing skill](../../.agents/skills/frontend-writing/SKILL.md). Run `pnpm typecheck` and targeted Oxlint. Use `pnpm dev:web` for browser verification and keep shared Convex data read-only.

# Christian Valdez's personal site

Next.js 16, React 19, TypeScript 7, Tailwind 4, Convex, and Convex Auth. Cloudflare Images hosts logos. This README covers local setup and site features; the architecture guide covers reusable implementation patterns.

**Architecture and reuse:** See [the architecture guide](docs/architecture.md) for a new-project setup recipe, package roles (including `cn` and Zod), data fetching, forms, authentication, and UI/UX conventions.

## Setup

Use Node 24 and the pnpm version in package.json. On Windows or macOS, open Warp or your usual terminal in the app folder:

```sh
cd chvaldez10
corepack enable
pnpm install --frozen-lockfile
```

Skip cd if already in the app folder. Copy .env.example to .env.local using your editor; keep an existing .env.local. Convex setup fills in CONVEX_DEPLOYMENT and NEXT_PUBLIC_CONVEX_URL.

```sh
pnpm run doctor
pnpm dev:web
```

Open http://localhost:3000. For backend work, confirm the target deployment before running `pnpm dev:backend`. Use `pnpm dev` to start Next.js and the Convex watcher together. The Convex watcher pushes changes to the selected deployment.

Open `/dashboard/k-pop` to add a group, search the Canadian iTunes catalog by song title, and choose a preview to publish. You can rename groups or remove songs there. The public collection lives at `/hobbies/k-pop#songs`.

Cloudflare's API token and auth secrets belong in the Convex deployment settings. Never put them in NEXT_PUBLIC_ variables.

For owner account setup, follow [the short Convex guide](docs/convex-migration/README.md).

## Commands

| Command          | Purpose                                                     |
| ---------------- | ----------------------------------------------------------- |
| pnpm run doctor  | Check versions and configuration without displaying secrets |
| pnpm dev         | Start Next and Convex development together                  |
| pnpm dev:web     | Start Next only                                             |
| pnpm dev:backend | Start the Convex development watcher only                   |
| pnpm check       | Typecheck, lint, formatting, and unit/backend tests         |
| pnpm format      | Format the maintained files in .format-files.json           |
| pnpm test        | Run Node validation tests and Convex backend tests          |
| pnpm build       | Build using the selected environment                        |
| pnpm test:e2e    | Build real pages against a test-only local backend          |

Before the first browser test:

```sh
pnpm exec playwright install chromium
pnpm test:e2e
```

Use `pnpm test:e2e --list` to discover tests without building. Put `--list` first when combining it with a filter. Browser tests build against a temporary local backend and run with standard and reduced motion. Use `pnpm test:e2e --grep "anonymous users"` to run a focused check in both settings, or add `--project motion-default` or `--project motion-reduced` to select one. Check the configured owner sign-in provider and any changed Cloudflare upload flow separately.

After running browser tests, rebuild with your real Convex URL before using `pnpm start`.

## Media

The dashboard uploads images directly to Cloudflare using a short-lived upload URL issued after owner authorization. The API token stays on the backend. Convex confirms the upload before saving the logo record.

Résumé links use /api/resume, which serves the PDF from Convex and falls back to /docs/resume.pdf if it is unavailable. Keep public/docs/resume.pdf current. Logo failures show an icon while keeping their text and details usable.

## Three.js scenes

The workbench, Showpass box office, and MMA octagon use Three.js with React Three Fiber 9. The models use geometry and materials defined in code. Next.js renders the page and its HTML controls, and the browser loads each canvas as it approaches the viewport.

| Scene                                 | Where to make changes                                                                                                                                                                                                                                                                                                            |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First-person workbench and box office | [`showcase/`](src/components/home/showcase/) contains `ShowcaseModels.tsx` for geometry, `ShowcaseCanvas.tsx` for cameras and lighting, and `showcase.module.css` for layout and still images. `WorkbenchPreview.tsx` passes the selected prop to the scene. `BoxOfficeExperience.tsx` passes the selected show and print count. |
| MMA octagon                           | [`ArenaCanvas.tsx`](src/components/hobbies/arena/ArenaCanvas.tsx) renders the cage. [`ArenaHero.tsx`](src/components/hobbies/arena/ArenaHero.tsx) layers the scene controls and [`OctagonClock`](src/components/hobbies/mma/OctagonClock.tsx) over the arena.                                                                    |

- **Rendering.** Each canvas uses `frameloop="demand"`. When a prop selection, ticket print, or camera movement changes a target, call `invalidate()` to request a frame. Request additional frames only while an animation is still settling.
- **Input.** Drag the workbench or octagon directly. On phones, swipe sideways to rotate and vertically to scroll the page. With a scene focused, use the arrow keys to rotate and Home to reset the view.
- **Fallbacks.** [`WebGLPreview.tsx`](src/components/ui/WebGLPreview.tsx) checks for WebGL 2 and catches canvas errors. The homepage uses stills in [`public/images/showcase/`](public/images/showcase/). When changing the starting pose or camera, refresh the corresponding stills from the isolated canvas with a transparent background. Capture only the scene geometry and keep the desktop and mobile workbench framing aligned with `showcase.module.css`.
- **Local check.** Run `pnpm dev:web` and open `/` and `/hobbies/mma`. Reload at desktop and phone widths to check the still-to-canvas transition. Try Sketch, Build, and Test with the pointer left over the button, print a sample ticket, and check scene dragging and keyboard controls. Repeat with reduced motion and WebGL disabled. To check the corner timer, start and pause a prepared session as the signed-in owner and compare it with the player.

## AI shadowboxing

The manual builder at `/hobbies/mma` remains public. Workout generation appears only for the signed-in owner. Add `GEMINI_API_KEY` to `.env.local` and restart Next; set the same server-only variable in Vercel if you want generation on the hosted site. Never use a `NEXT_PUBLIC_` key. The model selector lists only configured Gemini models that the key reports as available. Gemini 3.5 Flash-Lite is the default, with Gemini 3.1 Flash-Lite as another free-tier option. The API route validates requests and generated workouts with Zod, and each regeneration makes another API call. Google sets the actual quota for your project; check [AI Studio rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) if you receive a limit message.

Owner-only coaching audio offers Gemini (with the same server-only key) and Kokoro 82M, which generates speech in your browser without an API key. Choose the current edited workout or the last AI-generated workout, select a model and voice, and preview it before preparing audio. Kokoro loads only when used; its quantized model is about 92 MB on first download and needs enough device memory. Model files and generated clips are cached in that browser. The player combines round introductions, shared technique prompts, and silence into one track before Start; it supports pause, resume, restart, and stop. Prepare up to 12 rounds and 45 minutes. A fresh three-round Gemini workout needs up to five voice requests; previewing adds one. Long pauses inside spoken clips are shortened locally, including previously cached clips; use Prepare again to rebuild the track. Start the track before locking a phone; verify Kokoro generation, background playback, and headset controls on your actual device. The model and voice catalogs are in `src/lib/workouts/audio/models.server.ts` and `src/lib/workouts/audio/kokoro.ts`; Gemini provider code is in `src/lib/workouts/audio/providers/`. The [Gemini TTS guide](https://ai.google.dev/gemini-api/docs/speech-generation) describes Gemini models and voices; the [Kokoro model card](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) describes its local model and voices.

The builder starts with one 3-minute skill round. Signed-in owners can name and save a shadowboxing session, then reopen it from the builder or `/dashboard/workouts` to edit and practice. Named plans contain only settings and round text in the existing Convex deployment. New unsaved drafts are kept in this browser; generated audio remains in its browser cache. The dashboard also lets the owner delete old plans.

Dashboard lists load in pages, and saved-session pickers fetch full plans only when opened. Owner-only AI and image requests share server-enforced hourly/daily budgets; the [architecture guide](docs/architecture.md#expensive-requests-and-background-work) lists the limits and multi-user adaptation. Publish the backend functions and indexes before deploying these frontend changes to the existing shared deployment.

For a phone check, prepare two one-minute rounds, tap Start, then lock the screen. Listen through the round change and use headphone pause/resume. Unlock and confirm the round and remaining time match the audio. Repeat in iPhone Safari or Android Chrome on the device you will train with.

See the [Convex setup and preview guide](docs/convex-migration/README.md) for the existing deployment workflow.

## Architecture at a glance

The architecture overview and implementation patterns now live in [docs/architecture.md](docs/architecture.md), including instructions for reproducing the stack in another project.

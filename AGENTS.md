# AGENTS.md — StitchGuide Web App (V1) Rules & Guardrails

## 1. Mission & Autonomy
- You are building **StitchGuide (V1)**, a production-quality, offline-first **Web Application (PWA)** for tailors, fashion designers, and clients.
- Complete every feature end-to-end with **zero placeholder UI, zero mock alerts, and zero TODO stubs**.
- Do NOT rely on external paid APIs, external backend servers, or external animation files (`.riv`, `.lottie`, `.mp4`, `.glb`). Everything must run 100% locally in the browser.

## 2. Locked Tech Stack (V1 Web App)
- **Framework:** Vite + React 19 + TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + clean custom CSS tokens
- **Icons:** `lucide-react`
- **Animations:** Custom programmatic **Inline SVG + Framer Motion** (100% code-generated vector mannequin and animated measuring tape paths)
- **Offline Storage:** `dexie` (IndexedDB wrapper) for persistent client records, measurement sessions, photos, sketches, and audio memos
- **PWA Support:** `vite-plugin-pwa` (offline caching + installable on mobile home screens)
- **Testing & Verification:** TypeScript (`tsc --noEmit`), Production Build (`npm run build`), and Antigravity Browser Agent visual + console error checks on both Mobile (`390x844`) and Desktop (`1440x900`) viewports.

## 3. V2 Mobile App Readiness (Architecture Rule)
- Keep all domain models, measurement definitions, unit converters, ease calculators, and storage adapters inside `src/core/` with **zero DOM or browser-only imports** inside pure logic files. This ensures V2 can reuse `src/core/` directly in Capacitor or React Native.

## 4. Quality & Verification Standards
- Every interactive flow must be verified in the live browser before finishing.
- Zero console errors, zero React key warnings, zero horizontal overflow on mobile screens.
- All animations must run smoothly at 60 FPS and respect `prefers-reduced-motion` while still allowing manual step scrubbing.

# BangKey engineering handoff

## Product and architecture
- BangKey is a Bengali writing workspace delivered as a React 19 + TypeScript + Vite 6 installable PWA. It is not a hardware keyboard configurator; there is no native desktop shell, device connection, firmware or IPC layer.
- Main app/state and transliteration flow: `src/App.tsx`; workspace styling: `src/index.css`; high-frequency surfaces: `src/components/TitleBar.tsx`, `EditorArea.tsx`, `PredictionBar.tsx`, `PunctuationBar.tsx`, and `VirtualKeyboard.tsx`.
- Preferences and the custom dictionary use browser `localStorage`; preserve existing keys. The current text buffer is session-only. PWA install/offline behavior is handled by `vite.config.ts`, `src/hooks/usePWAInstall.ts`, and `OfflineIndicator.tsx`.
- Keyboard data and transliteration live in `src/data/keyboardLayouts.ts`, `src/data/banglaPhonetic.ts`, and `src/utils/predictionEngine.ts`.

## Design and Liquid Glass integration
- Keep the editor and keyboard as readable workspace surfaces. Use glass selectively on controls and transient UI; follow the upstream screen guidance for spacing and contrast.
- Source-copied Liquid Glass files live in `src/components/liquid-glass/`; `third_party/liquid-glass/LICENSE` preserves MIT attribution. The WebGL engine remains byte-for-byte upstream. `glass-dialog.tsx` has one small TypeScript discriminant check (`props.alert === true`) so the pinned UI SDK types narrow its normal and alert dialog branches correctly.
- Installed `@ui-sdk/core` and `@ui-sdk/react` are pinned to `0.1.0-beta.13`, the upstream source version. React 19 and Tailwind 4 are required. CSS remains the fallback when WebGL2 is unavailable; reduced motion is supported.
- Integrated controls: Tabs select typing and emoji categories and sound styles; Menu powers the three-dot workspace menu with keyboard-size radios, a sound checkbox and a window-width submenu; Select chooses theme/window presets and Juktoborno categories; Popover explains helper search; Accordion expands the install instructions; Button Group groups text/card export; Action Button reports copy progress/success/failure; Switch handles the phonetic hint preference; Dialog handles utilities and clear confirmation. `GlassWorkspaceDialog` preserves the themed dialog bodies while the SDK owns focus, Escape and dismissal.
- Catalog choices: Button is used for settings and supporting actions. Search stays a native filter input because BangKey searches one local list; GlassSearch is a layered command/result picker and does not match that interaction. Slide to Confirm is excessive for clearing user-requested text. Card would decorate the main workspace. Slider has no continuous setting. Checkbox has no multi-select workflow (the Menu checkbox is an immediate sound preference). Toast is unnecessary because copy has in-control feedback and offline state is already visible. Date Reel has no date/time workflow. Sweep has no page or profile transition. Keep unimplemented device, firmware, IPC, profile and macro capabilities out of the product.

## Commands
- `bun install` installs dependencies from `bun.lock`.
- `bun run dev` starts Vite on port 3000.
- `bun run lint` runs `tsc --noEmit`.
- `bun run build` builds the PWA.
- `bun run test:e2e` runs Playwright browser checks; `bun run test` is the same workflow suite.
- To use an alternate local port, run `bun run vite --host 127.0.0.1 --port 4173` (the workspace serves at `http://127.0.0.1:4173/`).
- Install the browser once with `bun x playwright install chromium`.

## Test and remaining scope
- Playwright covers Bengali composition, mode selection, virtual keys, dictionary search/add/persistence, theme/window settings, clear confirmation, dialog/menu/popover/select focus and Escape, sound preference toggling, Juktoborno filtering/insertion, copy/PNG export feedback, offline status, responsive widths and the WebGL2/reduced-motion fallback. Headless workflow tests use that CSS fallback to avoid SwiftShader animation delays; a separate smoke test exercises a real WebGL2 popup.
- Device/firmware/IPC UI, key remapping, macros and profiles are unsupported and must not be presented as working features.
- Recheck browser support and PWA install behavior when changing Vite/PWA dependencies. Upstream UI SDK is beta; keep it pinned and validate the CSS fallback on dependency updates.

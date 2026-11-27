# Neko Portfolio (`N:\Project\Neko Portfolio`)

Personal portfolio & AI portfolio assistant built with Next.js App Router, React, JavaScript, and Tailwind CSS v4.

## Stack & Commands

- **Framework:** Next.js `16.4.6` (App Router, Turbopack, Cache Components enabled), pure JavaScript (`jsconfig.json`)
- **Styling:** Tailwind CSS v4 (`src/app/globals.css` using `light-dark()` CSS variables) + `LINE Seed Sans TH`
- **Verify build:** `npm run build`
- **Dev server:** `npm run dev`
- **Environment:** Requires `.env.local` for `/api/chat`

## Architecture

- **Layout & Navigation (`components/AppShell.jsx`, `components/SideBar.jsx`, `components/TopBar.jsx`):**
  - Collapsible desktop sidebar (`Ctrl+B`) + mobile drawer, top bar with breadcrumbs, `MoreMenu`, and `ThemeToggleButton`.
  - Scroll container uses `[scrollbar-gutter:stable]` and `animate-page-enter` (pure opacity fade to prevent scrollbar flicker).
  - `components/CommandPalette.jsx` (`Ctrl+K`) supports keyboard arrow navigation (`ArrowUp`/`ArrowDown`/`Enter`) and syncs icons with `SideBar.jsx`.
- **AI Chat (`src/app/page.jsx`, `src/app/api/chat/route.js`, `src/lib/ai/portfolio-prompt.js`):**
  - Home `/` renders `ChatHero` when empty and `ChatMessageList` + sticky `ChatInputBox` during a conversation.
  - `/?q=...` triggers a prompt once and immediately strips `?q=` via `router.replace("/", { scroll: false })` so page refreshes do not re-trigger API calls.
  - `ChatMessageList` auto-links bare URLs, markdown links, and emails, and conditionally renders project/contact cards via `shouldShowProjectCard` / `shouldShowSocialCard`.
- **Theme System (`components/ThemeToggle.jsx`):**
  - `useColorScheme` uses a shared module-level store with `useSyncExternalStore` + `localStorage` (`color-scheme`) + `<meta name="color-scheme">` so `TopBar`, `SettingsPopover`, `CommandPalette`, and `ProjectScreenshotSlider` stay synchronized.
- **Portfolio Data & Pages (`src/lib/data.js`, `src/app/*`):**
  - Routes: `/`, `/projects`, `/projects/[slug]`, `/experience`, `/gaming`, `/anime`, `/contact`.
  - Project assets live under `public/project/<slug>/`. `ProjectScreenshotSlider.jsx` supports `{ light, dark }` dynamic theme switching and a fullscreen `<dialog>` lightbox.

## Working Conventions

- Keep AI prompt & `src/lib/data.js` strictly factual to Neko's real portfolio data.
- Note any remaining mock sections clearly before editing or expanding them.
- Always run `npm run build` after changes to verify static generation and bundling.

# Twofold

**Two words. Infinite possibilities.**

[![MIT License](https://img.shields.io/badge/license-MIT-4F46E5.svg)](LICENSE)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-EA580C.svg)](https://patatatat.github.io/Twofold/)
[![Open Source](https://img.shields.io/badge/100%25-client--side-059669.svg)](#privacy--security)

Twofold is a free, open-source creative idea-generation platform that combines two unexpected words and helps you turn them into meaningful concepts for apps, websites, video games, AI tools, businesses, and personal experiments.

**Live Demo:** https://patatatat.github.io/Twofold/

---

## Example Combinations

- **Moon + Database** → A space-themed database management tool.
- **Forest + Memory** → A game where players explore forests to recover lost memories.
- **Clock + Garden** → A time-management application represented as a growing garden.
- **Mirror + Machine** → A local tool that analyzes and reflects your working habits.

---

## Features

- **Two-Word Generator**
  - Instant generation with a single button or the `Space` key.
  - Lock either word to keep it while re-rolling the other.
  - Swap word order (`Word 01` ↔ `Word 02`).
  - Anti-repeat deduplication tracks recent pairs symmetrically so combinations don't keep repeating.
  - Large, locally bundled vocabulary spanning nouns, verbs, adjectives, concrete objects, nature, tech, science, and abstract concepts.
- **10 Creative Categories**
  - Everything, Technology, Gaming, AI & Machine Learning, Nature, Science, Business, Everyday Objects, Abstract Concepts, and Fantasy & Fiction.
- **Idea Studio**
  - Develop generated pairs with an editable title, description, brainstorming area, quick structure chips, difficulty selector (`Easy` / `Medium` / `Hard`), and project type selector.
  - Shuffle deterministic spark prompts for fresh creative angles — zero paid APIs or external AI required.
- **Challenge Mode**
  - Random creative constraints paired with two words and a difficulty toggle.
  - Optional countdown timer (`1m`, `3m`, `5m`, `10m` presets, Start/Pause/Reset).
  - Save completed sprints directly to your library with challenge badges and elapsed time.
- **Favorites, History & Export**
  - Save favorite word combinations, browse and filter your generation history, edit or delete saved concepts.
  - Copy combinations or full drafts with one click.
  - Export your saved ideas and favorites as **JSON** or **TXT**.
- **Design & Accessibility**
  - Light and dark themes with persisted preference.
  - Locally bundled variable typography (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`).
  - Responsive desktop and mobile layouts, keyboard shortcuts, and `prefers-reduced-motion` support.

---

## Screenshots

### Desktop Generator (Light Mode)
![Twofold desktop two-word generator in light mode](docs/screenshots/desktop-generator.png)

### Saved Library & Completed Challenges (Dark Mode)
![Twofold saved ideas library in dark mode](docs/screenshots/desktop-dark-library.png)

### Mobile Responsive View
<p align="center">
  <img src="docs/screenshots/mobile-generator.png" alt="Twofold mobile generator view" width="320" />
</p>

---

## Tech Stack

100% free and open-source technologies:

- [React](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Vitest](https://vitest.dev/) & [jsdom](https://github.com/jsdom/jsdom)
- [Lucide Icons](https://lucide.dev/)
- [Fontsource](https://fontsource.org/) self-hosted open-source fonts (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`)
- Browser `localStorage` for client-side persistence
- GitHub Actions + GitHub Pages for automated testing, building, and deployment

No backend, no accounts, no paid APIs, no subscriptions, and no tracking.

---

## Local Development

### Prerequisites

- Node.js 20+ (tested on Node 22)
- npm

### Setup

```bash
git clone https://github.com/Patatatat/Twofold.git
cd Twofold
npm install
npm run dev
```

### Useful Scripts

```bash
npm run dev        # Start local development server
npm run typecheck  # Run TypeScript type checking
npm test           # Run Vitest unit tests
npm run build      # Typecheck and build production bundle into dist/
npm run preview    # Preview the built production bundle locally
```

---

## Deployment (GitHub Pages)

Twofold is configured with `base: '/Twofold/'` in `vite.config.ts` and ships with a GitHub Actions workflow (`.github/workflows/deploy.yml`).

To deploy your own fork:

1. Push the repository to GitHub with `main` as the default branch.
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. If your repository name differs from `Twofold`, update `base` in `vite.config.ts` to match `/<your-repo-name>/`.
4. Push to `main` (or trigger the workflow manually from the **Actions** tab).

---

## Project Structure

```text
Twofold/
├── .github/workflows/
│   └── deploy.yml              # Automated test, build & Pages deploy workflow
├── docs/screenshots/           # Verified live app screenshots
├── public/
│   └── favicon.svg             # Custom geometric Twofold emblem
├── src/
│   ├── components/
│   │   ├── ChallengeMode.tsx   # Creative sprint with optional timer
│   │   ├── Footer.tsx          # Footer & privacy links
│   │   ├── GeneratorSection.tsx# Hero, category selector & two-word stage
│   │   ├── IdeaWorkshop.tsx    # Idea development studio
│   │   ├── LibrarySection.tsx  # Saved ideas, favorites, history & exports
│   │   ├── Navbar.tsx          # Sticky nav, theme toggle & GitHub link
│   │   ├── Toast.tsx           # Non-blocking status notifications
│   │   └── TwofoldLogo.tsx     # Brand mark & wordmark
│   ├── data/
│   │   └── words.ts            # Curated word database, categories & prompts
│   ├── styles/
│   │   ├── tokens.css          # Design tokens & light/dark themes
│   │   └── global.css          # Layout, components & responsive styles
│   ├── types/
│   │   └── twofold.ts          # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── __tests__/          # Vitest unit tests
│   │   ├── export.ts           # JSON/TXT export, formatting & clipboard
│   │   ├── generator.ts        # Pair & challenge generation with dedup
│   │   └── storage.ts          # Safe localStorage persistence
│   ├── App.tsx                 # Main application state & wiring
│   └── main.tsx                # Entry point & bundled font imports
├── index.html
├── LICENSE
├── package.json
└── vite.config.ts
```

---

## Privacy & Security

- **100% Client-Side**: All word generation, idea editing, and challenge timers run inside your browser.
- **No Data Collection**: Zero analytics, cookies, telemetry, or external network requests at runtime.
- **Your Data Stays Yours**: Ideas, favorites, history, and theme preferences are stored solely in your browser's `localStorage` and can be exported or cleared anytime.

---

## Contributing

Contributions are welcome! Feel free to open an issue or pull request to suggest new word categories, creative prompts, accessibility improvements, or UI refinements.

---

## License

Released under the [MIT License](LICENSE).

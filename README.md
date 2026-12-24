# Moonlit Lotus Myanmar Typing — လရောင်ကြာပန်း

A calm, soft-fantasy Windows desktop app for practicing **Myanmar (Unicode)** touch typing from basic home-row vowels to stacked Pali conjuncts, Kinzi, proverbs, reports, and custom paragraphs.

## Features

- **5 Themed Realms / 47 Progressive Levels** (`Basic → Fundamentals → Medials & Stacking → Words & Phrases → Advanced Mastery`) with star-based unlocks and a **Free Explore** toggle
- **Dual Myanmar Keyboard Layouts**:
  - **Pyidaungsu / Myanmar3 (Logical Unicode)** — primary layout covering all 34 consonants, `ဿ`, independent vowels, signs, medials, dependent vowels, tones, Asat (`်` on `F`), Virama (`္` on `Shift+F`), Kinzi (`င + ် + ္`), digits (`၀–၉`), and punctuation (`၊ ။`)
  - **Windows Myanmar (Visual Order)** — buffers leading visual signs (`ေ`, `ြ`) typed before consonants and reorders them cleanly to logical Unicode
- **Built-in Virtual Mapper** (zero Windows IME setup required, plus `Ctrl+Space` English passthrough for mixed text) and optional **Windows OS IME Mode**
- **Shaping-Safe Free-Flow Typing Canvas**: cursor always advances on mistypes, keeps Myanmar syllable clusters intact for HarfBuzz shaping, highlights mistakes in soft rose, supports `Backspace`, and displays an **Active Syllable Code-Point Breakdown Strip** underneath
- **Custom Paragraph Studio**: paste/type custom text, save a personal library, import `.txt`/`.md` files (button or drag & drop), choose Full / Timed (`1m`, `3m`, `5m`) / Syllable (`20`, `50`, `100`) goals, and **live Zawgyi detection with one-click Unicode conversion**
- **Moonlit Lotus & Cloud Garden Theme**: Light (*Morning Cloud*) & Dark (*Moonlit Night*) + Follow System, lightweight drifting lotus petals / fireflies canvas, frosted-glass cards, smooth Framer Motion transitions
- **Procedural Web Audio Engine**: soft pentatonic kalimba/harp key chimes, gentle mistake tap, shimmering completion chord, and optional ambient drone (off by default)
- **Bilingual UI**: instant toggle between **English** and **Myanmar (မြန်မာ)**
- **Multi-Profile Offline Storage**: atomic, corruption-resilient JSON persistence in `%APPDATA%` with backup export/import

## Development & Build Commands

```powershell
npm install          # Install dependencies
npm run dev          # Launch Electron app in dev mode with HMR
npm run typecheck    # Strict TypeScript checks
npm run test         # Run Vitest unit & curriculum reachability tests
npm run build        # Build production main/preload/renderer bundles
npm run dist:win     # Package Windows NSIS installer + Portable .exe into release/
```

## About & Contact

- **Developer:** Developed by Htet Myet Htun
- **Email:** [isukaharuki@gmail.com](mailto:isukaharuki@gmail.com)
- **Telegram:** [t.me/htetmyethtun](https://t.me/htetmyethtun)
- **GitHub:** [github.com/isukaharuki/Unicode-Myanmar-Typing](https://github.com/isukaharuki/Unicode-Myanmar-Typing)

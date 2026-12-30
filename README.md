# Vaibhav Yadav — Interactive Developer Universe 🖥️

### 🌐 Live website: **[vaibhav-universe.vercel.app](https://vaibhav-universe.vercel.app)**

[![Live Site](https://img.shields.io/badge/Live-vaibhav--universe.vercel.app-000000?style=for-the-badge&logo=vercel)](https://vaibhav-universe.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![Three.js](https://img.shields.io/badge/Three.js-3D-black?style=for-the-badge&logo=three.js)](https://threejs.org)

> *Building things at the intersection of intelligence and engineering.*

Not a conventional portfolio — a full-screen, interactive retro-computer room. You land at my desk: a vintage Macintosh on a green cutting mat, a CRT TV bouncing a DVD logo, game cartridges, posters, a robot toy, a pixel ghost. Hover anything and it glows with a tooltip. Click the Macintosh and the camera **zooms into the screen**, opening **Vaibhav OS 2.0** — a modern desktop with a magnifying dock, Spotlight search, widgets, draggable windows, a working terminal, and a playable arcade.

---

## ✨ Features

- 🖥️ **Full-screen 3D retro room** (Three.js + React Three Fiber) — mouse-parallax camera, drag orbit, scroll dolly, warm evening lighting, dust particles, coffee steam
- 🔍 **Zoom into the Macintosh** — cinematic camera flight into the CRT, seamless crossfade into the desktop
- 🍎 **Vaibhav OS 2.0** — glassmorphism menu bar (File / Edit / View / Special / Help), animated aurora wallpapers, glossy iOS-emoji app icons, macOS-style magnifying dock, widgets, Spotlight (⌘/Ctrl+K), traffic-light windows, drag-select, right-click menu, trash
- 👆 **~20 clickable desk objects** — floppies, books, headphones, robot, neural-network sculpture, envelope… each opens its app
- 🕹️ **Cartridge magic** — click a game cartridge and it lifts, flies in an arc, and inserts into the console; the TV goes static, shows the game title, then launches that exact game
- 🎮 **5 playable retro games** — Snake 🐍, Tetris 🧱, Space Defender 🚀, Tank Battle 🎖️, Maze Chase 👻 (keyboard + touch controls, scores, pause, game over)
- 💻 **Functional terminal** — `help`, `whoami`, `projects`, `research`, `skills`, `achievements`, `github`, `clear`, `date`… with history and Tab autocomplete (and one secret command 👀)
- 🔊 **Clicking sounds everywhere** — WebAudio-generated UI clicks, window whooshes, terminal typing, cartridge clunks, TV static, boot chime; mute via the headphones object 🎧
- 🚀 **Projects explorer** — PRALAY, SentinelX, ChurnIQ, WhisperVerse, SHORLESS and more, with live demo links
- 🔬 **Research Lab** — neuromorphic computing, LLM systems, multi-agent orchestration
- 🏆 **Achievement cabinet** — floppy-disk label cards (SIH Finalist ×2, 600+ LeetCode, GirlScript Summer of Code)
- 📚 **Library & 🎵 Music corner** — interactive bookshelf and a cassette player
- 🥚 **Easter eggs** — Konami code, hidden floppy, secret terminal command, explorer achievement
- 📱 **Mobile-ready** — touch orbit, tap-to-zoom, lighter 3D scene, WebGL/reduced-motion fallback

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15, React 19, TypeScript |
| 3D | Three.js, React Three Fiber (lazy-loaded chunk) |
| Sound | WebAudio API (zero audio files) |
| Styling | Custom CSS, glassmorphism, spring easings |
| Deployment | Vercel |

## 🚀 Run Locally

```bash
git clone https://github.com/vaibhavy06/portfolio-computer-style.git
cd portfolio-computer-style
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Production build: `npm run build && npm start`.

## 📁 Project Structure

```
app/
  layout.tsx        # metadata, fonts
  page.tsx          # hero room, Vaibhav OS 2.0, sections
  globals.css       # all styling
components/
  desk3d.tsx        # the 3D room (Mac, TV, console, cartridges…)
  terminal.tsx      # functional terminal
  games.tsx         # 5 arcade games
lib/
  data.ts           # ← edit your content here (projects, books, skills…)
  sound.ts          # WebAudio sound design
```

## 🎨 Customise It

All content — projects, skills, achievements, books, research — lives in **`lib/data.ts`**. Edit that one file and the whole universe updates. Wallpapers, dock apps and widgets are in `app/page.tsx`; desk objects and tooltips in `components/desk3d.tsx`.

## 👨‍💻 About Me

I'm **Vaibhav Yadav**, a B.Tech CSE student at Maharana Pratap Engineering College (MPEC), MPGI, fascinated by intelligent systems, software engineering, and brain-inspired computing. I build software, experiment with AI systems, contribute to open source, and occasionally disappear into a good book.

- GitHub: [@vaibhavy06](https://github.com/vaibhavy06)
- LinkedIn: [vaibhav-yadav-59a716355](https://www.linkedin.com/in/vaibhav-yadav-59a716355/)
- LeetCode: [vaibhavyadav_2006](https://leetcode.com/u/vaibhavyadav_2006/)
- 🌐 Live site: **[vaibhav-universe.vercel.app](https://vaibhav-universe.vercel.app)**

*Achievements and stats shown are as stated by me; research topics are labelled by stage (interest / exploring / ongoing) — no fabricated publications or metrics.*

## 📄 License

Personal portfolio project. Feel free to explore the code and get inspired — please ask before reusing the design/content as your own portfolio.

---

⭐ If you enjoyed exploring my desk, consider starring the repo!

## 🌐 Live Demo

Visit the deployed portfolio at [vaibhav-universe.vercel.app](https://vaibhav-universe.vercel.app).

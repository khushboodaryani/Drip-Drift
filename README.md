<div align="center">

<img src="docs/assets/emblem.svg" alt="Drip & Drift emblem" width="68" height="68" />

<br /><br />

<img src="docs/assets/title-banner.svg" alt="Drip & Drift — Own Your Style. Live Your Story." width="100%" />

<br />

<img src="docs/assets/hero-banner.jpg" alt="Drip & Drift cinematic midnight showcase featuring a metallic crimson sports coupe overlooking a glowing skyline" width="100%" />

<br /><br />

### *Own Your Style. Live Your Story.*

**An offline midnight arcade experience blending 3D fashion curation, street racing, and rooftop combat — built for desktop.**

<br />

![Status](https://img.shields.io/badge/Status-Playable%20MVP%20·%20v0.1.0-dabd86?style=for-the-badge&labelColor=14111f)
![Platform](https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20(Config)-f2a7c8?style=for-the-badge&labelColor=14111f)
![Offline](https://img.shields.io/badge/Mode-100%25%20Offline-b39cd9?style=for-the-badge&labelColor=14111f)
![Tech](https://img.shields.io/badge/Engine-Three.js%20%2B%20Phaser%203-f5efe4?style=for-the-badge&labelColor=14111f)

<p>
  <a href="#about-the-game">About</a> &nbsp;&middot;&nbsp;
  <a href="#gameplay-showcase">Showcase</a> &nbsp;&middot;&nbsp;
  <a href="#game-features">Features</a> &nbsp;&middot;&nbsp;
  <a href="#game-world-and-characters">World &amp; Cast</a> &nbsp;&middot;&nbsp;
  <a href="#technology-stack">Tech Stack</a> &nbsp;&middot;&nbsp;
  <a href="#game-architecture">Architecture</a> &nbsp;&middot;&nbsp;
  <a href="#installation-and-development">Install</a> &nbsp;&middot;&nbsp;
  <a href="#roadmap">Roadmap</a>
</p>

</div>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

## About the Game

Set above a rain-washed midnight metropolis, **Drip & Drift** is a compact, luxury-styled indie arcade game where *Style, Speed, and Strength* share one roof and one economy.

Step into the **After Hours** lounge, curate a signature look inside the private 3D atelier, tune the paintwork of your coupe in an interactive showroom, and take your presence straight to the streets and skyline. Run a high-speed **55-second Night Run** through glowing city traffic, read your rival's windup in a **40-second Rooftop Duel**, or chain all three disciplines together in the **Midnight Crown** — *Runway → Night Run → Rooftop Rival* — for the championship bonus.

- **No servers, no microtransactions, no clutter** — every coin, car, and cosmetic is earned in-game and saved locally on your machine.
- **Equal protagonists, shared wardrobe** — choose between **Kai** and **Nova**, with identical competitive potential and full access to every outfit, car, and mode.
- **Editorial aesthetic** — deep ink midnight, blush pink and lavender rim light, champagne gold accents, and warm ivory typography inspired by after-hours fashion campaigns.

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

## Gameplay Showcase

<div align="center">
  <img src="docs/assets/gameplay-preview.gif" alt="Animated walkthrough of Drip & Drift showing the lounge, Kai and Nova in the wardrobe, the 3D garage, Night Run racing, and Rooftop Rival combat" width="90%" />
  <br />
  <sub><em>A live loop through actual in-game captures: The Lounge, Private Atelier, Garage Showroom, Night Run, and Rooftop Rival.</em></sub>
</div>

<br />

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/assets/lounge.jpg" alt="The Lounge main menu featuring Kai, Nova, and the Crimson GT" width="100%" />
      <br />
      <sub><strong>The Lounge</strong> — The After Hours hub uniting both protagonists, your selected coupe, wallet, level, and instant access to every mode.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/assets/night-run.jpg" alt="Night Run 3D street racing gameplay" width="100%" />
      <br />
      <sub><strong>Night Run (Racing)</strong> — 55-second neon boulevard sprint with lateral steering, traffic dodging, near-miss multipliers, gold tokens, and rechargeable nitro.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/assets/rooftop-rival.jpg" alt="Rooftop Rival 3D skyline combat duel" width="100%" />
      <br />
      <sub><strong>Rooftop Rival (Combat)</strong> — 40-second skyline duel with telegraphed enemy windups, punches, kicks, blocking, dodging, and a charged special meter.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/assets/garage.jpg" alt="The Garage interactive 3D vehicle showroom" width="100%" />
      <br />
      <sub><strong>The Garage (Showroom)</strong> — Interactive orbit-camera vehicle showcase with live paint finishes, spec bars, and permanent unlocks.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/assets/wardrobe-kai.jpg" alt="The Private Atelier wardrobe previewing Kai" width="100%" />
      <br />
      <sub><strong>The Private Atelier — Kai</strong> — Try on outfits before unlocking, inspect full looks, rotate in 3D, and customize styling without spending coins on previews.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/assets/wardrobe-nova.jpg" alt="The Private Atelier wardrobe previewing Nova" width="100%" />
      <br />
      <sub><strong>The Private Atelier — Nova</strong> — Shared wardrobe, interchangeable hair, accessories, skin tones, sneakers, and outerwear options.</sub>
    </td>
  </tr>
</table>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

## Game Features

### Implemented Today

| Domain | Details |
| :--- | :--- |
| **Night Run (Racing)** | 55-second perspective-street sprint using a Phaser simulation driven over a Three.js 3D boulevard with PBR asphalt, urban apartment facades, and neon lighting. Analog lateral steering, throttle, brake, nitro boost, token pickups, near-miss multipliers (up to 5x), and collision penalties (5+ hits loses race classification while still awarding participation coins). |
| **Rooftop Rival (Combat)** | Up to 40-second duel against a telegraphed AI rival above a glowing city skyline. Includes movement, punch, kick, block, dodge roll with cooldown, hitstop freeze frames, screen shake, combo scoring, and a regenerating special meter. Higher remaining health wins on timeout (a tie counts as a loss). |
| **Runway (Fashion)** | Deterministic, transparent judges' scorecard out of 100 across 5 rotating briefs. Match outfit tags, coordinate sneakers with outfit index (`mod 3`), toggle jacket rules (off for Red Carpet), and layer facial styling and accessories. Scoring 70+ wins the runway. |
| **Midnight Crown** | Three-stage flagship event chaining **Runway → Night Run → Rooftop Rival**. Choose Velvet or Blaze. Score at least 70, keep at least one of three lives through the race, then win the duel. Retry a failed stage in the same run. The Crown grants **250 extra coins**, **100 extra reputation XP**, a champion title and gold paint. Completed Crowns persist in your save. |
| **Private Atelier & Garage** | Interactive Three.js orbit/zoom character and car showcases with close-up face view, try-before-you-buy previews, permanent unlocks, and five paint finishes. |
| **Progression & Economy** | Start with **400 coins**. Earn 50–200 coins per standalone round, **+150** once per local calendar day, **+120 XP** on win (**+70 XP** on completion), and level up every **300 XP**. Six trackable achievements in *Your Legacy*. |
| **Audio & Display Settings** | Synthesized Web Audio sound effects (UI clicks, coins, engine start, nitro, impacts, results), adjustable SFX volume, High/Low graphics quality toggle, fullscreen toggle, auto-pause on blur/visibility change, and `Esc` pause menu. |
| **Offline Persistence & Security** | Versioned JSON saves validated against a strict schema in Electron Store (with a `localStorage` adapter for web dev). Sandboxed Electron renderer, context isolation, disabled Node integration, denied permissions/popups, and sender-frame IPC validation. |

### Pending / Not Yet Implemented

> To keep this showcase transparent, the following items are **not** included in the current MVP build:

- **Original music soundtrack** — the music volume slider is intentionally disabled until licensed/original audio is integrated.
- **Distinct vehicle body geometry** — *Crimson GT*, *Phantom X*, and *Aurora RS* currently share one adapted concept-car GLB base with unique specs and material/paint finishes.
- **Bespoke wardrobe meshes** — outfit, hairstyle, and styling selections currently apply material variants and limited mesh toggles on the adapted base rigs rather than separate sculpted garments; the *Champagne chain* 3D mesh is pending.
- **Authored animation clips** — characters use procedural runtime posing/sway rather than full motion-captured walk, combat, or victory cycles.
- **Signed/notarized installers & native Windows QA** — packaging configs exist for both platforms, but code signing, notarization, and Windows hardware testing remain pending.
- **Sustained FPS benchmarks, controller support & mobile builds** — not yet executed or implemented.

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

## Game World and Characters

### Protagonists

<table>
  <tr>
    <td width="34%" align="center" valign="middle">
      <img src="docs/assets/character-closeup.jpg" alt="Close-up face detail view in the 3D wardrobe" width="100%" />
      <br />
      <sub><em>Face Detail camera in the Private Atelier</em></sub>
    </td>
    <td width="66%" valign="top">
      <strong>Kai</strong> — <em>Effortless Edge</em><br />
      Rigged 3D character adapted from the Blender Studio <strong>Snow</strong> rig (CC-BY-4.0), featuring dynamic lighting, interactive rotation, and close-up face inspection.
      <br /><br />
      <strong>Nova</strong> — <em>Fearless Energy</em><br />
      Rigged 3D character adapted from the Blender Studio <strong>Rain</strong> rig (CC-BY-4.0), sharing the complete wardrobe, vehicle collection, and gameplay balance with Kai.
      <br /><br />
      <strong>Shared Styling Options</strong><br />
      &bull; <strong>4 Hairstyles:</strong> Sculpted, Swept back, Soft waves, High rise (0–240 &#9672;)<br />
      &bull; <strong>4 Skin Tones:</strong> Curated warm-to-deep palette<br />
      &bull; <strong>3 Facial Styling Modes:</strong> Natural, Defined, Statement<br />
      &bull; <strong>3 Sneaker Palettes:</strong> Ivory, Crimson, Obsidian<br />
      &bull; <strong>Outerwear:</strong> Jacket On / Off toggle<br />
      &bull; <strong>3 Unlockable Accessories:</strong> Atelier frames (130 &#9672;), Champagne chain (160 &#9672;), Midnight timepiece (190 &#9672;) — <em>frames &amp; watch use local Poly Haven GLB assets; chain mesh pending</em>
    </td>
  </tr>
</table>

### Wardrobe Collections

| Collection | Palette | Theme Tags | Unlock |
| :--- | :--- | :--- | :---: |
| **After Hours** | Ink `#272939` / Champagne `#dabd86` | `Luxury Night` &middot; `Midnight Rebel` | Starter (0 &#9672;) |
| **Crimson Atelier** | Crimson `#942d43` / Ivory `#f3d8b6` | `Red Carpet` &middot; `Luxury Night` | 160 &#9672; |
| **Track Society** | Ivory `#e3e1d7` / Racing Red `#d04748` | `Racing Icon` &middot; `Street Style` | 180 &#9672; |
| **Violet District** | Lavender `#68518b` / Mist `#c6e2db` | `Street Style` &middot; `Midnight Rebel` | 220 &#9672; |

### Runway Themes & Scorecard

Five briefs are available: **Luxury Night**, **Street Style**, **Red Carpet**, **Racing Icon**, and **Midnight Rebel**. Every round is evaluated deterministically out of **100 points** (**70+ wins**):

- **Theme Compatibility** — up to `40` pts (outfit matches tonight's brief tag)
- **Color Coordination** — up to `25` pts (sneaker index aligned with outfit index `mod 3`)
- **Clothing Combination** — up to `20` pts (jacket **on** normally; **off** for *Red Carpet*)
- **Accessories & Styling** — up to `15` pts (`+10` for any equipped accessory, `+5` for Defined/Statement styling)

### Vehicle Showroom

<table>
  <tr>
    <td width="40%" align="center" valign="middle">
      <img src="docs/assets/garage-orbit.jpg" alt="Crimson GT viewed from an orbited angle in the 3D garage" width="100%" />
      <br />
      <sub><em>Interactive orbit-camera angle inside the showroom</em></sub>
    </td>
    <td width="60%" valign="top">
      <table>
        <thead>
          <tr>
            <th>Vehicle</th>
            <th align="center">Speed</th>
            <th align="center">Accel</th>
            <th align="center">Handling</th>
            <th align="center">Price</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Crimson GT</strong><br /><sub><em>A beautiful kind of danger.</em></sub></td>
            <td align="center">88</td>
            <td align="center">96</td>
            <td align="center">82</td>
            <td align="center">Starter</td>
          </tr>
          <tr>
            <td><strong>Phantom X</strong><br /><sub><em>Own the silence.</em></sub></td>
            <td align="center">91</td>
            <td align="center">86</td>
            <td align="center">96</td>
            <td align="center">650 &#9672;</td>
          </tr>
          <tr>
            <td><strong>Aurora RS</strong><br /><sub><em>Tomorrow, after dark.</em></sub></td>
            <td align="center">99</td>
            <td align="center">88</td>
            <td align="center">85</td>
            <td align="center">1,000 &#9672;</td>
          </tr>
        </tbody>
      </table>
      <sub>All three selections can be finished in <strong>5 paint colors</strong> (Crimson, Midnight Blue, Warm Ivory, Violet, Deep Teal) and currently share the adapted Khronos Concept Car GLB base.</sub>
    </td>
  </tr>
</table>

### Achievements (*Your Legacy*)

| Badge | Requirement |
| :--- | :--- |
| **First Light** | Complete your first round |
| **Night Regular** | Complete 10 rounds |
| **Rooftop Royalty** | Reach 1,700+ points in a rooftop duel |
| **Style Icon** | Earn 90+ fashion points on the runway |
| **Fast Company** | Earn 3,000+ racing points in Night Run |
| **The Collector** | Own all three vehicles |

### Controls

| Mode | Action | Keys |
| :--- | :--- | :--- |
| **Night Run** | Steer / Accelerate / Brake / Nitro | `A`/`D` or `←`/`→` &middot; `W`/`↑` &middot; `S`/`↓` &middot; `Space` |
| **Rooftop Rival** | Move / Punch / Kick / Block / Dodge / Special | `A`/`D` or `←`/`→` &middot; `J` &middot; `K` &middot; `L` &middot; `Shift` &middot; `Space` |
| **Global** | Pause / Resume round | `Esc` (auto-pauses on window blur) |

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

## Technology Stack

Every dependency below is verified directly against [`package.json`](package.json) and the project source tree.

<div align="center">

![Electron](https://img.shields.io/badge/Electron-44.4-47848F?style=flat-square&logo=electron&logoColor=white&labelColor=14111f)
![React](https://img.shields.io/badge/React-19.0-61DAFB?style=flat-square&logo=react&logoColor=black&labelColor=14111f)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white&labelColor=14111f)
![Phaser](https://img.shields.io/badge/Phaser-3.90-b39cd9?style=flat-square&labelColor=14111f)
![Three.js](https://img.shields.io/badge/Three.js-0.188-f5efe4?style=flat-square&logo=threedotjs&logoColor=white&labelColor=14111f)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.0-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white&labelColor=14111f)
![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=flat-square&logo=vite&logoColor=white&labelColor=14111f)
![Vitest](https://img.shields.io/badge/Vitest-4.1-dabd86?style=flat-square&logo=vitest&logoColor=black&labelColor=14111f)

</div>

| Layer | Technology | Role in Drip & Drift |
| :--- | :--- | :--- |
| **Desktop Shell** | `electron` (`^44.4.1`) | Standalone window, security boundaries, fullscreen & IPC handlers |
| **UI Framework** | `react` / `react-dom` (`^19.0.0`), `tailwindcss` (`^4.0.0`) | Lounge, wardrobe, garage, runway, achievements, settings & overlays |
| **Language** | `typescript` (`^5.7.0`) | Strict end-to-end typing across main, preload, shared rules & renderer |
| **Game Simulation & HUD** | `phaser` (`^3.90.0`) | Lazy-loaded `RaceScene` and `FightScene` loops, collisions, scoring & HUD |
| **3D Presentation** | `three` (`^0.188.0`) | Interactive `Studio` viewer plus PBR `Road` and `Arena` renderers |
| **Build Tooling** | `electron-vite` (`^3.1.0`), `vite` (`^6.2.0`) | Fast dev HMR, CommonJS preload bundling & standalone web dev config |
| **Local Persistence** | `electron-store` (`^10.0.1`) | Versioned offline JSON storage inside OS user-data directory |
| **Packaging** | `electron-builder` (`^26.0.0`) | macOS (`dmg`, `zip`) and Windows (`nsis`) build targets |
| **Audio** | Web Audio API (`src/renderer/src/audio.ts`) | Procedural non-musical sound effects (no external audio files) |
| **Testing** | `vitest` (`^4.1.12`), `@playwright/test` (`^1.66.1`) | Unit tests for rules/controls and real Electron desktop smoke tests |

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

## Game Architecture

```mermaid
flowchart TD
    subgraph Desktop["Electron Desktop Shell"]
        Main["Main Process<br/>src/main/index.ts"]
        Preload["Sandboxed Preload Bridge<br/>src/preload/index.ts → index.cjs"]
        Store[("Electron Store<br/>Versioned JSON Save")]
        Main <--> Store
        Main <-->|"Validated IPC<br/>(senderFrame check)"| Preload
    end

    subgraph Shared["Pure Shared Domain"]
        Model["src/shared/model.ts<br/>Save schema · Economy · Fashion scoring"]
    end

    subgraph Renderer["React Renderer (src/renderer/src/)"]
        App["App.tsx<br/>Lounge · Wardrobe · Garage · Runway · Legacy · Settings"]
        Audio["audio.ts<br/>Web Audio SFX"]
        Storage["storage.ts<br/>Storage Adapter"]
        App --> Audio
        App --> Storage
    end

    subgraph Engine["Dual Real-Time Presentation & Gameplay"]
        Studio["Three.js Studio.tsx<br/>3D Atelier · Garage · Lounge"]
        Canvas["GameCanvas.tsx<br/>Pause · Focus · Lifecycle"]
        Phaser["Phaser 3 (Lazy Loaded)<br/>game/scenes.ts · Race & Fight Logic + HUD"]
        ThreePlay["Three.js Scenes<br/>Road.ts · Arena.ts · PBR GLB Assets"]
        Canvas --> Phaser
        Canvas --> ThreePlay
        Phaser -->|"State snapshots"| ThreePlay
    end

    Local["Browser localStorage<br/>(dev:web fallback)"]

    Preload <-->|"window.desktop"| Storage
    Storage -.->|"Non-Electron mode"| Local
    App --> Studio
    App --> Canvas
    Main --> Model
    App --> Model
    Phaser --> Model

    classDef dark fill:#14111f,stroke:#dabd86,color:#f5efe4,stroke-width:1.2px;
    classDef accent fill:#1f192b,stroke:#f2a7c8,color:#f5efe4,stroke-width:1.2px;
    classDef engine fill:#181629,stroke:#b39cd9,color:#f5efe4,stroke-width:1.2px;
    class Main,Preload,Store dark;
    class App,Audio,Storage,Model accent;
    class Studio,Canvas,Phaser,ThreePlay engine;
```

**Security posture:** Electron runs with `contextIsolation: true`, `sandbox: true`, and `nodeIntegration: false`. New windows and external navigations are denied, runtime permission requests are rejected, IPC handlers validate both the sender `webContents` / `mainFrame` and the full save schema before writing, and all 3D models, textures, and HDR environments load locally with zero network dependencies.

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

## Installation and Development

### Prerequisites

- **Node.js `22.15+`** and **npm**
- Internet access once to install dependencies; gameplay itself is 100% offline.

### Quick Start

```sh
git clone https://github.com/khushboodaryani/Drip-Drift.git
cd Drip-Drift
npm install
npm run dev
```

> **Troubleshooting tips:**
> - If `npm 10` throws an `edgesOut` error resolving optional test-runner peers, run `npm install --legacy-peer-deps`.
> - If your IDE terminal exports `ELECTRON_RUN_AS_NODE=1` (causing `BrowserWindow` import errors), launch with `env -u ELECTRON_RUN_AS_NODE npm run dev`.

### Available Scripts

All commands map directly to [`package.json`](package.json):

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Electron + Vite HMR desktop development build |
| `npm run dev:web` | Run renderer-only browser mode at `127.0.0.1` using `localStorage` |
| `npm run typecheck` | Run TypeScript check (`tsc --noEmit`) |
| `npm test` | Run Vitest unit tests (`tests/model.test.ts`, `tests/controls.test.ts`) |
| `npm run test:desktop` | Run Electron end-to-end smoke suite (`tests/desktop-smoke.mjs`) |
| `npm run build` | Typecheck and build production bundles into `out/` |
| `npm run package:mac` | Build and package macOS `dmg` and `zip` targets into `release/` |
| `npm run package:win` | Build and package Windows `nsis` installer into `release/` |

To run the Three.js graphics verification suite after `npm run build`:

```sh
node tests/graphics-smoke.mjs
```

Optional flags: `DRIP_TEST_CHARACTERS=1` (wardrobe checks) or `FIGHT_ONLY=1` (lounge and rooftop checks).

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

## Platform Support

| Platform | Status | Notes |
| :--- | :--- | :--- |
| **macOS** | Supported (dev) / Packaging configured | `dmg` and `zip` targets configured via `electron-builder`. Code signing and notarization are not yet configured. |
| **Windows** | Packaging configured / QA pending | `nsis` installer target configured (non-one-click with custom install directory). Native Windows runtime and installer QA have not yet been performed. |
| **Web (Browser)** | Dev mode only | `npm run dev:web` runs the renderer using `localStorage` for rapid UI/engine iteration; not yet published as a production web target. |
| **Android / iOS** | Future possibility | Not currently implemented. Touch controls, mobile asset optimization, and profiling remain unmeasured. |

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

## Roadmap

### Completed
- [x] Secure Electron desktop shell, sandboxed CommonJS preload bridge, and validated IPC storage
- [x] *The Lounge* navigation, *Your Legacy* achievements, settings panel, and auto-pause handling
- [x] *Night Run* 55-second racing simulation over a 3D Three.js boulevard with PBR textures
- [x] *Rooftop Rival* 40-second skyline duel with telegraphed AI, hitstop, dodge, block, and special
- [x] *Runway* five-theme deterministic scoring system and *Midnight Crown* three-stage event
- [x] Interactive 3D *Private Atelier* wardrobe and *Garage* showroom using local GLB assets
- [x] Offline economy, permanent unlocks, XP leveling, and local calendar daily bonus
- [x] Unit tests (`tests/model.test.ts`, `tests/controls.test.ts`), production build pipeline, and smoke scripts

### In Progress
- [ ] Unsigned macOS packaging verification and runtime checks
- [ ] Full desktop acceptance pass and dependency security hardening for build tools
- [ ] Visual polish and lighting refinement across Three.js scenes

### Planned
- [ ] Original music soundtrack (enabling the currently disabled music slider) and richer engine audio
- [ ] Distinct sculpted vehicle meshes for *Phantom X* and *Aurora RS*
- [ ] Bespoke garment, hairstyle, and *Champagne chain* 3D meshes with validated skin weights
- [ ] Authored walking, combat, and victory animation clips
- [ ] Code signing, macOS notarization, and native Windows installer QA
- [ ] Sustained 60 FPS benchmarking, controller support, and exploratory mobile feasibility

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

## Asset Credits & Documentation

All third-party 3D models, PBR textures, and HDR environments ship locally under permissive licenses for offline play. Full attribution and license links live in [`src/renderer/public/assets/CREDITS.txt`](src/renderer/public/assets/CREDITS.txt) and [`ASSET_MANIFEST.md`](ASSET_MANIFEST.md):

- **Rain & Snow Character Rigs** — &copy; Blender Foundation (`studio.blender.org`), CC-BY-4.0 (adapted for GLB runtime posing)
- **Car Concept Model & Textures** — Eric Chadwick, Darmstadt Graphics Group GmbH (based on Unity Fan's Concept Car 004), CC-BY-4.0 (branding removed)
- **Environments, Textures & Accessories** — Poly Haven (*Shanghai Bund*, *Neon Photostudio*, *Asphalt 02*, *Marble 01*, *Modular Urban Apartments Facade*, *Street Lamp 01*, *Round Spectacles*, *Digital Wrist Watch*), CC0 1.0 Universal

Additional project documentation: [`GAME_DESIGN.md`](GAME_DESIGN.md) &middot; [`ROADMAP.md`](ROADMAP.md) &middot; [`PROGRESS.md`](PROGRESS.md) &middot; [`GRAPHICS_AUDIT.md`](GRAPHICS_AUDIT.md)

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

## Developer

<div align="center">

**Khushboo Daryani**

Indie Game Developer &amp; Creator of *Drip &amp; Drift*

<br />

[![GitHub](https://img.shields.io/badge/GitHub-khushboodaryani-f5efe4?style=for-the-badge&logo=github&logoColor=white&labelColor=14111f)](https://github.com/khushboodaryani)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-khushboo--daryani-f2a7c8?style=for-the-badge&logo=linkedin&logoColor=white&labelColor=14111f)](https://www.linkedin.com/in/khushboo-daryani/)

<br />

<sub><em>UNLICENSED &middot; Private indie game project &middot; Built offline with craft.</em></sub>

</div>

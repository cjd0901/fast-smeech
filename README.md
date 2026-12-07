<p align="center">
  <img src="./public/app-icon.svg" width="88" height="88" alt="Fast Smeech Logo" />
</p>

<h1 align="center">Fast Smeech</h1>

<p align="center">
  <strong>Offline-first Desktop Team Builder &amp; Smeech Unlock Solver for TFT Set 19: Prismatic Tour</strong>
</p>

<p align="center">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/cjd0901/fast-smeech/releases/latest"><img src="https://img.shields.io/github/v/release/cjd0901/fast-smeech?label=Download&color=24C8DB" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/Tauri-v2-24C8DB?logo=tauri&logoColor=white" alt="Tauri v2" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/TFT-Set%2019%20Prismatic%20Tour-C89B3C" alt="TFT Set 19" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-green.svg" alt="MIT License" /></a>
</p>

---

## Overview

**Fast Smeech** is a fast, local-first desktop companion built with **Tauri v2 + React 19 + TypeScript** for **Teamfight Tactics Set 19: Prismatic Tour**. All 94 playable champions, 49 traits, 140 items/emblems, official unlock quests, and local icons are bundled offline for instant search, board planning, and real-time **Smeech (9+ non-unique traits at Level 9)** route solving.

## Download

Get the latest prebuilt desktop installer from [**GitHub Releases (Latest)**](https://github.com/cjd0901/fast-smeech/releases/latest) (or browse [all versions](https://github.com/cjd0901/fast-smeech/releases)):

| Platform | Architecture | Installer File | Download |
| --- | --- | --- | --- |
| **macOS** | Apple Silicon (M1–M4 / ARM64) | `*_aarch64.dmg` | [Download Latest](https://github.com/cjd0901/fast-smeech/releases/latest) |
| **macOS** | Intel (x64) | `*_x64.dmg` | [Download Latest](https://github.com/cjd0901/fast-smeech/releases/latest) |
| **Windows** | x64 (64-bit) | `*_x64-setup.exe` / `*_x64_en-US.msi` | [Download Latest](https://github.com/cjd0901/fast-smeech/releases/latest) |
| **Windows** | ARM64 | `*_arm64-setup.exe` / `*_arm64_en-US.msi` | [Download Latest](https://github.com/cjd0901/fast-smeech/releases/latest) |

> **First-launch note (unsigned community builds)**:
> - **Windows**: If SmartScreen prompts *"Windows protected your PC"*, click **More info → Run anyway**.
> - **macOS**: If Gatekeeper blocks opening an unsigned app, run `xattr -cr /Applications/fast-smeech.app` in Terminal and reopen it.

## Core Features

### ⚡ Smeech Unlock Solver & Dynamic Match Collab
Configure your current match's randomized **Collab** champions by clicking portraits, pasting text, or uploading a `.txt` / `.json` / `.csv` list. The built-in beam-search solver computes optimal Level 9 compositions that activate **≥ 9 non-unique traits** to unlock **Smeech**:
- Sort plans by **Cheapest** (lowest gold & 0 five-cost priority), **High Cap** (5-cost / 4-cost late-game carries), **Most Traits**, or **Most Collab**.
- Optional **Lock current board units**, **Allow unlockable units**, and **Trait Emblems** support.
- **One-click deploy** directly onto the hex board.
- Selected match **Collab** heroes dynamically sync across the external Champion Pool, trait filters, unit cards, and detail drawer.

![Smeech Unlock Solver](./docs/screenshots/smeech-solver.png)

---

### 🧩 Interactive 4×7 Hex Team Builder & Official S19 Rules Engine
Plan compositions on a responsive 4×7 hex board with real-time synergy tracking and official Set 19 mechanics built in:
- **Live Smeech Readiness Indicator** showing active non-unique traits (`X / 9`) at a glance.
- **Accurate Set 19 Rules**: **K/DA** star-level summation, **Baron Nashor** 2-slot cap, **Sona** Lv10 0-slot rule, **K/DA Akali / True Damage Akali** mutual exclusion, single-copy enforcement, and strict population cap.
- **Smart Recommendations**, **Local Saved Comps Library**, and compact `S19:` **Share / Import Codes**.

![Team Builder Workspace](./docs/screenshots/builder.png)

---

### 🔒 Champion Gallery, 32 Official Unlock Quests & Trait Encyclopedia
Browse all **94 playable champions** and **49 traits** with instant search, cost filters, and a dedicated **Unlock (32)** filter. Open any champion drawer to view official unlock conditions, level gates (`Lv7` / `Lv8` / `Lv9` / `Lv10`), traits, ability scaling, and base stats.

![Champion Gallery & Smeech Unlock Quest](./docs/screenshots/champions-unlocks.png)

---

### 🌐 Official Tri-Lingual Localization (`简` / `繁` / `EN`) & Unit Loadouts
Switch seamlessly between **Simplified Chinese (`zh-CN`)**, **Traditional Chinese (`zh-TW`)**, and **English (`en`)** from the top bar. Every champion, trait, item, emblem, and unlock quest uses **100% official Riot client localization data** — no machine translation. Configure per-unit star levels (`1★`–`3★`) and equip up to 3 items or emblems with automatic synergy updates.

![English UI & Unit Loadout Panel](./docs/screenshots/i18n-en.png)

---

## Project Architecture

```text
fast-smeech/
├── .github/workflows/
│   └── release.yml          # Multi-platform GitHub Actions release build (macOS & Windows x64/ARM64)
├── public/
│   ├── app-icon.svg         # Custom application crest logo
│   └── tft-s19/             # Bundled offline icons (champions, traits, items)
├── src/
│   ├── data/                # Official S19 JSON datasets + zh-TW / en Riot locale packs
│   ├── domain/              # Pure rules engine: synergy, recommendations, Smeech solver, comp codec
│   ├── features/            # UI modules: layout/, builder/, smeech/, gallery/
│   ├── hooks/               # State hooks: useTeamBoard, useChampionFilters, useToast
│   ├── i18n/                # Tri-lingual UI dictionary & Riot data localization helpers
│   ├── styles/              # Modular CSS: tokens, shell, builder, gallery, modals
│   └── types/               # Shared TypeScript domain types
└── src-tauri/               # Tauri v2 Rust host, window config, and cross-platform icons
```

## Local Development

### Prerequisites
- [Node.js](https://nodejs.org/) 22+
- [pnpm](https://pnpm.io/) 11+
- [Rust](https://www.rust-lang.org/) stable toolchain & [Tauri v2 system prerequisites](https://v2.tauri.app/start/prerequisites/)

### Commands

```bash
# Install dependencies
pnpm install

# Start frontend dev server (http://localhost:1420)
pnpm dev

# Launch Tauri desktop app in development mode
pnpm tauri dev

# Type-check & build frontend bundle
pnpm build

# Build native desktop installer for the current OS
pnpm tauri build
```

## Multi-Platform CI/CD Release (GitHub Actions)

This repository includes [`.github/workflows/release.yml`](./.github/workflows/release.yml), powered by `tauri-apps/tauri-action@v0`, to build native installers for:

| Platform | Architecture | GitHub Runner | Output Artifacts |
| --- | --- | --- | --- |
| **macOS** | Apple Silicon (`aarch64-apple-darwin`) | `macos-latest` | `*_aarch64.dmg` |
| **macOS** | Intel x64 (`x86_64-apple-darwin`) | `macos-latest` | `*_x64.dmg` |
| **Windows** | x64 (`x86_64-pc-windows-msvc`) | `windows-latest` | `*_x64-setup.exe`, `*_x64_en-US.msi` |
| **Windows** | ARM64 (`aarch64-pc-windows-msvc`) | `windows-11-arm` | `*_arm64-setup.exe`, `*_arm64_en-US.msi` |

### How to Release

1. Update the version in [`src-tauri/tauri.conf.json`](./src-tauri/tauri.conf.json) and [`package.json`](./package.json).
2. Push a version tag starting with `v`:
   ```bash
   git tag v0.1.0
   git push origin v0.1.0
   ```
3. Or trigger **Actions → Release Fast Smeech → Run workflow** manually (`workflow_dispatch`) and choose whether to publish as a draft release.

> **Note**: `windows-11-arm` uses GitHub's native Windows ARM64 runner (available on public repositories and eligible GitHub Team/Enterprise plans). For signed macOS/Windows distributions, configure Apple notarization or Windows code-signing secrets in your repository settings.

## License

This project is licensed under the [MIT License](./LICENSE).

## Disclaimer

Fast Smeech is an unofficial community tool and is not endorsed by or affiliated with Riot Games. Teamfight Tactics and all associated assets and game data are trademarks or registered trademarks of Riot Games, Inc.

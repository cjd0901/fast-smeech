<p align="center">
  <img src="./public/app-icon.svg" width="88" height="88" alt="Fast Smeech Logo" />
</p>

<h1 align="center">Fast Smeech</h1>

<p align="center">
  <strong>云顶之弈 S19「棱彩音乐盛典」离线桌面端阵容构筑 &amp; 史密奇解锁求解器</strong>
</p>

<p align="center">
  <a href="./README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <a href="https://github.com/cjd0901/fast-smeech/releases/latest"><img src="https://img.shields.io/github/v/release/cjd0901/fast-smeech?label=最新版本下载&color=24C8DB" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/Tauri-v2-24C8DB?logo=tauri&logoColor=white" alt="Tauri v2" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/云顶之弈-S19%20棱彩音乐盛典-C89B3C" alt="TFT S19" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-green.svg" alt="MIT License" /></a>
</p>

---

## 项目简介

**Fast Smeech** 是一款基于 **Tauri v2 + React 19 + TypeScript** 构建的轻量级离线桌面应用，专为 **云顶之弈 S19「棱彩音乐盛典」** 打造。内置全部 94 位可上阵弈子、49 个羁绊、140 件装备与转职纹章、32 个官方解锁任务以及全套本地图标资源，助你秒级完成阵容构筑与 **9 级 9 非单人羁绊解锁史密奇** 路线求解。

## 下载安装

前往 [**GitHub Releases（最新版）**](https://github.com/cjd0901/fast-smeech/releases/latest) 直接下载对应平台的安装包（或查看 [历史版本](https://github.com/cjd0901/fast-smeech/releases)）：

| 平台 | 架构 | 安装包文件 | 下载入口 |
| --- | --- | --- | --- |
| **macOS** | Apple Silicon（M1–M4 / ARM64） | `*_aarch64.dmg` | [前往下载最新版](https://github.com/cjd0901/fast-smeech/releases/latest) |
| **macOS** | Intel（x64） | `*_x64.dmg` | [前往下载最新版](https://github.com/cjd0901/fast-smeech/releases/latest) |
| **Windows** | x64（64 位） | `*_x64-setup.exe` / `*_x64_en-US.msi` | [前往下载最新版](https://github.com/cjd0901/fast-smeech/releases/latest) |
| **Windows** | ARM64 | `*_arm64-setup.exe` / `*_arm64_en-US.msi` | [前往下载最新版](https://github.com/cjd0901/fast-smeech/releases/latest) |

> **首次打开说明（社区开源未签名构建）**：
> - **Windows**：如弹出“Windows 已保护你的电脑”提示，点击 **「更多信息」→「仍要运行」** 即可正常安装。
> - **macOS**：如提示“无法验证开发者 / 已损坏”，在终端执行 `xattr -cr /Applications/fast-smeech.app` 后即可正常打开。

## 核心功能

### ⚡ 史密奇解锁求解器 & 当局【合奏】动态同步
支持点选头像、文本粘贴或上传 `.txt` / `.json` / `.csv` 文件快速录入当局随机刷新的 **【合奏】** 英雄，内置束搜索算法自动求解可在 9 级激活 **≥ 9 个非单人羁绊** 解锁 **史密奇** 的最优阵容：
- 支持按 **最易成型**（总费最低 / 0 五费优先）、**高上限**（优先推荐含 5 费 / 4 费高战力阵容）、**最多羁绊**、**优先合奏** 排序。
- 支持 **保留棋盘已有弈子**、**允许含解锁卡**、自定义 **转职纹章** 参与求解。
- 支持方案 **一键上阵** 至六边形棋盘。
- 录入当局 **【合奏】** 英雄后，外部英雄池卡片、羁绊筛选栏、英雄详情抽屉与羁绊总览同步动态更新金色 `合奏 · 当局` 标签。

![史密奇解锁阵容求解器](./docs/screenshots/smeech-solver.png)

---

### 🧩 4×7 六边形阵容构筑 & S19 官方规则引擎
在 4×7 交互式六边形棋盘上自由排兵布阵，左侧实时联动计算羁绊与史密奇解锁进度，并完整内置 S19 官方机制：
- **史密奇解锁状态条**：实时统计已激活的非单人羁绊数量（`X / 9`），达标自动高亮提示。
- **严谨官方规则**：**K/DA** 按弈子星级累计层数、**纳什男爵** 占 2 人口、**娑娜** 10 级解锁且占 0 人口、**K/DA 阿卡丽 / 真实伤害阿卡丽** 互斥、同弈子不重复上阵、严格人口上限校验。
- 内置 **推荐补牌**、**本地阵容库保存/加载** 以及 `S19:` **阵容码一键分享与导入**。

![阵容构筑工作区](./docs/screenshots/builder.png)

---

### 🔒 英雄图鉴、32 个官方解锁任务 & 羁绊总览
完整收录 S19 全部 **94 位弈子** 与 **49 个羁绊**，支持关键字检索、费用筛选以及一键筛选 **🔒 需解锁（32）** 弈子；点击任意英雄卡片即可在右侧抽屉查看官方解锁条件、等级门槛（7/8/9/10 级）、所属羁绊、技能说明与基础属性。

![英雄图鉴与史密奇解锁任务](./docs/screenshots/champions-unlocks.png)

---

### 🌐 官方三语国际化（简体中文 / 繁體中文 / English）& 弈子配装
右上角支持一键切换 **简 / 繁 / EN** 三种语言。所有英雄名、羁绊名与说明、装备与纹章名称以及解锁任务文案均采自 **拳头官方客户端本地化数据**，杜绝机翻误差。点击棋盘弈子即可在右侧面板调整星级（`1★`–`3★`）并穿戴最多 3 件装备或转职纹章，实时联动羁绊层数。

![英文界面与弈子配装面板](./docs/screenshots/i18n-en.png)

---

## 项目架构

```text
fast-smeech/
├── .github/workflows/
│   └── release.yml          # GitHub Actions 多平台自动构建发布（macOS & Windows x64/ARM64）
├── public/
│   ├── app-icon.svg         # 应用自定义菱晶图标
│   └── tft-s19/             # 本地离线资源（弈子头像、羁绊图标、装备图标）
├── src/
│   ├── data/                # S19 官方结构化数据与 zh-TW / en 官方语言包
│   ├── domain/              # 纯业务规则层：羁绊计算、推荐算法、史密奇求解器、阵容码编解码
│   ├── features/            # 功能视图层：layout/、builder/、smeech/、gallery/
│   ├── hooks/               # 状态管理层：useTeamBoard、useChampionFilters、useToast
│   ├── i18n/                # 三语界面文案与官方数据本地化适配层
│   ├── styles/              # 模块化样式：tokens、shell、builder、gallery、modals
│   └── types/               # 全局 TypeScript 领域类型定义
└── src-tauri/               # Tauri v2 Rust 宿主配置、窗口设置与跨平台图标
```

## 本地开发

### 环境要求
- [Node.js](https://nodejs.org/) 22+
- [pnpm](https://pnpm.io/) 11+
- [Rust](https://www.rust-lang.org/) stable 工具链与 [Tauri v2 系统依赖](https://v2.tauri.app/start/prerequisites/)

### 常用命令

```bash
# 安装依赖
pnpm install

# 启动前端开发服务器 (http://localhost:1420)
pnpm dev

# 启动 Tauri 桌面端开发模式
pnpm tauri dev

# 类型检查与前端生产构建
pnpm build

# 打包当前系统的原生桌面安装包
pnpm tauri build
```

## GitHub Actions 多平台自动构建与发布

仓库已内置 [`.github/workflows/release.yml`](./.github/workflows/release.yml)（基于 `tauri-apps/tauri-action@v0`），可同时构建并发布以下 4 个目标平台的桌面安装包：

| 平台 | 架构 | GitHub Runner | 产物格式 |
| --- | --- | --- | --- |
| **macOS** | Apple Silicon (`aarch64-apple-darwin`) | `macos-latest` | `*_aarch64.dmg` |
| **macOS** | Intel x64 (`x86_64-apple-darwin`) | `macos-latest` | `*_x64.dmg` |
| **Windows** | x64 (`x86_64-pc-windows-msvc`) | `windows-latest` | `*_x64-setup.exe`、`*_x64_en-US.msi` |
| **Windows** | ARM64 (`aarch64-pc-windows-msvc`) | `windows-11-arm` | `*_arm64-setup.exe`、`*_arm64_en-US.msi` |

### 触发发布流程

1. 同步更新 [`src-tauri/tauri.conf.json`](./src-tauri/tauri.conf.json) 与 [`package.json`](./package.json) 中的版本号。
2. 推送以 `v` 开头的版本标签即可自动触发四端构建与 Release 发布：
   ```bash
   git tag v0.1.0
   git push origin v0.1.0
   ```
3. 也可在 GitHub 仓库的 **Actions → Release Fast Smeech → Run workflow** 中手动触发构建，并自由勾选是否发布为草稿（Draft）。

> **说明**：`windows-11-arm` 使用 GitHub 官方托管的 Windows ARM64 Runner（公开仓库及支持的 Team / Enterprise 计划可直接使用）。如需对 macOS 公证或 Windows 安装包进行代码签名，可在仓库 Secrets 中配置对应签名凭据。

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。

## 免责声明

Fast Smeech 为非官方社区工具，与 Riot Games（拳头游戏）无隶属或背书关系。《云顶之弈》（Teamfight Tactics）及相关美术资源与游戏数据的版权归 Riot Games, Inc. 所有。

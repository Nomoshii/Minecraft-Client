# Clinyes — Precision Minecraft Client Launcher

<div align="center">
  <img src="https://raw.githubusercontent.com/Nomoshii/Minecraft-Client/main/public/favicon.svg" width="80" height="80" alt="Clinyes Logo" />
  <h3>A modern, lightning-fast Minecraft client launcher built with React, TypeScript, Vite, and Electron.</h3>
</div>

---

## ✨ Features

- ⚡ **Universal Minecraft Version Downloader**: Install and manage any Minecraft release (from 1.21.1 down to 1.7.10).
- 🚀 **Performance Engine Presets**:
  - **Fabric + Sodium**: Built-in Sodium, Iris Shaders, Lithium, and FerriteCore for maximum FPS.
  - **Forge + OptiFine**: Built-in OptiFine HD Ultra for PvP (1.8.9) and legacy modpacks.
  - **NeoForge & Vanilla**: Modern 1.20.4+ and pure official clients.
- 🎨 **Midnight Slate & Studio Obsidian Theme**: Clean, distraction-free aesthetic with subtle ambient lighting and mint cyan accents.
- 🎮 **Direct Multiplayer Connect**: Quick-join featured servers (Hypixel, Minemen) or save your custom SMP server IPs.
- 📁 **Direct OS Integration**: 1-click access to `.minecraft`, `mods`, and `screenshots` folders in native Windows Explorer.
- 📦 **Standalone Windows Desktop Binary**: Packaged with Electron for frameless desktop execution.

---

## 🛠️ Development & Building

### Prerequisites
- **Node.js**: v18 or higher (v22 recommended)
- **npm**: v9 or higher

### 1. Install Dependencies
```bash
npm install
```

### 2. Run in Browser (Dev Server)
```bash
npm run dev
```

### 3. Run as Desktop App (Electron Dev)
```bash
npm run dev:electron
```

### 4. Build Standalone Windows Executable (`.exe`)
```bash
npm run build:exe
```
The compiled standalone executable will be generated at:
```text
release/Clinyes-win32-x64/Clinyes.exe
```

---

## 🏗️ Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + Vanilla CSS Design Tokens
- **Desktop Runtime**: Electron 40
- **Icons**: Lucide React
- **Audio Engine**: Web Audio API Procedural Synthesizers

---

## 📄 License
MIT License

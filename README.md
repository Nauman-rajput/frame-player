<div align="center">

<img src="public/logo.jpg" alt="FRAME logo" width="112" height="112">

# FRAME — Local Video Player

**A minimal, zero-dependency local cinema video player built with vanilla HTML, CSS, JavaScript, and Node.js 22+.**

[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=111111)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/Nauman-rajput/frame-player/actions/workflows/ci.yml/badge.svg)](https://github.com/Nauman-rajput/frame-player/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Nauman-rajput/frame-player/actions/workflows/codeql.yml/badge.svg)](https://github.com/Nauman-rajput/frame-player/actions/workflows/codeql.yml)

[Repository](https://github.com/Nauman-rajput/frame-player) · [Releases](https://github.com/Nauman-rajput/frame-player/releases) · [Live Web Demo](https://nauman-rajput.github.io/frame-player/) · [Issues](https://github.com/Nauman-rajput/frame-player/issues) · [Security](SECURITY.md)

</div>

---

## Overview

FRAME is a local cinema video player with two ways to run: directly in your browser with zero installation via **Browser Local Mode**, or as a lightweight, zero-dependency **Node.js 22+ + FFmpeg** server on your computer for automatic library scanning, cached thumbnails, live transcoding, and PIN-protected home Wi-Fi LAN streaming.

## Screenshots

### Theater Video Playback & Up Next Queue

![FRAME Local Video Player playing an example video in theater mode](docs/screenshots/demo-playback.png)

## Features

- **Theater UI & ambient lighting** — dark/light theme, adjustable brightness/contrast/fit, ambient glow, and distraction-free fullscreen.
- **Playback controls** — seek preview tooltip, buffered range, shuffle, repeat modes, variable speed (`0.25x`–`2x`), Picture-in-Picture, and keyboard shortcuts.
- **Subtitles & screenshots** — load external `.srt` / `.vtt` subtitles and capture video frame screenshots.
- **Persistent resume & favorites** — server-backed atomic `frame-history.json` and `frame-favorites.json` (or browser `localStorage` in static mode).
- **Smart thumbnails** — prioritizes sidecar `.jpg`/`.png`/`.webp` images, extracts embedded cover art, or generates cached FFmpeg thumbnails.
- **Compatible FFmpeg transcoding** — live `360p`–`1080p` transcoding for MKV/HEVC/AVI or mobile browsers with concurrency limits.
- **PIN-protected home LAN streaming** — stream your library to phones and tablets over Wi-Fi with HTTP-only session cookies and rate-limited PIN login.

## Two Ways to Use FRAME

### 1. Browser Mode (Static / GitHub Pages — Zero Install)

Open the **[Live Web Demo](https://nauman-rajput.github.io/frame-player/)** directly in your browser:
- Pick a local folder, select video files, or drag-and-drop videos straight onto the page.
- Everything plays locally via browser `blob:` URLs — **nothing is ever uploaded**.

### 2. Local Node.js + FFmpeg Mode (Full Features + Home Wi-Fi LAN)

#### Clone the Repository

```bash
git clone https://github.com/Nauman-rajput/frame-player.git
cd frame-player
```

*(Or download a ZIP archive from [Releases](https://github.com/Nauman-rajput/frame-player/releases) and extract it.)*

> No `npm install` is required — FRAME uses Node.js built-in modules only.

#### Windows (One-Click Setup)

Run **`setup.bat`** from Command Prompt, PowerShell, or by double-clicking it in File Explorer:

```cmd
setup.bat
```

On first run, `setup.bat` automatically:
1. Checks for **Node.js 22+** (and installs `OpenJS.NodeJS.LTS` via `winget` if missing).
2. Extracts the bundled FFmpeg tools (`ffmpeg/ffmpeg.zip`, `ffmpeg/ffprobe.zip`) into `ffmpeg/`.
3. Creates `videos/` and generates `config.json` from `config.example.json` with your resolved `toolsFolder` path.
4. Verifies server files and starts FRAME at **http://localhost:8000**.

For subsequent launches, run either `setup.bat` or `START_PLAYER.bat`.

#### Linux / macOS (One-Command Setup)

```bash
chmod +x setup.sh start_player.sh
./setup.sh
```

On first run, `setup.sh` checks/installs Node.js 22+ and `ffmpeg`/`ffprobe`, creates `videos/` and `config.json`, verifies server files, and starts FRAME at **http://localhost:8000**.

For subsequent launches, run `./setup.sh`, `./start_player.sh`, or `npm start`.

#### Manual Launch

```bash
cp config.example.json config.json
npm start
```

#### Docker

```bash
docker build -t frame-player .
docker run --rm -p 8000:8000 -v "$(pwd)/videos:/videos" frame-player
```

## Configuration

Copy `config.example.json` to `config.json` (created automatically by `setup.bat` / `setup.sh`):

| Setting | Purpose | Default |
| --- | --- | --- |
| `videoFolder` | Folder scanned for video files | `"./videos"` |
| `toolsFolder` | Folder containing `ffmpeg` and `ffprobe` | `"./ffmpeg"` |
| `includeSubfolders` | Scan nested folders inside `videoFolder` | `true` |
| `port` | Local HTTP server port | `8000` |
| `logRequests` | Print request logs to stdout | `true` |
| `lanAccess` | Allow access from devices on the local network | `false` |
| `lanPin` | Numeric PIN (4+ digits) required when `lanAccess` is `true` | `""` |
| `maxCompatibleStreams` | Maximum concurrent FFmpeg transcoding streams | `2` |

Environment overrides: `FRAME_CONFIG_PATH`, `VIDEO_FOLDER`, `TOOLS_FOLDER`, and `PORT`.

## Project Structure

```text
.
├── .github/            # Issue templates, PR template, CI, CodeQL, Pages, and Release workflows
├── public/             # Browser UI, styles, icons, and Browser Local Mode client
├── ffmpeg/             # Bundled FFmpeg archives for Windows setup
├── tests/              # Automated Node.js test suite
├── server.js           # HTTP server, media range streaming, FFmpeg transcoding, LAN auth
├── history-store.js    # File-locked atomic persistence for watch history and favorites
├── setup.bat           # Windows first-time setup & launcher
├── setup.sh            # Linux/macOS first-time setup & launcher
├── START_PLAYER.bat
├── start_player.sh
├── Dockerfile
├── config.example.json
└── package.json
```

## Development

Run the automated test suite:

```bash
npm test
```

Start the server in development:

```bash
npm run dev
```

## Project Policies

- [Security Policy](SECURITY.md)
- [Privacy](PRIVACY.md)
- [Contributing](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Support](SUPPORT.md)

## License

FRAME Local Video Player is released under the [MIT License](LICENSE).

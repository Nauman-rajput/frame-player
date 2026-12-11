# FRAME 2.3 — choose another video folder

- `server.js`: localhost-only folder picker, path entry and default reset; bounded concurrent picker, path validation, root-safe discovery and separate IDs for alternate folders. Configuration remains unchanged on disk. LAN viewers only see the selected library.
- `public/index.html`: Choose folder controls and accessible chooser dialog.
- `public/app.js`: browse/path/default actions, explicit folder-change request header, refresh protection, playback cleanup on root changes, existing modal focus behavior reused.
- `public/style.css`: responsive chooser layout, path input and toolbar button.
- `tests/server.test.js`: four tests for owner restrictions, switching/restoring/playback, cancellation/errors/symlinks and concurrent discovery.
- `package.json`: version 2.3.0; no dependencies added.
- `README.txt`, `TEST_REPORT.md`, `qa-evidence/index.html`, chooser screenshots and server test output: documentation/evidence.

`config.json`, `START_PLAYER.bat`, favicon and user videos are unchanged.

Earlier release notes follow.

# Launcher PIN display update

- `START_PLAYER.bat`: reads/validates the current configuration, prints LAN status and the configured PIN once when LAN is on, respects FRAME_CONFIG_PATH, and keeps configuration errors visible.
- `README.txt`, `TEST_REPORT.md`: updated instructions and verification.
- `config.json`, server and UI unchanged.

# Requested LAN configuration

`config.json`: LAN enabled with a random six-digit PIN and one compatible stream.
Video/tools paths and port unchanged. Server and UI unchanged.
`README.txt`: notes this package has LAN enabled.

# FRAME 2.2 — watch layout update

Changed files in this update:
- `public/index.html`: header menu/close-video buttons, watch wrapper, Up next column, native navigation dialog.
- `public/app.js`: viewport sizing, modal sidebar/focus behavior, Up next rendering, return-to-library cleanup.
- `public/style.css`: translucent header, bounded player and responsive watch layout/drawer.
- `package.json`: version 2.2.0; no dependencies.
- `README.txt`: update and watch-layout instructions.
- `TEST_REPORT.md`, `qa-evidence/index.html`, current watch screenshots and server-test output: verification evidence.

`server.js`, `config.json`, `START_PLAYER.bat` and videos are unchanged from 2.1.

# FRAME 2.0 — changed files

All existing player features were retained. User videos are only read.

| File | Change |
| --- | --- |
| `server.js` | Readable, sectioned server; optional IPv4 LAN bind; strict Host/peer/Origin checks; header-only PIN login, 12-hour in-memory IP-bound sessions, rate limiting; LAN client/URL logs; stream caps and cancelled-stream seek handoff; complete MIME/range handling; safer path checks; testable factory. Existing discovery, thumbnails, metadata, FFmpeg and terminal logging retained. |
| `config.json` | Adds `lanAccess: false`, `lanPin: ""`, `maxCompatibleStreams: 2`. Existing video/tools paths kept. |
| `START_PLAYER.bat` | Checks Node >=22, retains double-click launch, forwards arguments and keeps terminal errors visible. Windows CRLF line endings. |
| `public/index.html` | Refined navigation/hero/library/settings; global search, filter/view controls, continue row, buffered seek UI, LAN status, labeled accessible controls and favicon. |
| `public/app.js` | Readable sections; one SVG icon family; shared keyboard listboxes; lazy metadata/durations; continue/progress, full-screen idle controls, light theme, reset, modal focus wrapping, existing playback/subtitle/export/ambient features. |
| `public/style.css` | Token system, 12px minimum text/13px metadata, stronger contrast, sticky/collapsible sidebar, mobile two-row controls and >=44px targets, glass/ambient themes, skeletons, unified cards/forms, reduced motion. |
| `package.json` | Version 2.0.0 and dependency-free `npm test` script. No dependencies added. |
| `README.txt` | Local and LAN setup, firewall/plain-HTTP warning, privacy, codec/performance limits, keyboard shortcuts and test instructions. |

New files:

- `public/favicon.svg` — amber F mark, self-contained vector.
- `tests/server.test.js` — 11 dependency-free automated integration/security tests.
- `CHANGELOG.md` — this complete change list.
- `TEST_REPORT.md` — executed tests, observations, limits and reproduction steps.
- `qa-evidence/index.html` — offline before/after screenshot gallery.
- `qa-evidence/before/{1440,390}-{empty,library,player,settings}.jpg` — 8 baseline images.
- `qa-evidence/after/{1440,390}-{empty,library,player,settings}.jpg` — 8 updated images.
- `qa-evidence/FRAME_Before_After.jpg` — mobile player comparison.

The ZIP excludes video fixtures, FFmpeg binaries, dependencies, generated caches,
LAN sessions, PINs, logs, preview adapters and temporary working files.

- `qa-evidence/server-test-output.txt` — raw final automated test output.

## 2.1 — in-video controls

- `public/index.html`: current-video information now sits inside the video surface.
- `public/style.css`: seek/time/transport/settings overlay the lower edge of the
  video, with a dark gradient for legibility in both normal and fullscreen modes.
- `public/app.js`: three-second idle hiding now works in normal mode too; pause,
  buffering, errors, dialogs, menus, keyboard focus and slider dragging keep
  controls accessible. A first tap wakes hidden controls without pausing.
- `README.txt`, `TEST_REPORT.md`, `package.json`: updated behavior/version notes.
- `qa-evidence/overlay-desktop.jpg`, `qa-evidence/overlay-mobile.jpg`: current UI.

The 16 baseline/refinement screenshots remain as the 2.0 review history; the
new overlay screenshots show the current player. LAN/server logic is unchanged.

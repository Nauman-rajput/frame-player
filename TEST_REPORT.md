# FRAME 2.3 — folder selection verification

- Node syntax checks for server.js and public/app.js passed.
- Server suite: 15/15 passed, no skipped tests. Previous 11 integration tests retained (PIN/Host/Origin, ranges/MIME, symlink protection, real FFmpeg H.264/AAC <=720p, cap/seek handoff).
- Four new tests verify explicit same-origin header/GET/localhost requirements; PIN-authenticated LAN clients cannot choose/open/reset host folders, including spoofed localhost Host.
- Alternate folder containing spaces/Urdu switches successfully. Same-name videos have different IDs across roots; default history IDs restore; new folder supports real byte ranges and authenticated LAN reads. Input config and source video bytes remain unchanged. A fresh server uses the configured default.
- Cancel, nonexistent/relative/file/NUL/malformed/symlink paths and picker failure keep the collection intact. Concurrent requests open only one picker; an in-flight scan finishes before root changes.
- Browser at 1440x900 and 390x844: chooser opens; simulated native picker switches to the test subfolder (4 videos -> 1); invalid typed path shows clear error; Default restores four videos.
- Switching while playing stops/removes the old media source and returns to idle; selected-folder MKV decoded at readyState 4, 640x360, reached 8.023s without media error.
- Dialog Tab wraps to its close button and Escape closes it. Mobile dialog fits (346px wide) and app has no horizontal overflow.
- Screenshots are test-only data. Desktop iframe rendered at 80% then resized; mobile at 100%.
- Config and PIN-printing launcher byte-identical to preceding release. No video files, dependencies or QA adapter included in ZIPs.

Limitations: actual Windows PowerShell/Windows Forms folder dialog not executable on Linux; browser QA injects a test picker. Folder-path fallback and full server behavior tested. Physical phone/Wi-Fi/Windows firewall and Node 22 runtime not tested; Node 24.19 used here.

Earlier reports below are historical.

# Launcher PIN display verification

The exact Node command embedded in START_PLAYER.bat passed four checks: LAN on shows the current PIN; alternate FRAME_CONFIG_PATH and changed PIN show that file's PIN; LAN off hides PIN; invalid short PIN exits with configuration error without displaying it. Windows CRLF line endings verified. Native Windows batch execution is unavailable in this Linux environment. Server/config/UI unchanged from the tested preceding release.

# FRAME 2.2 verification

- `node --check public/app.js`: passed.
- Dependency-free server integration suite: 11/11 passed, zero skipped, Node 24.19 on Linux. This includes localhost/LAN PIN, Host/Origin, Range/MIME, symlink skipping, real H.264/AAC conversion capped at 720p, encoder cap and seek handoff.
- Browser: desktop 1440x900, wide 1920x900 and mobile 390x844. No horizontal overflow in app. Desktop/mobile controls remain within video.
- 240x426 portrait H.264 fixture uses contain and stays inside the 16:9 player. Wide-screen player capped at 787px in a 900px viewport; its bottom stays visible.
- Header computed background rgba(20,30,45,.48), backdrop blur enabled.
- Menu opens modal navigation, Escape restores sidebar to its original parent; settings opens/closes on mobile; close-video returns idle collection and removes media source.
- Mobile visible transport/settings/fullscreen targets measured 44x44px.
- Playing controls auto-hide; pause restores controls.
- Screenshots use test fixtures, never user videos. Desktop iframe rendered at 80%, mobile at 100%; screenshots cropped to iframe bounds.
- New update does not alter config/server/batch launcher.

Not physically tested: Windows double-click/Defender, actual home Wi-Fi/phone touch, Node 22 runtime, OS picture-in-picture. Earlier 2.0/2.1 evidence below is historical.

# FRAME 2.0 — verification report

Executed 20 October 2026. Runtime: Linux, Node v24.19.0; Chrome cloud browser.
The application targets Node 22+, uses built-in Node modules only, and the Windows
launcher enforces that minimum. A Node 22 binary and a Windows machine were not
available here, so their direct execution is not claimed.

## Automated server checks: 11 passed, 0 failed, 0 skipped

Run `node --test tests/server.test.js` from the project directory. Tests create
and clean up temporary synthetic fixtures; they do not use your configured video
folder. FFmpeg/FFprobe were available for this run, including H.264/AAC codecs.

1. Config validation, private IPv4 boundary cases, invalid Host syntax, defaults
   and one compatible encoder when LAN is on.
2. Localhost remains unprotected with LAN off, private/public Hosts are rejected,
   hostile Origins and cross-site requests rejected, actual remote IP checked,
   POST rejected, unlisted source/config/traversal routes blocked.
3. PIN page and protected APIs, wrong PIN, header-only correct login, HttpOnly /
   SameSite=Strict / 12-hour cookie, altered cookies, IP binding and expired
   sessions; spoofed localhost Host cannot bypass PIN. PIN absent from logs.
4. Five incorrect attempts produce a 5-minute per-IP lockout; another IP still
   works; the correct PIN is accepted after the simulated lockout expires.
5. Folder discovery, nonvideo filtering, exact/suffix/invalid/multipart ranges,
   Content-Range/MIME, HEAD and empty files. Original synthetic video hash unchanged.
6. Symlink skipping and denial of a file replaced by an out-of-root symlink.
7. Authenticated LAN info, direct byte-range playback, MP4/MKV JPEG thumbnails,
   concurrent thumbnail deduplication and two simultaneous compatible requests:
   one succeeds, one gets 503. A real 1920x1080 source converts to H.264/AAC MP4;
   FFprobe verifies output width <=1280 and height <=720.
8. Real TCP listeners bind 127.0.0.1 with LAN off and 0.0.0.0 with LAN on. A private
   Host needs a PIN/session over the socket; a non-private Host is denied.
9. CLI startup exits with a clear explanation when LAN PIN is empty.
10. Startup prints private LAN URL(s), plain phone instructions and no PIN.
11. A cancelled LAN conversion is immediately replaced with a seek stream without
    allowing more than one active compatible encoder.

`node --check server.js` and `node --check public/app.js` passed.

## Browser checks performed

- Actual H.264 MP4 direct playback and FFmpeg compatible playback decoded in
  Chrome: readyState=4, currentTime advancing, no media error. Compatible source
  URL includes a seek offset; a buffered range is present. No application errors
  were present in the inspected browser error logs.
- Real MP4/MKV thumbnail images loaded at 480x270. Lazy duration chips appeared.
- Global search (including zero matches), grid/list view, favorites and in-progress
  navigation; continue-watching row appeared after partially watching a longer
  synthetic clip. Resume/progress remain in localStorage.
- Custom speed, repeat, fit and sleep dropdowns respond to selection. Speed and
  light theme persist across reload. Reset restores defaults while preserving
  favorites and history.
- SRT file loaded into a showing text track. PNG screenshot export downloaded a
  real browser-generated file.
- Fullscreen controls became `controls-hidden` after inactivity; keyboard input
  restored access. Buffered ranges were present. Fullscreen exit worked.
- Settings Tab/Shift+Tab explicitly wrap between first and last controls. Esc
  closes; the `/` shortcut focuses search. Native modal behavior remains in place.
- 390px mobile controls share one y-coordinate: prev/play/next and speed/CC/settings/
  fullscreen. Every measured control was 44px high/wide (speed was 60x44).
  Settings switches were 48x44. No horizontal content overflow at 390px.
- Tablet 900px: sticky sidebar is 88px collapsed, 232px expanded; neither state
  produced horizontal overflow. Desktop/sidebar and mobile presentations reviewed.
- No native `<select>` elements remain. Checkboxes use custom switch appearance.
  All icons come from the same 24px, 1.75-stroke SVG family.
- Computed visible text had no size under 12px on mobile/settings. The token system
  enforces 12px minimum everywhere and 13px card metadata. Text token contrast:
  dark muted/panel 9.32:1, muted/raised 7.73:1; light muted/panel 7.56:1,
  muted/raised 6.25:1; accent/panel 9.35:1 dark and 6.68:1 light. Opaque/translucent
  surfaces retain high contrast; automated pixel-by-pixel contrast auditing of
  every changing video-derived background was not performed.
- Reduced-motion media rules turn animations/transitions off. Ambient sampling is
  gated by playback, visibility and settings; existing lightweight 48x27 sampling
  and optional glass are preserved.

## Screenshot evidence

Open `qa-evidence/index.html` offline. There are 16 individual before/after JPEGs:
1440x1000 desktop and 390x844 mobile, for empty library, library, player and settings.
These are real browser renders with synthetic test videos, not image mockups.
A same-origin iframe provided exact CSS viewport widths. The 1440px iframe was
rendered at 80% to fit the cloud browser and its capture was cropped/resampled to
1440px; mobile was captured at 1:1. Scrollbars consume their normal layout space.
The baseline uses the original 8-second clips; a longer test clip was also used
in updated captures to verify progress/fullscreen behavior. None of these
synthetic videos or the QA adapter is included in the runtime package.

## Limits / checks not available

- No physical Android/iPhone, second PC, real home Wi-Fi, Windows Defender dialog,
  Windows .bat execution or Node 22 binary was available. LAN authentication,
  socket binding, byte-range transfer, MIME and conversion were tested through
  real local TCP and controlled peer/Host simulations, not through a real router.
- Physical touch, Safari/iOS codec behavior and OS-level PiP/fullscreen permissions
  vary and were not verified. These APIs report unavailable features gracefully.
- Sleep-timer configuration/reset was checked; the full 15/30/60-minute periods
  were not elapsed. No exhaustive test of every corrupt/rare codec was attempted.
- Seek tooltip and reduced-motion rules were code-reviewed; native pointer hover,
  touchscreen gestures and an OS reduced-motion setting were not exhaustively
  automated in the provided browser API.
- No runtime dependency installation or changes to Windows networking/firewall
  settings were made. Your real D: drive and videos were not accessible here.

## Safety and scope

LAN is OFF in the delivered config and lanPin is empty. Runtime LAN mode clamps
compatible conversion to one encoder, even if the configured default remains 2.
The PIN is submitted in a same-origin request header, not a URL, and not logged.
The connection is intentionally plain HTTP per the requested local-only design;
use trusted home Wi-Fi only and never port-forward. The server has no video write,
rename, upload or delete operation. FFmpeg outputs only to a stream or app-owned
thumbnail cache. Cookies/sessions remain in memory and expire after 12 hours.

## 2.1 overlay update — additional browser verification

- The bottom seek/time/transport/settings panel now overlays the actual video
  surface in normal mode as well as fullscreen; there is no separate bottom
  playback panel after a video is selected. Title/actions overlay its top edge.
- In normal mode, a real playing clip reached `controls-hidden` after idle time
  without entering fullscreen. Pausing restored opacity=1 and the controls
  stayed visible. Settings remained accessible and modal behavior was retained.
- On a 390px CSS viewport, the overlay deck fit fully inside the video surface
  (screen y=226..425.125; deck y=321.125..425.125). No horizontal overflow.
  Seven visible transport controls retained 44px target height; speed was 60x44.
- The phone speed menu fit inside the video (y=234.125..369.125), could scroll,
  and selecting 2x set the real HTMLVideoElement playbackRate to 2.
- First-touch wake logic and held-slider handling were code-reviewed; physical
  touch behavior was not tested. A mouse move wakes controls; a subsequent
  mouse click still toggles pause as expected. Buffering/errors/menus/dialogs
  and keyboard focus suspend idle hiding.
- `node --check public/app.js` passed. Server/config/auth/streaming code was
  unchanged; the 11 passing server integration results above remain applicable.
- Current screenshots: overlay-desktop.jpg and overlay-mobile.jpg. The older
  16 before/after screenshots document the previous 2.0 refinement pass.

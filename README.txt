FRAME — LOCAL VIDEO PLAYER 2.3
==============================
Node.js 22 or newer. Zero npm/runtime package dependencies.
Your existing FFmpeg/FFprobe executables provide thumbnails, metadata and optional
compatible playback. No Python, npm install, account or external assets needed.

START ON YOUR COMPUTER
1. Extract the ZIP into a regular folder (do not run it inside the ZIP).
2. Double-click START_PLAYER.bat. Keep the terminal window open.
3. The browser opens http://localhost:8000. If that port is occupied, the server
   tries the next port and prints its actual URL.
4. Videos and subfolders appear automatically; discovery refreshes every 15 s.
5. Press Ctrl+C in the terminal to stop. No user videos are deleted or modified.
Command-line alternative: node server.js
Do not use python -m http.server: discovery, authentication and streaming need Node.

DEFAULT CONFIGURATION
videoFolder: D:\You Tube downladed Videos\Videos
toolsFolder: D:\You Tube downladed Videos\ffmpeg
lanAccess: false
lanPin: ""
maxCompatibleStreams: 2
includeSubfolders: true
logRequests: true
port: 8000

Edit config.json with Notepad, then restart. JSON folder paths use doubled
backslashes. The tools folder must contain ffmpeg.exe and ffprobe.exe. The app
folder may be anywhere. Back up config.json when upgrading and keep your own
folder paths. The supplied ZIP always defaults to LAN OFF and an empty PIN.

PHONE / OTHER PC ACCESS ON THE SAME HOME WI-FI (OPTIONAL)
1. In config.json set "lanAccess": true and choose a PIN, for example:
   "lanPin": "672914"
   This is an example; choose your own. A PIN must be a STRING of 4+ digits.
2. Leave "maxCompatibleStreams": 2. LAN mode automatically lowers the effective
   compatible-stream limit to ONE encoder, including local requests. Direct
   playback does not use an encoder slot.
3. Restart START_PLAYER.bat. Startup refuses LAN mode if the PIN is invalid.
4. If Windows Defender Firewall asks, allow PRIVATE networks only. Do not allow
   Public networks. If you previously blocked Node, review its Private-network
   rule in Windows Defender Firewall rather than disabling the firewall.
5. The terminal prints LAN URLs such as http://192.168.1.25:8000. On your phone,
   join the same trusted home Wi-Fi and open one of those URLs in the browser.
   Do not enter localhost on the phone: that would mean the phone itself.
6. Enter your configured PIN. A random HttpOnly, SameSite=Strict session cookie
   remembers access for 12 hours. Sessions stay in memory and expire on restart.
   Sessions are tied to the client's IP; a changed address requires another PIN.
7. Five incorrect PINs lock that client IP for 5 minutes. Other clients are not
   locked. The terminal logs each new LAN client. START_PLAYER.bat displays the current
   PIN once at startup when LAN is enabled. Request logs do not include PINs.
8. The sidebar shows LAN: on/off. To disable LAN, set lanAccess=false and restart.

SECURITY / FIREWALL NOTE
LAN mode uses PLAIN HTTP: PIN, cookie and video traffic are not encrypted. Use
ONLY on a trusted home network. NEVER expose this port to the internet, set up
router port-forwarding, or use it on an untrusted/shared/public network. Only
localhost and private IPv4 Host headers (10.*, 172.16–31.*, 192.168.*) are allowed.
Actual peer IP and Origin are checked too; spoofing Host: localhost does not
bypass the PIN. The server accepts GET/HEAD only and skips symlinks. Authentication
is the only session action; there are no upload/delete/rename video endpoints.

If the phone cannot connect: keep the computer awake and the server open; check
both devices are on the same Wi-Fi, the correct current IPv4 URL/port, Windows
Private-network firewall permission, and that guest/AP isolation is not enabled.
Run ipconfig on the computer if automatic interface enumeration is unavailable.
No QR code, cloud relay or internet connection is required.

PLAYBACK / FEATURES
- Real, cached FFmpeg thumbnails, lazy duration chips, search and sorting.
- Grid/list view, favorites, in-progress filter, continue-watching row, resume.
- Play/pause, seek with buffered ranges and hover time, previous/next.
- Speed 0.5x–2x, volume/mute, shuffle, repeat one/all, autoplay, sleep timer.
- In-video overlay controls (hide after 3 s while playing in normal or fullscreen;
  move/tap/key to show; stay visible while paused), picture in
  picture where supported, PNG screenshot export and external SRT/VTT subtitles.
- Brightness, contrast, fit/fill, glass panels, lightweight video-reactive ambient
  lighting and an optional light theme. Appearance is remembered in the browser.
- Accessible custom dropdowns, SVG icons, focus rings, modal focus trapping/Esc.

DIRECT VS COMPATIBLE PLAYBACK
Direct mode preserves original quality, including 1080p/4K. Browser support for
MKV, HEVC, AVI and audio codecs varies. Use Try compatible playback or Settings >
Compatible playback if a codec cannot play directly. Compatible playback converts
to H.264/AAC in fragmented MP4 while playing, capped at 1280x720 without upscaling.
It uses more CPU. First playback and seeking can take a few seconds. Seeking
starts a new conversion at the requested offset; the old encoder is stopped.
Original files are never overwritten. Compatible conversion itself is not an
HTTP byte-range file; seeking uses a new start offset. Direct files support byte
ranges, HEAD and correct video MIME types on both localhost and LAN.

Some mobile/HTTP browsers restrict PiP, fullscreen or downloading screenshots.
The player reports unavailable features. Mobile hides the software volume slider;
use hardware volume. External SRT/VTT timestamps are rebased after compatible
seeking. Embedded subtitles, multiple-audio-track selection, DRM and DVD menus are
not supported. Subtitle text is not translated. Language is the supplied file.

PERSISTENCE / PERFORMANCE
Favorites, progress and preferences stay in this browser for this host and port.
A phone, another browser or a different port has separate history/preferences.
Reset to defaults keeps history and favorites. Ambient lighting samples a tiny
48x27 frame up to 4 times/second and stops while paused or hidden. Reduced motion
is respected. Real thumbnails are cached under .frame-cache/thumbnails; one
thumbnail is generated at a time. Duration requests are lazy (two at a time).
First thumbnail generation can take a little while. Deleting the app's thumbnail
cache while stopped is safe; it will rebuild. Do not delete your video folder.
Discovery lists at most 10,000 videos and skips unreadable subfolders/symlinks.

KEYBOARD
Space/K: play/pause; Left/Right: seek 5 s; J/L: seek 10 s; Up/Down: volume;
M: mute; F: fullscreen; P: picture in picture; N: next; /: focus global search.
Arrow keys, Home/End, Enter/Space and Escape work in custom dropdowns. Tab and
Shift+Tab stay inside open settings/shortcut dialogs. Esc closes the dialog.

LOGS
Terminal output includes timestamps, request/status, scans, playback, thumbnails,
FFprobe details, FFmpeg conversion progress and errors. CLOSED while seeking is
normal: browsers cancel old requests. FFmpeg progress is conversion progress,
not the viewer's play position. Set logRequests=false to hide HTTP request logs.
Logs are not saved to disk, and the PIN is never included in request logs.

TESTS AND REVIEW
Run: node --test tests/server.test.js   (or npm test, without npm install)
The tests use temporary synthetic files, never your configured user videos.
FFmpeg/FFprobe checks skip explicitly if tools are unavailable. On Windows put
the tools on PATH or set FFMPEG_PATH and FFPROBE_PATH to their full executable paths.
TEST_REPORT.md records the executed checks and limitations. CHANGELOG.md lists
all changed files. Open qa-evidence/index.html for 16 before/after screenshots
at 1440px desktop and 390px mobile, covering empty/library/player/settings.

WATCH LAYOUT UPDATE (2.2)
- Translucent sticky header with blur when Glass interface is enabled.
- Any video aspect ratio fits within a viewport-bounded player by default.
  Fit to screen preserves the whole frame; Fill intentionally crops it.
- Playback hides the permanent sidebar. Use the header menu to open navigation;
  Escape, the close button or clicking its backdrop dismisses it.
- Large desktops show an Up next column; smaller screens show it below.
- The header X stops playback and returns to the collection.
- Controls remain inside the video and hide after 3 seconds while playing.

UPDATING AN EXISTING COPY
Keep your existing config.json to retain video paths and LAN/PIN preferences.
For the 2.1 -> 2.2 interface update, replace only public/index.html, public/app.js
and public/style.css, then press Ctrl+F5 in your browser.
For a first installation, extract the complete ZIP and run START_PLAYER.bat.

THIS PACKAGE: LAN ENABLED
This requested configuration has lanAccess=true and maxCompatibleStreams=1.
Your six-digit PIN is in config.json. Start the server and use a printed LAN URL
on a second device connected to the same home Wi-Fi. Allow Windows Firewall
Private networks only. Stop the server and set lanAccess=false to disable LAN.

CHOOSE ANOTHER VIDEO FOLDER (2.3)
1. On the server computer, open http://localhost:8000 (use its actual port).
2. In the collection toolbar click Choose folder.
3. Click Browse folders on this computer to open the Windows folder picker,
   or paste a complete folder path and click Use this folder.
4. Default folder restores the configured YouTube folder immediately.
The configured default stays unchanged. Alternate selections last until server
restart; startup always uses videoFolder from config.json. Files are never
uploaded, moved, edited or deleted. Subfolders follow includeSubfolders.
The selected collection is shared with authenticated LAN viewers; their library
updates on the next 15-second refresh. LAN viewers cannot choose server folders.
When the folder changes, current playback stops and its progress is retained.
Windows native folder browsing uses built-in PowerShell/Windows Forms. If it is
blocked, paste the path instead. Other operating systems use the path field.

UPDATING 2.2 TO 2.3
Stop the running server. Replace server.js and public/index.html, public/app.js,
public/style.css from this update. Keep your existing config.json and
START_PLAYER.bat. Restart the server and press Ctrl+F5 in the browser.
FRAME_Folder_Update.zip contains only the four changed runtime files.

FILE-BASED WATCH HISTORY UPDATE
Watch history and resume positions now live in frame-history.json beside server.js.
The same file is used after a restart or a port change and by all authenticated
LAN viewers. Favorites and appearance preferences still belong to each browser.
Old browser history is imported on opening the updated player at its OLD host/port
in that browser. Browsers cannot read storage belonging to a different port.
Keep frame-history.json when updating or moving this app. Do not edit it while
running. Invalid existing history stops startup with an error instead of silently
replacing your data. Saves use atomic file replacement; failed saves show a notice
and retry. An abrupt power loss may lose the most recent unsaved seconds.
Only authenticated same-origin history POSTs are allowed; video files stay read-only.
The configured port is tried first, then nearby ports. If those are unavailable,
Windows selects a free port. The terminal and browser use the actual selected URL.

HISTORY RELIABILITY FIX
Multiple FRAME processes now coordinate history writes using frame-history.json.lock.
Each save merges the latest on-disk records, and history reads reflect other servers.
Older incoming records cannot replace newer saved positions. Abandoned locks from
terminated processes are recovered automatically. History also saves after a seek
and when the browser tab becomes hidden. Non-finite media duration cannot invalidate
an entire save batch. Continue watching still excludes positions at/below 5 seconds
and videos within 5 seconds of completion; those records remain in the history file.
Restart every older FRAME server after applying this update; old running code does
not pick up new files until restart. Keep history-store.js together with server.js.

FILE-BASED FAVORITES UPDATE
Favorites now live in frame-favorites.json beside server.js, shared across ports,
browsers and authenticated LAN devices. Appearance preferences remain per browser.
Existing browser favorites import when the updated player is opened on their old
host/port. Removed favorites keep a timestamped removal record so an old browser
cannot resurrect them. Saves use file locking and atomic replacement like history;
failed requests retry and show a notice. Other open players refresh favorites within
15 seconds. Keep both frame-favorites.json and frame-history.json when upgrading.
Restart old servers and refresh the browser after this update.

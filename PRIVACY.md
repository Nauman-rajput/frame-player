# Privacy

FRAME Local Video Player is designed to run completely locally on your computer or in your browser.

## Data Handled by the Application

- **Browser Mode (Static / GitHub Pages):** video files you select or drop are played locally via browser `blob:` URLs and are never uploaded. Watch history, favorites, and UI preferences stay in your browser's `localStorage`.
- **Local Server Mode:** watch history (`frame-history.json`), favorites (`frame-favorites.json`), and extracted thumbnails (`.frame-cache/`) are stored locally in the application directory. Original video files are never modified.
- **Authentication data:** when `lanAccess` is enabled, the server validates your configured `lanPin` and issues an in-memory session cookie.
- **Request logs:** when `logRequests` is `true`, request summaries are printed to server stdout. Set `logRequests` to `false` to disable them.

## Your Choices

- Keep `lanAccess` disabled unless you need access from another device on your trusted home network.
- Review [SECURITY.md](SECURITY.md) before enabling LAN access.
- Delete `frame-history.json`, `frame-favorites.json`, `.frame-cache/`, or browser site data at any time.

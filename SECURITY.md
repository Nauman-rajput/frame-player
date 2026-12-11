# Security Policy

FRAME Local Video Player takes security seriously. This document explains which versions receive security attention and how to report a vulnerability responsibly.

## Supported Versions

Security fixes are made against the latest version on the `main` branch.

| Version | Security updates |
| --- | --- |
| Latest `main` branch | Supported |
| Older revisions | Not guaranteed |

## Reporting a Vulnerability

**Do not report exploitable vulnerabilities in a public GitHub issue, discussion, or pull request.**

Use GitHub's **Report a vulnerability** option on the repository's Security tab to submit a private report when available, or contact the repository owner privately through their GitHub profile.

## Deployment Security Notes

- Keep `config.json`, `frame-history.json`, `frame-favorites.json`, and PINs out of Git.
- Keep `lanAccess` disabled unless needed on a trusted local network. When enabled, use a strong PIN (`lanPin` with 4+ digits) and never port-forward the server to the public internet.
- Folder switching controls are restricted to `localhost` with explicit same-origin headers; LAN clients can only browse and stream the configured library.
- Symlinks and path traversal outside `videoFolder` are rejected by the scanner and media endpoints.
- Keep Node.js, FFmpeg, and FFprobe up to date.

# Belle & Ken — Vow Ceremony RSVP

Single-file, Thai-first bilingual RSVP site for the Vow Ceremony, Saturday 27 Feb 2027 ("Between Day & Night").

- `index.html` — the whole site (HTML/CSS/JS, assets embedded). Open it directly or host it on any static host (GitHub Pages works).
- `apps-script/Code.gs` — Google Apps Script that receives each RSVP and writes it to the Google Sheet "BK VOW Guest RSVP".
- `apps-script/SETUP.md` — 5-minute setup for the Sheet connection (Thai).

## Connect to Google Sheet
1. Follow `apps-script/SETUP.md`, deploy as a Web app and copy the `/exec` URL.
2. `rsvpEndpoint` in `CONFIG` (index.html) is set to the deployed Apps Script `/exec` URL.

Until `rsvpEndpoint` is set the site runs in demo mode (answers stay in the browser only).

## Flow
Landing (Accept) → Step 1 of 2 guests → Step 2 of 2 contact → confirm → thank-you with Dress Code and downloadable PNGs (Save the Date, Dress Code, 1179×2556).

Fonts come from Adobe Fonts (Than, Fleur, Minion 3) and Google Fonts; add the production domain to the Adobe web project before launch.

Guest data is never stored in this repository.

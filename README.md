# Zion Streaming

The official website for Zion Streaming / Zion Media — a pro–Latter-day Saint media studio dedicated to bold truth, sacred history, prophecy, and the gathering of Israel.

**Live at:** [zionstreaming.com](https://www.zionstreaming.com)

## Stack

Static HTML, CSS, and SVG. No frameworks, no build step. Hosted on Vercel, with GitHub as source-of-truth and GoDaddy DNS pointing the domain.

## Structure

```
/
├── index.html                  Home
├── about/index.html            About / Team
├── shows/index.html            Podcasts hub
├── gatherings/index.html       Upcoming + past gatherings
├── resources/index.html        Study manuals + archive
├── contact/index.html          Contact info
├── privacy-policy.html         Privacy
├── terms-conditions.html       Terms
├── updates/index.html          Channel updates (see below)
├── live/index.html, live.css   The live broadcast page
├── vault/index.html            The Vault
├── 404.html                    Not found
├── styles.css                  Shared look for every page but home: colors, header, footer, panels
├── home-gather.css, .js        Home page only: its look, light/dark switch and menu
├── updates.css, updates-hero.css   Updates page only
├── site.js                     The menu button on phones
├── vercel.json                 /333 forwarding, caching and security headers
├── tools/stamp.py              Gives each .css and .js link a version (not deployed)
└── images/                     Logos and pictures
```

## Editing

Any text edit can be done directly on GitHub by clicking the pencil icon on the file. Vercel auto-deploys within 60 seconds of every commit.

- **After changing any .css or .js file, run `python tools/stamp.py` and commit the pages it updates.** Browsers keep these files for a year, so without a new version returning visitors see the old one.
- Pictures and audio are kept for 30 days. To replace one, give the new file a new name.
- The header and footer are the same HTML on every page except the home page, which has its own. Change one, change them all.
- The security policy in `vercel.json` is report-only: it blocks nothing. A new outside script, font, frame, picture or data address belongs in it, and `python tools/stamp.py --check` names any inline code it does not list yet.

## Channel updates (added 2026-12-24)

YouTube removed the Zion Media channel on December 24, 2026.

- `updates/index.html` is the status page: the headline, where to watch, the next broadcast, a timeline and the sign-up. `updates.js` and `updates.css` run it.
- The words on it come from the Zion Gathering database. The team posts them at theziongathering.com/updates-admin, and the page picks them up within a few minutes. Do not edit the timeline in the HTML: those lines only show if the database cannot be reached.
- `channel-notice.js` puts the notice band on every page and sends the old channel links to `/updates/`. When the channel is back, delete its script tag from each page.
- The home page section "Channel update" replaced "Latest dispatch". The old block is in the git history.

## Brand

- **Display type:** Archivo Black (Google Fonts)
- **Body type:** DM Sans (Google Fonts)
- **Color:** Black (`#060504`) and champagne gold (`#e2b55a`); the tokens are at the top of `styles.css`
- **Text:** nothing under 17px; anything tapped at least 44px tall

---

© 2026 Zion Streaming.

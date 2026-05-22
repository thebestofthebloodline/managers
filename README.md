# Managers

**Pump.fun · Solana · World Cup 2026** — a fan project tracking the 48 head coaches of the 2026 FIFA World Cup as a coordinated memecoin ecosystem on Solana.

The site is a single-file static HTML page. No build step, no framework, no dependencies — just open `index.html` in a browser and it works.

---

## What this is

- **48 manager coins** — one per nation, each launched on Pump.fun
- **$MANAGER hub token** — receives 50% of creator fees from every manager coin, auto-buy-and-burn
- **Live market data** — DexScreener API fetches market cap / volume / price for each coin
- **Live burn counter** — Solana RPC reads the SPL balance at the incinerator address
- **Complete fixture list** — all 72 group-stage matches of the 2026 World Cup, with each team's Trade button linking directly to its manager's pump.fun
- **Toggle view** — switch between Managers (default) and Schedule with one click

---

## Quick start

### 1. Run locally

```bash
# Option A — Python
python3 -m http.server 8080

# Option B — Node
npx serve .

# Option C — just double-click index.html in your file explorer
```

Then open http://localhost:8080

### 2. Deploy

The site is a single file. Drag-drop deploys:

- **Vercel** → `vercel --prod` from this folder
- **Netlify** → drag the `managers/` folder into Netlify's drop zone
- **GitHub Pages** → push and enable Pages on the root
- **Cloudflare Pages** → connect the repo, no build command

No build step. No framework. No environment variables required.

---

## How to configure

All editable config lives inside `index.html` in two places:

### A. The hub token

Search for `const HUB = {` (around line ~970). Fill in once $MANAGER mints on Pump.fun:

```js
const HUB = {
  ca: "33eum82LaAhtv5YkUq1BdwEviSErH5CnFxqVNLT5pump", // paste the mint address
  url: "",                                              // leave empty — pump.fun URL builds automatically
  image: "./assets/manager-logo.png",                   // see "Hub image" section below
  twitter: "https://x.com/yourhandle",                  // optional
  venues: {                                             // optional — appear only if filled
    mexc:   "",
    kucoin: "",
    bitget: "",
    bitrue: ""
  }
};
```

When `HUB.ca` is set:
- Contract becomes click-to-copy
- "Trade on Pump.fun" button activates
- Market cap / 24h volume / price fetch from DexScreener every refresh
- Burn counter fetches live SPL balance from Solana RPC
- DexScreener footer link auto-builds to the hub pair

### B. The 48 manager coins

Search for `const COACHES = [` (around line ~830). Each entry has an empty `ca:` field. Fill it as each coin launches:

```js
{n:"Carlo Ancelotti", c:"Brazil", code:"BR", flag:"🇧🇷", conf:"CONMEBOL", ca:"PASTE_MINT_HERE", url:""},
```

The Trade button on that manager's card (and on every match where Brazil plays) activates automatically.

### C. Hub image

Put the token image at `assets/manager-logo.png` (or any path you like) and point `HUB.image` to it.

- **Recommended size**: 600×600 minimum, square aspect ratio
- **Format**: PNG (transparent or solid), JPG also works
- **Optimization**: keep it under ~200 KB for fast loading

Before you set this, the site shows an elegant `$` placeholder so the layout stays balanced.

---

## Project structure

```
managers/
├── README.md                # this file
├── CLAUDE.md                # instructions for Claude Code
├── index.html               # the entire site (single file)
├── assets/
│   └── (put manager-logo.png here when ready)
└── scripts/
    └── audit.js             # data integrity checker — run after editing COACHES/MATCHES
```

---

## Running the audit

After editing data (adding a CA, changing a manager, etc.), run:

```bash
node scripts/audit.js
```

It verifies: 48 unique managers, 72 unique matches, all countries match between roster and fixtures, confederations balance correctly, no syntax errors. If something breaks, the audit will say what.

---

## Data sources

- **48 managers** — sourced May 2026 from Soccerphile + ESPN/Al Jazeera (Ghana update: Carlos Queiroz replaced Otto Addo, April 13 2026)
- **Group draw** — official FIFA draw, December 5 2025 (Washington, D.C.)
- **Fixture schedule** — official FIFA / Yahoo Sports schedule, all 72 group-stage matches
- **Burn address** — canonical Solana incinerator: `1nc1nerator11111111111111111111111111111111`

---

## Tech notes

- **No build step**: edit `index.html`, save, refresh browser
- **No frameworks**: vanilla JS, vanilla CSS, no React/Vue/jQuery
- **Single file**: all CSS, all JS, all data lives in `index.html`
- **No bundler, no node_modules** required to run or deploy
- **External calls**: only DexScreener API and Solana mainnet RPC (both have public CORS-enabled endpoints, no API key needed)
- **Browser support**: modern evergreen browsers (Chrome/Safari/Firefox/Edge). Uses `aspect-ratio`, `clamp()`, fetch, optional chaining

---

## Disclaimer

Managers is an independent fan project. Not affiliated with FIFA, the FIFA World Cup™, any national team, federation, manager, or Pump.fun. Information is not financial or legal advice. Digital tokens are highly risky; you may lose all funds you use to trade. Match schedule is unofficial and provided for convenience — confirm on FIFA.com.

Hub burn totals read the current SPL balance held at the canonical Solana incinerator address. The balance is independently verifiable on any Solana block explorer.

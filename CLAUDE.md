# Claude Code · Project Context

You are working on **Managers** — a single-file static HTML site for a Pump.fun memecoin ecosystem themed on the 48 head coaches at the 2026 FIFA World Cup. The user is launching the coins on Solana via Pump.fun.

## Architecture

**The entire site is `index.html`.** No build step, no framework, no dependencies. All CSS lives in one `<style>` block, all JS lives in one `<script>` block at the bottom. Data and logic share that script.

The page has these sections in order:

1. **Atmosphere** (fixed background SVG pitch + grain + drifting tactical arrows)
2. **Topbar** (brand mark + nav: Hub, Managers, Schedule, Sounds)
3. **Hero** (title + countdown to kick-off)
4. **Hub Token panel** — cream "dossier" card with:
   - Two-column header (image on left, ticker/description on right)
   - Contract address + "Trade on Pump.fun" CTA
   - Stats grid (market cap, 24h volume, price)
   - Total Burned counter (reads canonical Solana incinerator address)
   - Multi-exchange row (optional venues)
5. **View Switcher** (toggle pill: "Managers 48" / "Schedule 72")
6. **Roster pane** (default visible) — search + confederation filters + 48 dossier cards
7. **Schedule pane** (toggled visible) — day tabs + 72 match cards + knockout placeholders
8. **Stadium Sounds** — World Cup anthems player
9. **Footer** — links + comprehensive disclaimer

## Editable config (only these three places usually matter)

### `const HUB = { ... }` (~line 970)

The hub token configuration. Fill in `ca` when $MANAGER mints. Optionally `image`, `twitter`, and CEX venues.

### `const COACHES = [ ... ]` (~line 830)

The 48 managers. Each has empty `ca:` and `url:` fields. Fill the `ca` for each manager as their coin launches on Pump.fun. The `url` field can override the auto-generated pump.fun URL but should normally stay empty.

**Never modify the structure of the COACHES array** (don't add/remove fields, don't reorder them — they're alphabetical by country). Only edit `ca` and `url` values.

### `const MATCHES = [ ... ]` (~line 950)

The 72 World Cup 2026 group-stage matches. **Do not modify** unless FIFA reschedules a match. Format: `{d, t, g, m, a, b, v, city}` (date, time ET, group, matchday, team A, team B, venue, city).

## Hard rules

1. **Single file only.** Do not split into multiple JS/CSS files. The entire deployable artifact is `index.html`.

2. **Country names must match across COACHES and MATCHES.** If you ever edit MATCHES, country strings (`a`, `b`) must exactly match `COACHES[i].c`. Run `node scripts/audit.js` after any edit.

3. **The CA validation is "non-empty string"**, nothing more. Don't add CA regex validation — Solana addresses are base58 and the user might have malformed ones during testing. Just trust the input.

4. **Preserve the visual identity.** The aesthetic is editorial/dossier:
   - Deep charcoal background (#0b0b0d) with the pitch SVG
   - Cream "scouting report" cards (#f1ead9)
   - Editorial serif headlines (Fraunces), DM Sans body, JetBrains Mono numbers/CA
   - Gold accent (#c9a35f), pitch green (#4d6b3e) for trade buttons
   - Ten card-art patterns (rays, topo, halftone, formation, compass, orbit, mesh, stars, stripes, waves) cycled by index
   
   **Do not introduce new colors or fonts without explicit instruction.** Do not add framework dependencies.

5. **External calls** are limited to:
   - `https://api.dexscreener.com/latest/dex/tokens/{ca}` — token market data
   - `https://api.mainnet-beta.solana.com` — Solana RPC for burn counter
   
   Don't add more. Both are free, public, and CORS-friendly.

6. **No build step**. The site must always work via "open index.html in browser" or "serve the folder as static". No transpilation, no bundling.

## Common edits

### Add the hub token CA at launch

In `const HUB`, set `ca: "the_mint_address"`. The Trade button, stats, burn counter, and footer DexScreener link all activate automatically.

### Add a manager's CA

Find the manager's entry in `COACHES` by country name and set `ca: "..."`. The Trade button on their card AND on every match they play in activates automatically. No other changes needed.

### Replace the placeholder image

Drop a square image (600x600+ recommended) into `assets/`. Set `HUB.image = "./assets/your-file.png"`. The `$` placeholder hides and the real image shows.

### Adjust schedule (only if FIFA reschedules)

Edit the relevant MATCH entry's `d` (YYYY-MM-DD) or `t` (e.g. "3:00 PM ET"). Run audit after.

### Add a venue to the hub multi-exchange row

In `HUB.venues`, fill the URL: `mexc: "https://www.mexc.com/exchange/MANAGER_USDT"`. The pill appears automatically. Only Pump.fun shows by default.

## Testing

```bash
# Serve locally
python3 -m http.server 8080
# or
npx serve .

# Audit data integrity
node scripts/audit.js
```

The audit script verifies:
- 48 unique managers across `COACHES`
- 72 group-stage matches across `MATCHES`
- All match countries exist in `COACHES`
- Each group has 4 teams and 6 matches
- Each team plays exactly 3 group games
- Confederation distribution: UEFA 16, CAF 10, AFC 9, CONMEBOL 6, CONCACAF 6, OFC 1
- HTML tag balance + JS syntax validity

If audit fails, fix before committing.

## What the user cares about

- **Fast iteration**: he wants to launch and add CAs as coins go live. Don't ask for unnecessary clarification — if he says "add the CA for Mexico", just edit `COACHES` and confirm.
- **Direct, blunt honesty**: if something he asks for is a bad idea (e.g. breaking the single-file constraint, adding heavyweight dependencies), say so directly. He prefers it.
- **No babying about disclaimers**: the legal disclaimer is already in the footer. Don't repeat it in conversation.

## Don'ts

- Don't suggest migrating to React / Next.js / Vite. The single-file constraint is a feature, not a limitation.
- Don't add analytics, tracking pixels, or third-party scripts beyond DexScreener + Solana RPC.
- Don't modify the disclaimer text without explicit instruction.
- Don't fabricate "improvements" the user didn't ask for. Make the requested change, audit, and stop.

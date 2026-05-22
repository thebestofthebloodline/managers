### 2026-05-22 — Hid footer links instead of giving them placeholder URLs
- **Mistake:** User reported links scrolling to top (href="#"). I hid them with display:none instead of giving them real placeholder destinations.
- **Learned:** The user wants all UI elements visible and functional. When a URL isn't configured yet, point to a sensible placeholder, don't hide the element.
- **Rule:** Never hide UI elements the user expects to see. Use placeholder URLs for unconfigured links.

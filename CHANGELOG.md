# Changelog

## v1.1.0 — 2026-12-15

### New
- **Settings page** (right-click the icon → Options, or "Settings" in the popup): manage paused sites, add or remove them by hand.
- **My blocked domains**: block any extra domain (and its subdomains) on top of the built-in list.
- **Backup**: export and import your settings as a JSON file.
- **Keyboard shortcut** `Alt+Shift+P` pauses or resumes Lily Block on the current site.
- Popup shows an all-time "ad boxes hidden" counter and the version number.
- More YouTube ad panels hidden (companion and display ads).
- `tests.js` checks the rule list, the manifest and the domain helpers (`node tests.js`).

### Fixed
- YouTube: the video stayed **muted after an ad** was fast-forwarded. It is now unmuted again (only if Lily Block muted it).
- Pausing `example.com` also pauses `news.example.com` in the network rules, but the popup said "Pause on this site" there. The popup now shows "Resume" and which entry paused it, and resuming removes that entry.
- On a paused site, ads inside iframes were still hidden by the cosmetic filter. Frames now follow the top page's pause setting.
- The per-tab blocked counter counted the pause rule itself as a block on paused sites.
- Ad boxes injected after page load (infinite scroll, lazy slots) were never counted.
- Badge colour was lost after a browser restart.
- The "Pause on this site" button was enabled on `chrome://` and other non-web pages.

## v1.0.0
- First release: ~130 blocked ad/tracking networks, cosmetic hiding, YouTube ad skipping, popup with on/off and per-site pause.

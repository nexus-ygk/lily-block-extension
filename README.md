# Lily Block

A lightweight Manifest V3 ad and tracker blocker for Chrome, Edge, Brave and Opera, by w8eyzzz.

**Download:** [latest release](https://github.com/nexus-ygk/lily-block-extension/releases/latest) → *Source code (zip)*.

## Features
- Blocks ~130 ad and tracking networks (Google Ads/DoubleClick, Amazon, Criteo, Taboola, Outbrain, Hotjar and more) with Chrome's built-in declarativeNetRequest, so it's fast and private.
- Hides leftover ad boxes on pages, including ones that load later.
- Skips or fast-forwards YouTube video ads (and unmutes the video afterwards) and hides YouTube ad panels.
- Popup: blocked count for the tab, all-time hidden-ads counter, global on/off, and "Pause on this site" (subdomain-aware).
- Settings page: manage paused sites, add your own blocked domains, export/import your settings.
- Shortcut: `Alt+Shift+P` pauses/resumes the current site (change it at `chrome://extensions/shortcuts`).
- No accounts, no servers, no data leaves your browser.

## Install
1. Go to [Releases](https://github.com/nexus-ygk/lily-block-extension/releases/latest) and download **Source code (zip)**, then unzip it (or clone this repo).
2. Open `chrome://extensions` (Brave: `brave://extensions`, Edge: `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and pick the unzipped folder (the one with `manifest.json`).
4. Pin Lily Block from the puzzle-piece menu.

To update, download the new zip, replace the folder, and click the reload icon on the extension card.

## Development
```
node tests.js
```
Checks the rule list, the manifest and the domain helpers.

See [CHANGELOG.md](CHANGELOG.md) for what changed.

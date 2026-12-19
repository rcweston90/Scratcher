<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/header-dark.png">
    <img alt="Scratcher" src="docs/header-light.png" width="440">
  </picture>
</p>

Plain text pads that slide out in your browser's side panel, next to whatever page you're on. Made for [Dia](https://www.diabrowser.com), and works in Chrome and other Chromium browsers too.

![Scratcher demo](docs/scratcher-demo.gif)

[Watch the demo as MP4](docs/scratcher-demo.mp4)

## What it does

- **Opens beside the page.** Click the toolbar button, or press ⌥⇧D (Alt+Shift+D) to open and close it
- **Keeps several pads.** Click + for a new pad, double-click a tab to rename it, × to close it (with Undo). Unnamed pads take their name from the first line
- **Follows you between computers.** Pads sync through your browser's own sync, so they show up wherever you're signed in
- **Takes text from anywhere.** Type, paste, or drag text and text files in. Or select text on any page, right-click and choose Send to Scratcher, and it lands in the open pad
- **Cleans up pastes.** Removes stray spaces, invisible characters and extra blank lines. ⌘⇧V pastes exactly as copied
- **Counts as you go.** Words and characters, including what you've selected
- **Reads aloud.** Reads the selection, or everything if nothing is selected
- **Saves as you type.** Reopens right where you left off, in the pad you had open

## Shortcuts

| Action | Mac | Windows / Linux |
|---|---|---|
| Open or close the panel | ⌥⇧D | Alt+Shift+D |
| Read aloud / stop | ⌘⇧L, Esc to stop | Ctrl+Shift+L |
| Copy all (or the selection) | ⌘⇧↩ | Ctrl+Shift+Enter |
| Clear (with Undo) | ⌘⇧⌫ | Ctrl+Shift+Backspace |
| Paste without cleanup | ⌘⇧V | Ctrl+Shift+V |
| Next or previous pad (with a tab focused) | ← → | ← → |
| Rename or close the focused tab | F2, Delete | F2, Delete |

Change the open shortcut at `dia://extensions/shortcuts` (or `chrome://extensions/shortcuts`).

## Install

1. Download or clone this repo.
2. Open `dia://extensions` (or `chrome://extensions`) and turn on Developer mode.
3. Click Load unpacked and choose this folder.
4. Pin Scratcher to the toolbar.

To update, pull the latest and click the reload arrow on Scratcher's card.

## Sync

Scratcher saves pads in the browser's extension sync storage (`chrome.storage.sync`). With the browser signed in and sync on, the browser carries them to your other computers. There's no Scratcher server.

The bar shows where sync stands. Click it for details: when this computer last synced, when a change last arrived from another computer, and which computers share your pads.

| Bar shows | Meaning |
|---|---|
| Synced | Saved to Chrome sync, and at least one other computer used these pads in the last 30 days |
| Synced here | Saved to Chrome sync, but no other computer has picked the pads up yet |
| Syncing… | Recent edits go out a couple of seconds after you stop typing |
| Sync paused | Chrome's write limit was reached; sync starts again on its own |
| Not syncing | This pad is too big to sync, or the last sync failed (the details say which) |
| Sync off | This browser has no extension sync storage |

To share pads between computers, both need Scratcher from the [Chrome Web Store](https://chromewebstore.google.com/detail/scratcher/fmkggpannfhjonhepdbffnobbmndgocd), Chrome signed in to the same account, and Extensions turned on in Chrome's sync settings. An unpacked copy only syncs with installs that have the same extension ID; see [Developing](#developing).

- Chrome sync gives an extension about 100 KB in all, so pads sync in tab order until that's used. A pad that doesn't fit shows **Not syncing** and stays on the computer where it was written; it syncs again once it's small enough.
- If the same pad is edited on two computers before they catch up, nothing is lost: one version keeps the pad and the other becomes a "(copy)" pad.
- Changes go out a couple of seconds after you stop typing, to stay inside Chrome's write limits.
- Dia and other Chromium browsers may not sync extension storage. Scratcher works the same there; pads just stay on that computer.

## Privacy

Permissions are side panel, storage and the right-click menu. Scratcher can't read the pages you visit; it only gets text you send to it. Your text is kept in the browser and synced only by the browser's own sync. Scratcher makes no network requests. Full [privacy policy](https://rcweston90.github.io/Scratcher/privacy.html) (source in [PRIVACY.md](PRIVACY.md); the page is served by GitHub Pages from the `gh-pages` branch, so update both together).

## Developing

Chrome gives an unpacked copy its own extension ID, and sync storage belongs to one ID, so an unpacked copy doesn't share pads with the store install. To give it the store's ID (`fmkggpannfhjonhepdbffnobbmndgocd`):

1. In the [Developer Dashboard](https://chrome.google.com/webstore/devconsole), open Scratcher, then **Package**, then **View public key**.
2. Paste the key into `scripts/store-public-key.txt`. It's a public key, so it's safe to commit. Never commit a private key (`.pem`).
3. Run `scripts/build-dev.sh`. It checks that the key gives the store ID and writes `dist/scratcher-dev/`.
4. Load `dist/scratcher-dev/` with Load unpacked. Its card on the extensions page shows the store ID.

Chrome runs one copy per ID, so remove the store install on that computer first. Removing it deletes that computer's local copy of the pads; anything that synced comes back from your account.

`scripts/build-store-zip.sh` builds the store upload. It leaves the key out; the store sets the ID itself.

## Tests

```
node --test test/*.test.js
```

The sync tests run two and three simulated computers against Chrome sync's quotas, including offline edits.

## Credit

Saving approach adapted from [NewTabPad](https://github.com/s-wool/NewTabPad) by Norikazu Kato. MIT licensed, see [LICENSE](LICENSE).

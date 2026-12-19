# Scratcher privacy policy

Last updated: December 19, 2026

This policy is also published as a web page at https://rcweston90.github.io/Scratcher/privacy.html. The two say the same thing.

Scratcher is a text pad that lives in your browser's side panel. This page explains what it does with your information.

## What Scratcher stores

- **The text in your pads**, which you type, paste, drop in, or send from a page with the right-click menu, and the names you give your pads.
- **Where you left off**, such as which pad is open, the scroll position and the cursor, so the panel reopens in the same place.

Everything is saved in your browser's extension storage on your computer (`chrome.storage.local`).

## Sync between your computers

From version 0.6.0, Scratcher also saves your pads to your browser's own sync storage (`chrome.storage.sync`). If you're signed in to your browser with sync turned on, your browser syncs that storage to your account with the browser maker (for Chrome, your Google Account), and from there to the other computers where you're signed in. That's how your pads show up on your other computers.

- This sync is done entirely by your browser, under its own privacy policy. Scratcher doesn't run a server and never sends your text to the developer.
- If your browser isn't signed in, sync is turned off, or extension syncing is turned off in your browser's sync settings, your pads stay on this computer only. Some Chromium browsers don't offer sync at all.
- Chrome sync holds about 100 KB for all of Scratcher's pads. A pad that doesn't fit is marked "Not syncing" and stays on the computer where it was written.
- From version 0.6.1, each computer also saves a small entry to that sync storage: a random ID that Scratcher makes up for the computer, its operating system name (for example "macOS"), and when it last synced. Scratcher uses these only to show you which of your computers share your pads. Entries for computers not seen for 90 days are removed.

## What Scratcher doesn't do

- It doesn't send your text or any other data to the developer or to any server. Scratcher itself makes no network requests.
- It can't read the pages you visit. It only gets text you choose to send it, by selecting text and choosing Send to Scratcher.
- It doesn't use analytics, ads, tracking or cookies.
- It doesn't sell, share or transfer your data to anyone, and doesn't use it for any purpose other than showing your pads to you.

## Read aloud

Read aloud uses the speech voices your browser provides. Some browsers offer online voices that send the text being spoken to the browser maker's speech service. That's handled by your browser under its own privacy policy, not by Scratcher.

## Copy and paste

Copy puts your text on the clipboard only when you click Copy or use its shortcut. Scratcher only sees what's on your clipboard when you paste into a pad.

## Deleting your data

Click Clear to empty a pad, or close a pad to delete it. Closing a pad also removes it from sync and from your other computers. Removing Scratcher from your browser deletes what it stored on that computer; your browser's sync settings let you clear synced extension data from your account.

## Permissions

- **Side panel**: shows the pads beside the page you're on.
- **Storage**: saves your pads on your computer and in your browser's sync storage.
- **Context menus**: adds Send to Scratcher to the right-click menu for selected text.

## Changes to this policy

If Scratcher starts handling your data differently, this page will be updated and the date at the top will change.

## Contact

Questions about this policy: open an issue at https://github.com/rcweston90/scratcher/issues.

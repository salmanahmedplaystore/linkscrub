# LinkScrub — Copy Clean Links

A free Chrome extension that removes tracking parameters from links
before you share them. Copy a link from Facebook, Google, an ad, or a
newsletter and it usually carries tags like `utm_source`, `fbclid`, or
`gclid`. LinkScrub strips those and puts the clean link on your
clipboard.

**[➕ Add to Chrome — Free](https://chromewebstore.google.com/detail/linkscrub-%E2%80%94-copy-clean-li/hnpidbghgdoplaibdijkdbcbpkdomfbh)** ·
**[🌐 LinkScrub page](https://aqtechtools.com/linkscrub)** ·
**[More free tools by AQ Tech Tools](https://aqtechtools.com/)**

> **Live on the Chrome Web Store.** Install LinkScrub free from the
> official listing above — no account, no subscription. Installing
> from source (developer mode) is also possible; see the steps near
> the bottom of this README.


## How it works

- **Toolbar popup** — click the LinkScrub icon to see the current page
  link, the cleaned link, and exactly which tracking parameters were
  removed. One click copies the clean link.
- **Right-click any link** → **Copy clean link**
- **Right-click a page** → **Copy clean page link**

## What gets removed

All `utm_*` tags, plus `fbclid`, `gclid`, `dclid`, `gbraid`, `wbraid`,
`msclkid`, `mc_cid`, `mc_eid`, `igshid`, `ttclid`, `twclid`,
`li_fat_id`, `_hsenc`, `_hsmi`, `vero_id`, `rb_clickid`, and `s_cid` —
the tracking tags added by social networks, ad platforms, and email
newsletters.

## What stays

Everything the page actually needs. Functional parameters like `id`,
`q`, `page`, and `ref` are kept, the `#section` part of the link is
kept, and kept parameters are preserved byte-for-byte. LinkScrub only
removes known trackers — it never guesses.

Example:

```
https://shop.example.com/item/9?color=red&fbclid=IwAR123&utm_source=facebook#reviews
→ https://shop.example.com/item/9?color=red#reviews
```

## Privacy

100% local. No network requests, no analytics, no accounts, no stored
history. LinkScrub requests no access to all websites and injects
nothing into pages — it only reads the link you point it at, cleans it
in your browser, and writes it to your clipboard. See
[PRIVACY.md](extension/PRIVACY.md).

Sharing links is only half of not leaking data. If you share your
*screen* on calls, read our guide:
**[How to hide sensitive information while screen sharing](https://aqtechtools.com/blog/hide-sensitive-information-screen-sharing)**
— and if you want that protection automatic on every call, see
**[CallBlur on Gumroad](https://ahmedverse3227.gumroad.com/l/callblur)**.

## Install from source (developer mode)

1. Clone or download this repository.
2. Generate the PNG icons (they are kept as text in this repo):
   `node tools/make-icons.mjs`
3. Open `chrome://extensions` (Edge: `edge://extensions`,
   Brave: `brave://extensions`).
4. Turn on **Developer mode**.
5. Click **Load unpacked** and select the `extension/` folder
   (the one containing `manifest.json`).

## Development

The cleaning logic lives in [`extension/clean.js`](extension/clean.js)
and is shared by the popup and the background service worker.
Unit tests (49 cases: every tracker, functional params, hashes,
encoded values, duplicates, case variations, invalid URLs):

```bash
node tests/run-tests.js
```

## Permissions, in plain words

| Permission | Why |
|---|---|
| `activeTab` | Read the current tab's URL when you click the toolbar icon |
| `contextMenus` | Add the "Copy clean link" right-click items |
| `clipboardWrite` | Put the cleaned link on your clipboard |
| `offscreen` | Hidden helper Chrome requires for clipboard writes from the menu |

No host permissions. No content scripts. No remote code.

## License

[MIT](LICENSE) — free to use, share, and modify.

---

Made by **[AQ Tech Tools](https://aqtechtools.com/)** — free, private,
browser-based tools that respect your data.

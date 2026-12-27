# tashsite

The website for [Tash](https://github.com/nypryt/Tash), a terminal dashboard by Nypr Studioz.

**Live:** https://tashsite.pages.dev

## Features

- **Downloads** that detect your OS and processor, with Stable, Preview, Old and Ancient releases
- **Setup popup** with steps for the file you picked, plus a Termux guide for Android
- **Live demo**: the real Tash UI compiled to WebAssembly, running in xterm.js
- **Wiki and release notes** pulled straight from GitHub
- **Visitor map** with opt-in pins, notes and reporting
- **Floating windows** you can drag, resize, pin, minimise and take to other pages
- A few secrets. Go find them.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Main page |
| `404.html` | Not-found page |
| `theme.css` | Blocky styling |
| `releases.js` | Release tabs |
| `popup.js` | Setup popup |
| `effect.js`, `demo.html` | Terminal demo |
| `map.js`, `functions/api/pins.js` | Visitor map and its storage |
| `windows.js` | Window controls |
| `secrets.js` | Shh |
| `tash.wasm`, `tash-preview.wasm`, `wasm_exec.js` | Compiled Tash |
| `build-demo.sh`, `demo-main.go.txt` | Rebuild the demo |

## Run locally

```sh
npx wrangler pages dev . --kv PINS --binding SALT=local-test
```

Opening `index.html` directly from disk won't work, because the page needs a web server.

## Deploy

Pushes are deployed by Cloudflare Pages. The visitor map also needs:

1. A KV namespace bound to the project as `PINS`
2. A secret called `SALT` containing long random text

Redeploy after adding either one.

## Updating the demo

The demo does **not** update when Tash changes. With Git and Go installed, run:

```sh
sh build-demo.sh
```

It builds `main` into `tash.wasm` and `preview` into `tash-preview.wasm`. Commit both, along with `wasm_exec.js`.

## Map moderation

Visitor names and notes are public. A note reported from three different networks is hidden. To remove a pin completely, delete its key in the KV namespace.

## Privacy

Pins are opt-in. Locations are rounded to whole degrees (roughly 100 km), and IP addresses are only stored as salted hashes inside storage keys.

# Shorthand: technical documentation
[![en](https://img.shields.io/badge/lang-en-red.svg)](TECHNICAL.md) [![pt-br](https://img.shields.io/badge/lang-pt--br-green.svg)](TECHNICAL.pt-br.md)

[Back to README](../README.md)

## Requirements

Node, the version used by `.github/workflows/pages.yml`. No server: progress is stored in the browser.

## Run, test and build

```bash
cd app
npm install
npm run dev
npm test
npm run build
```

## Structure

| Folder | Contents |
|---|---|
| `app/src/` | React screens and exercises |
| `app/src/motor/` | Writing engine (words to signs) |
| `app/src/trilhas/` | Course content |
| `app/test/` | Tests (Vitest) |
| `docs/` | Study notes (in Portuguese) |

## Pronunciation and correction log

- `app/src/motor/timbre.js` says whether a stressed E or O is open or closed. `DUPLAS` lists the words where both are valid.
- `variacoes()`, in `app/src/motor/index.js`, returns the accepted forms of a word.
- `app/src/notas.js` stores the errors reported in the app, in `localStorage` only. The `#/notas` screen downloads the log as Markdown, with the same data as JSON at the end. Each note carries the build commit.

## Deploy

Each push to `main` runs the tests, builds the app and publishes it on GitHub Pages.

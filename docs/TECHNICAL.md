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

## Deploy

Each push to `main` runs the tests, builds the app and publishes it on GitHub Pages.

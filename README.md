# Our Rosary

A mobile-friendly daily Rosary guide for Catholic families. The app, titled **Our Rosary** in the browser, walks through the day's mysteries prayer by prayer, with a bead tracker, optional spoken prayers, dark mode, and a simple streak for consecutive days of prayer.

This is a Vite + React + TypeScript single-page app. Prayer progress, settings, and the streak are stored in the browser (`localStorage`). There is no backend.

## Features

- Picks the traditional mystery set for the current weekday:
  - Sunday and Wednesday: Glorious
  - Monday and Saturday: Joyful
  - Tuesday and Friday: Sorrowful
  - Thursday: Luminous
- Asks for a prayer intention before the Rosary begins
- Steps through the full sequence: Sign of the Cross, Apostles' Creed, decades for each mystery, and closing prayers
- Tracks beads for the current decade
- Optional read-aloud using the browser's speech synthesis, with voice and speed controls
- Light and dark appearance
- Installable as a Progressive Web App, with a service worker for basic offline caching

## Requirements

- Node.js 18 or later
- npm

## Install

```bash
npm ci
```

Use `npm install` if you are changing dependencies and need to update `package-lock.json`.

## Run locally

```bash
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173`). Open it in a browser.

## Build and preview

```bash
npm run build
npm run preview
```

`npm run build` writes the production site to `dist/`. `npm run preview` serves that build locally.

## Lint and typecheck

```bash
npm run lint
npm run typecheck
```

## Tests

This repository does not currently include an automated test suite or a `test` script.

## Deployment

The repository does not define a hosting target, custom domain, GitHub Pages site, or deploy workflow. After `npm run build`, the static files in `dist/` can be served by any static host.

Serve the site from the domain root. The service worker (`public/sw.js`) registers at `/sw.js` and precaches `/`, `/index.html`, `/manifest.json`, and the app icons.

## Continuous integration

On pull requests and pushes to `main`, GitHub Actions:

- Runs the reusable security scan in `.github/workflows/security.yml`
- Installs dependencies and runs lint, typecheck, and the production build in `.github/workflows/ci.yml`
- Runs `npm test` when a `test` script exists

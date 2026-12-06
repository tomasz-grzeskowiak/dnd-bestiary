# Bestiary — for D&D 5e

A fast, searchable reference of the monsters in the D&D 5th edition System Reference Document,
with stat blocks laid out the way they appear at the table.

> **Status:** early development. The app shell, tests and CI are in place; the monster data,
> search and stat blocks are next. See the [roadmap](#roadmap).

<!-- Live demo and screenshots will go here once the first version is deployed. -->

## Features

Planned for the first release:

- **Instant search and filters**: by name, creature type, size and challenge rating (CR), with
  the filter state kept in the URL so any view can be shared as a link.
- **Stat blocks**: abilities, actions and traits in the classic two-column stat block layout,
  responsive down to phone width, light and dark themes.
- **Encounter builder**: pick a party, add monsters and see the XP budget and difficulty.
- **Similar monsters**: nearest neighbours by normalised stats (k-NN), explained on the page.

## Tech stack

- React 19, TypeScript, Vite
- React Router (hash routing, so deep links work on GitHub Pages)
- Vitest and React Testing Library
- oxlint and Prettier
- GitHub Actions: lint, format check, tests and build on every push and pull request, and a
  deploy to GitHub Pages from `main`

## Getting started

Requires Node.js 22 or newer.

```bash
npm install
npm run dev        # http://localhost:5173/dnd-bestiary/
```

| Script               | What it does                    |
| -------------------- | ------------------------------- |
| `npm run dev`        | Start the dev server            |
| `npm test`           | Run the test suite once         |
| `npm run test:watch` | Run tests in watch mode         |
| `npm run lint`       | Lint with oxlint                |
| `npm run format`     | Format with Prettier            |
| `npm run typecheck`  | Type-check the project          |
| `npm run build`      | Type-check and build to `dist/` |

## Roadmap

- [x] Project setup: TypeScript, routing, tests, CI, Pages deploy
- [ ] Monster dataset generated at build time from the SRD
- [ ] Bestiary list with search, filters and sorting
- [ ] Stat block page
- [ ] Encounter builder
- [ ] Similar monsters (k-NN)
- [ ] Screenshots and live demo link

## Origins

The idea comes from a group assignment at VIA University College, where we built a simple
monster browser with two classmates. This repository is my own solo rewrite, started from
scratch.

## Legal

Unofficial fan project, not approved or endorsed by Wizards of the Coast. Dungeons & Dragons
and D&D are trademarks of Wizards of the Coast LLC. Monster data comes from the
[System Reference Document 5.1](https://www.dndbeyond.com/srd), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), via the
[D&D 5e API](https://www.dnd5eapi.co/).

The code in this repository is released under the [MIT License](LICENSE).

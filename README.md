# Bestiary — for D&D 5e

[![CI](https://github.com/tomasz-grzeskowiak/dnd-bestiary/actions/workflows/ci.yml/badge.svg)](https://github.com/tomasz-grzeskowiak/dnd-bestiary/actions/workflows/ci.yml)
[![Deploy](https://github.com/tomasz-grzeskowiak/dnd-bestiary/actions/workflows/deploy.yml/badge.svg)](https://tomasz-grzeskowiak.github.io/dnd-bestiary/)

**Live demo: [tomasz-grzeskowiak.github.io/dnd-bestiary](https://tomasz-grzeskowiak.github.io/dnd-bestiary/)**

A fast, searchable reference of the monsters in the D&D 5th edition System Reference Document,
with stat blocks laid out the way they appear at the table.

![Searching the bestiary, opening the Owlbear stat block and building an encounter around it](docs/screenshots/demo.gif)

## Screenshots

| Search and filters                                                                                    | Stat block                                                                             |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| ![Bestiary list filtered to dragons, sorted by challenge rating](docs/screenshots/bestiary-list.webp) | ![Adult Red Dragon stat block with its illustration](docs/screenshots/stat-block.webp) |

| Encounter builder                                                                                                | Phone, dark theme                                                                                       |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| ![Encounter builder rating a goblin, bugbear and owlbear fight as hard](docs/screenshots/encounter-builder.webp) | <img src="docs/screenshots/mobile-dark.webp" alt="Lich stat block on a phone in dark mode" width="260"> |

![Monsters most similar to the Owlbear, starting with the Polar Bear, and how they are chosen](docs/screenshots/similar-monsters.webp)

Screenshots and the GIF are generated with Playwright: `npm run screenshots`.

## Features

- **Instant search and filters**: by name, creature type, size and challenge rating (CR), with
  the filter state kept in the URL so any view can be shared as a link.
- **Stat blocks**: abilities, actions and traits laid out like the classic printed stat block,
  with the illustration alongside, responsive down to phone width, light and dark themes.
- **Encounter builder**: set up a party (mixed levels allowed), add monsters from search or from
  any stat block, and see total and adjusted XP, XP per character and the difficulty against the
  party’s thresholds, using the 5e (2014) DMG rules. The encounter is kept in the URL, so it can be
  shared as a link, and remembered between visits.
- **Similar monsters**: every stat block lists the six monsters with the closest combat stats,
  found with k-nearest neighbours. See [below](#similar-monsters).

## How the data works

`npm run data` runs [`scripts/fetch-monsters.ts`](scripts/fetch-monsters.ts), which downloads all
334 monsters from the [D&D 5e API](https://www.dnd5eapi.co/), normalises them into a compact,
typed shape and writes `public/data/monsters.json` (about 80 KB gzipped). The file is committed, so
the app loads one static file instead of hundreds of API calls, search and filtering run instantly
in the browser, and builds and tests never depend on the API being online.

## Similar monsters

[`src/lib/similar.ts`](src/lib/similar.ts) describes each monster by 11 numbers: hit points (log
scale), armor class, the six ability scores, size, top speed and whether it flies. Each one is
standardised to mean 0 and standard deviation 1, and the nearest monsters by Euclidean distance are
shown. Creature type is not used, which is why the Owlbear, officially a monstrosity, turns out to
be closest to a Polar Bear.

Similarity has no right answer to test against, so `npm run evaluate` checks a related question: how
well do a monster's neighbours predict its challenge rating (CR), which the model never sees? The
second row is stricter. It hides a monster's own family (for an Adult Red Dragon, every dragon),
because near-copies make the task too easy.

| Mean absolute error in CR | Always guess the median | Hit points only | All features |
| ------------------------- | ----------------------- | --------------- | ------------ |
| Leave one out             | 3.90                    | 1.03            | 1.16         |
| Leave the family out      | 3.90                    | 1.14            | 1.51         |

The neighbours clearly carry information about how dangerous a monster is. But hit points alone
predict CR better than all the features together: CR follows hit points closely, and the other
features add differences that matter for similarity but not for CR. I kept them, because the goal is
monsters that feel alike, and two monsters with equal hit points often do not. The CR test is a
sanity check, not proof that the list is good.

Not covered: traits, actions and damage. Two monsters with similar numbers can still play
differently.

## Design decisions

- **One static data file instead of live API calls.** The data rarely changes and is small, so
  there is nothing to gain from a backend. The cost is that updates need a manual `npm run data`.
- **State in the URL.** Filters and encounters survive a reload and can be shared as a link, with no
  accounts or database. Only the last encounter is also kept in `localStorage`.
- **Rules kept apart from React.** Filtering, encounter difficulty and similarity are plain
  functions in [`src/lib`](src/lib), so they are tested without rendering anything.
- **k-NN in the browser, without a library.** With 334 monsters a full comparison is instant, so an
  index or a trained model would only add complexity.

## Tech stack

- React 19, TypeScript, Vite
- React Router (hash routing, so deep links work on GitHub Pages)
- Vitest and React Testing Library
- oxlint and Prettier
- GitHub Actions: lint, format check, tests and build on every push and pull request, and a
  deploy to GitHub Pages from `main`

## Getting started

Requires Node.js 22.18 or newer (the scripts are TypeScript files run directly by Node).

```bash
npm install
npm run dev        # http://localhost:5173/dnd-bestiary/
```

| Script                | What it does                              |
| --------------------- | ----------------------------------------- |
| `npm run dev`         | Start the dev server                      |
| `npm test`            | Run the test suite once                   |
| `npm run test:watch`  | Run tests in watch mode                   |
| `npm run lint`        | Lint with oxlint                          |
| `npm run format`      | Format with Prettier                      |
| `npm run typecheck`   | Type-check the project                    |
| `npm run build`       | Type-check and build to `dist/`           |
| `npm run data`        | Download the monster dataset again        |
| `npm run evaluate`    | Evaluate "similar monsters"               |
| `npm run screenshots` | Regenerate the README screenshots and GIF |

## Origins

The idea comes from a group assignment at VIA University College, where we built a simple
monster browser with two classmates. This repository is my own solo rewrite, started from
scratch. I built it with Claude Code as a coding assistant, and those commits are marked as
co-authored.

## Legal

Unofficial fan project, not approved or endorsed by Wizards of the Coast. Dungeons & Dragons
and D&D are trademarks of Wizards of the Coast LLC. Monster data comes from the
[System Reference Document 5.1](https://www.dndbeyond.com/srd), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), via the
[D&D 5e API](https://www.dnd5eapi.co/), and is converted to a more compact format here.

Monster illustrations are loaded from the D&D 5e API and are not part of this repository, except
where they appear in the screenshots. The API project does not state a separate licence for them, so
they are not covered by the licences named here.

The code in this repository is released under the [MIT License](LICENSE).

## Author

Tomasz Grześkowiak · [Portfolio](https://tomasz-grzeskowiak.github.io/) ([this project in my portfolio](https://tomasz-grzeskowiak.github.io/#/project/bestiary)) · [LinkedIn](https://www.linkedin.com/in/tomasz-grzeskowiak)

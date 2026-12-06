# Buhmol Media web

The website, customer portal and admin dashboard for Buhmol Media, a digital billboard network in Lagos. Advertisers book screen time on a location, upload their ad, pay online, and track the booking until it goes live. Buhmol staff review ads, manage locations and prices, and run operations.

**Status:** foundation in place, awaiting review. Feature work starts with Phase 1 (public website) after approval. There is no backend yet: the app runs on an in-browser mock backend behind a service layer that will switch to the real API with one setting.

## Quick start

Needs Node 22.18+ or 24.12+ and npm 11.

```bash
npx -y npm@11 install
```

```bash
npm run dev
```

Then open:

- http://localhost:5173: the app
- http://localhost:5173/design-system: tokens, components and a live table on mock data (development only)

The gear button at the bottom right switches between seeded accounts and simulates slow or failing requests. All seeded accounts use the password `Password123!`.

## Stack

Vue 3 and TypeScript, Vite, Vue Router, Pinia, Tailwind CSS 4, zod, Vitest. Design system based on the Atlassian Design System, with micro-interactions inspired by Affect UI. Icons are Iconsax only.

## Scripts

| Script          |                                                        |
| --------------- | ------------------------------------------------------ |
| `npm run dev`   | Dev server                                             |
| `npm run build` | Type-check and production build                        |
| `npm run check` | Type-check, lint and test. Run before pushing          |
| `npm test`      | Unit tests                                             |
| `npm run icons` | Regenerate icon paths after changing the icon registry |

## Documentation

| Document                                                         | Read it for                                                 |
| ---------------------------------------------------------------- | ----------------------------------------------------------- |
| [docs/buhmol-prd.md](docs/buhmol-prd.md)                         | What Buhmol needs, from the PRD                             |
| [docs/buhmol-build-checklist.md](docs/buhmol-build-checklist.md) | Every feature, phase by phase                               |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)                     | Structure, data flow, service layer, state, routing, errors |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)                       | Setup, mock backend, standards, testing, pull requests      |
| [docs/API.md](docs/API.md)                                       | The API contract the backend implements                     |
| [docs/DATABASE.md](docs/DATABASE.md)                             | Proposed schema and the capacity rules                      |
| [docs/DESIGN.md](docs/DESIGN.md)                                 | Design principles, references and decisions                 |
| [docs/DESIGN_TOKENS.md](docs/DESIGN_TOKENS.md)                   | Colour, type, spacing, radius, elevation, motion values     |
| [docs/COMPONENTS.md](docs/COMPONENTS.md)                         | The UI kit and when to use each component                   |
| [docs/INTERACTION_GUIDELINES.md](docs/INTERACTION_GUIDELINES.md) | States, feedback, forms, motion, keyboard                   |

## For the backend developer

Start with [docs/API.md](docs/API.md) and [docs/DATABASE.md](docs/DATABASE.md). The frontend contract is `src/services/contracts/` plus `src/types/`. The mock in `src/services/mock/handlers.ts` is a working reference for the business rules. When the API is ready, set `VITE_API_MODE=http` and `VITE_API_BASE_URL`; screens don't change.

# Development

Setup, daily workflow and the standards every change follows. For how the code is organised, read [ARCHITECTURE.md](ARCHITECTURE.md) first.

## Setup

Requirements: Node `^22.18.0` or `>=24.12.0`, npm 11.

```bash
npx -y npm@11 install
```

npm 10 fails on this dependency tree with `Cannot read properties of null (reading 'edgesOut')`. Use npm 11 as above, or upgrade npm globally (`npm install -g npm@11`).

```bash
npm run dev
```

Open http://localhost:5173. The app runs on the mock backend; no other services are needed. The design system is at http://localhost:5173/design-system.

For local overrides, copy `.env.example` to `.env.local`. It's git-ignored.

## Scripts

| Script                            | Does                                                                |
| --------------------------------- | ------------------------------------------------------------------- |
| `npm run dev`                     | Dev server with hot reload and Vue DevTools                         |
| `npm run build`                   | Type-check and production build to `dist/`                          |
| `npm run preview`                 | Serve the production build                                          |
| `npm run check`                   | Type-check, lint, test. Run before every push                       |
| `npm run type-check`              | `vue-tsc` across app and tests                                      |
| `npm run lint`                    | oxlint then ESLint, both with `--fix`                               |
| `npm test` / `npm run test:watch` | Vitest once / in watch mode                                         |
| `npm run format`                  | Prettier on `src/`, `docs/` and the README                          |
| `npm run icons`                   | Regenerate `src/components/ui/icon-paths.ts` from the icon registry |

## Working with the mock backend

Click the gear button at the bottom right (development only) to:

- **Switch account.** Every seeded person, from visitor to super admin, without a password.
- **Change response time.** From instant to 4 seconds, to see skeletons and loading buttons.
- **Make requests fail.** Randomly, or "fail the next request" with a chosen error code, to build and check error states.
- **Reset data.** Re-seeds the database and reloads.

Seeded accounts (password `Password123!` for all):

| Person                                                          | Role                         | Use it to check                    |
| --------------------------------------------------------------- | ---------------------------- | ---------------------------------- |
| Adaeze Okafor, Seun Ajayi                                       | Customer, individual         | Own bookings only                  |
| Halima Bello                                                    | Customer, email not verified | Verification prompts               |
| Tunde Bakare (Kola Foods)                                       | Company owner                | Company bookings, cancelling       |
| Ngozi Eze (Kola Foods)                                          | Company manager              | Manager permissions                |
| Ibrahim Musa (Kola Foods)                                       | Company member               | Can't cancel                       |
| Bola Adeniran (Brightpath Academy), Kemi Lawal (Lagoon Fitness) | Company owners               | Other companies' data stays hidden |
| Dayo Fashola                                                    | Suspended                    | Sign-in refused                    |
| Funke Adeyemi                                                   | Admin                        | Everything except settings changes |
| Chinedu Obi                                                     | Super admin                  | Settings                           |

Data persists in `localStorage` (`buhmol.mock.db`). It re-seeds when `SCHEMA_VERSION` in `services/mock/db.ts` changes, so bump it whenever you change seed data or entity shapes. Seed dates are relative to today, so the data always has past, live and upcoming bookings.

## Adding things

**A page:** create it in `src/pages/`, add a lazy route in `router/routes.ts` with `meta.title` (and `layout`, `requiresAuth`, `roles` as needed). Use `useQuery` for data and build loading, empty, error and success states.

**A service method:** contract, mock, HTTP, docs, test. The steps are in [ARCHITECTURE.md](ARCHITECTURE.md), Adding a service method.

**A component:** see the conventions in [COMPONENTS.md](COMPONENTS.md). Add it to the barrel, to `/design-system` with every state, and to COMPONENTS.md.

**An icon:** add a meaning to `components/ui/icons.ts`, run `npm run icons`, check it on `/design-system`. Iconsax only.

**A token:** see [DESIGN_TOKENS.md](DESIGN_TOKENS.md), Changing tokens.

## Code standards

### TypeScript

- Strict, with `noUncheckedIndexedAccess`. Handle `undefined` from index access; use `!` only when the value is guaranteed and say why if it isn't obvious.
- No `any`. Use `unknown` and narrow.
- Domain shapes come from `types/domain.ts`. Don't redeclare them in components.
- Money is `Kobo` (integer). Format with `formatNaira`; never do money maths in screens.
- Dates are `IsoDate` strings. Use `lib/dates.ts` helpers, which work in UTC on date strings so time zones can't shift a day.

### Vue

- `<script setup lang="ts">`, typed `defineProps`, `defineEmits`, `defineModel`.
- Keep components small. When a template grows past what fits on a screen, split it.
- Components in `components/ui` never import stores, services or the router (except `RouterLink` in `BButton`).
- Computed for derived state, not watchers. Watchers only for side effects.
- No `v-html` except for trusted, generated content (`BIcon`), with a comment saying why.

### Styling

- Tailwind utilities from our tokens only. No hex values, no arbitrary sizes, no inline styles except for dynamic values (widths from data, CSS variables).
- Mobile first: unprefixed classes for phones, `sm:` and up to add.
- Order classes roughly as layout, spacing, typography, colour, state. (No class-sorting plugin is installed yet.)

### Naming

| Thing       | Convention                            | Example                                           |
| ----------- | ------------------------------------- | ------------------------------------------------- |
| Components  | PascalCase, `B` prefix for the UI kit | `BStatusLozenge.vue`, `LocationCard.vue`          |
| Pages       | PascalCase, `Page` suffix             | `LocationDetailPage.vue`                          |
| Composables | `useX`                                | `useListParams.ts`                                |
| Stores      | `useXStore` in `stores/x.ts`          | `useSessionStore`                                 |
| Helpers     | camelCase functions in `lib/`         | `formatNaira`                                     |
| Routes      | kebab-case paths, named routes        | `/ad-specifications`, `name: 'ad-specifications'` |

### Comments

Explain why, not what. Reference the PRD section when code implements a business rule (`// PRD 6.4`). Mark assumptions with `ASSUMPTION:` and open questions with `OPEN:` so they're easy to find.

## Testing

Vitest with jsdom. Tests live next to the code in `__tests__/` folders.

| Test                  | When                                                                                      |
| --------------------- | ----------------------------------------------------------------------------------------- |
| Pure helpers (`lib/`) | Always: pricing, dates, money, status maps                                                |
| Mock handlers         | Every business rule: permissions, conflicts, capacity, validation                         |
| Composables           | Behaviour other code relies on (`useForm`, `useListParams`)                               |
| Components            | Logic and accessibility wiring: loading blocks clicks, labels link to inputs. Not styling |

Write tests from the person's point of view: "stops company members from cancelling", not "returns 403".

Not set up yet: end-to-end tests. Playwright fits once Phase 2 flows (booking, payment) exist.

## Git and pull requests

- Branch from `main`. Small, focused pull requests: one feature or fix.
- Commit messages: imperative, specific ("Add availability calendar to booking step 2").
- Before pushing: `npm run check` and `npm run build`.
- In the pull request: what changed and why, screenshots for UI changes (phone and desktop), the states you checked, and any assumptions or open questions.
- UI changes: check the affected components on `/design-system`.

## Definition of done

- Works on a 360px phone and on desktop.
- Loading, empty, error and success states are built.
- Keyboard and screen reader basics work: focus order, labels, focus ring.
- Uses tokens and existing components; new ones are documented.
- `npm run check` passes.
- Docs updated when a contract, token, component or convention changed.

## Troubleshooting

| Problem                                                           | Fix                                                                              |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `npm install` fails with `edgesOut`                               | Use npm 11: `npx -y npm@11 install`                                              |
| Error overlay about a missing package after changing dependencies | Stop the dev server, delete `node_modules/.vite`, start again                    |
| Mock data looks stale or broken                                   | Dev panel, Reset mock data. Or bump `SCHEMA_VERSION`                             |
| Stuck signed in as someone                                        | Dev panel, Signed in as, Signed out                                              |
| App fails at startup with an env error                            | Check `.env.local` against `.env.example`; `http` mode needs `VITE_API_BASE_URL` |

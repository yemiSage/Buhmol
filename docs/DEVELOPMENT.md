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

## Booking, checkout and account settings preview

The portal now includes `/book`, `/account/preview`, `/account/payments` and `/account/settings`.
Booking quotes and capacity checks come from the service layer. A booking creates a short-lived
hold; payment is idempotent and checks ownership and hold expiry again. Design assistance adds
₦25,000 (2,500,000 kobo) per design to the server quote and retains the customer's brief.

In mock mode, artwork files are kept in IndexedDB, with account-scoped keys. Booking drafts use
account-scoped session storage, and uploaded artwork survives a refresh in the same browser.
The mock accepts JPG, PNG, WebP, MP4 and WebM files up to 50 MB; videos must be at most 15 seconds.
The billboard preview is illustrative rather than a photograph of the selected location.

Mock checkout does not charge money or collect bank/card credentials. HTTP mode expects a hosted
checkout redirect from `/payments/checkout`; the backend must confirm payment through its gateway.
Before enabling HTTP uploads, replace local media storage with authenticated server uploads and
signed media URLs. The mock upload keys must not be treated as server asset IDs.

The account menu can authenticate another account and switch between authenticated browser
sessions. Switching reloads the portal to discard the previous account's queries and draft state.
Passwords are never saved by the switcher. The real backend must scope remembered accounts to
server-issued browser sessions and keep the credential/session tokens in secure cookies.

Settings supports profile updates, notification preferences and password changes through the auth
service. As with other mock email behavior, saved notification preferences do not send real email.
The testimonial remains the existing fictional customer story; replace it with approved feedback
before launch. Navigation arrows remain disabled while there is only one story.

## Location mockup templates and mobile portal

Each demo location now has its own scene: the existing Lekki sunset image, a generated Ikeja
commercial-street image and a generated Victoria Island evening image. They are illustrative
placeholders rather than photographs of those addresses. The new JPEGs total about 1 MB and reuse
existing dependencies. Defaults are in `lib/mockup-templates.ts`; saved admin templates override
them without reseeding or deleting existing bookings.

Staff can open `/admin/mockups` (demo admin: `funke@buhmol.example.com`) to upload a photo, mark
four inner screen corners clockwise from the top left, fine-tune placement and save the template.
The preview uses a projective transform and keeps customer artwork separate from the scene.
Template uploads in the local mock are stored in this browser's IndexedDB. Production requires
shared server storage and signed/public image URLs through the HTTP adapter. Customer roles
cannot update templates. `PATCH /admin/locations/:id/mockup` accepts `LocationMockup` and requires
an admin or super-admin session.

Below 1024px, portal navigation is a fixed bottom bar; the overflow menu is a bottom sheet with
secondary destinations and account controls. The top bar is sticky with a blurred backdrop.
Mobile h1 titles use 20px consistently, while desktop display roles retain their scale. The
preview location picker becomes a dropdown below 768px. Payments use a transaction list below
768px and open details in a bottom sheet; larger screens keep the table.

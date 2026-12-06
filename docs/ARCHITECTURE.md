# Architecture

How the Buhmol Media frontend is put together, and the rules that keep it consistent. Read this before adding a screen, a service or a store.

Related: [DEVELOPMENT.md](DEVELOPMENT.md) for setup and workflow, [API.md](API.md) for the contract the backend will implement, [COMPONENTS.md](COMPONENTS.md) for the UI kit.

## What this app is

One Vue single-page app that will hold three products, built in this order (see [buhmol-build-checklist.md](buhmol-build-checklist.md)):

1. **Public website** (Phase 1): locations, pricing, policies. No sign-in.
2. **Customer portal** (Phase 2): accounts, company accounts, booking, ad upload, My Bookings.
3. **Admin dashboard** (Phase 3): operations, review queue, pricing, settings.

There is no backend yet. Every screen talks to a **service layer** whose default implementation is a mock backend running in the browser. When the backend exists, one environment variable switches the app to HTTP, and screens don't change.

## Stack

| Concern         | Choice                                       | Notes                                              |
| --------------- | -------------------------------------------- | -------------------------------------------------- |
| Framework       | Vue 3.5, `<script setup>`, TypeScript strict | `noUncheckedIndexedAccess` is on                   |
| Build           | Vite 8                                       | `@` is an alias for `src/`                         |
| Routing         | Vue Router 5                                 | Lazy route chunks, guards in `router/guards.ts`    |
| Global state    | Pinia 4                                      | Session and toasts only                            |
| Styling         | Tailwind CSS 4                               | Theme generated from design tokens, defaults reset |
| Validation      | zod 4                                        | Forms, env config, mock request checks             |
| Icons           | Iconsax                                      | Generated paths, rendered by `BIcon`               |
| Tests           | Vitest 4, jsdom, Vue Test Utils              |                                                    |
| Lint and format | oxlint, ESLint, Prettier                     | No semicolons, single quotes, 100 columns          |

No other runtime dependencies. Add one only when writing it ourselves would be clearly worse, and note why in the pull request.

## Folder structure

```
src/
├── main.ts                 App entry: Pinia, router, global error handler
├── App.vue                 Skip link, layout from route meta, toaster, dev panel
├── assets/styles/          tokens.css → theme.css → base.css (see DESIGN_TOKENS.md)
├── components/
│   ├── ui/                 Design system components (B*), icon registry, tests
│   ├── layout/             Shared shell parts (headers, footers, sidebars) as phases add them
│   └── dev/                Development-only tools (DevPanel, DevEmailLink)
├── composables/            useQuery, useMutation, useListParams, useForm, useDebounced
├── config/env.ts           Validated environment variables
├── layouts/                Page shells chosen by route meta
├── lib/                    Pure helpers: errors, money, dates, pricing, booking status
├── pages/                  One folder or file per route
├── router/                 routes.ts, guards.ts, index.ts
├── services/
│   ├── contracts/          Service interfaces and shared zod schemas (the API contract)
│   ├── mock/               Mock backend: seed data, handlers, localStorage database
│   ├── http/               Real implementation over fetch
│   └── index.ts            Exports `api`, chosen by VITE_API_MODE
├── stores/                 Pinia stores (session, toasts)
└── types/                  domain.ts (entities), api.ts (lists, errors)
```

As phases add product code, group it by feature inside `pages/` (for example `pages/admin/bookings/`). Move code to a shared place only when a second feature needs it.

## Data flow

```
Page or feature component
   │  useQuery / useMutation / useForm
   ▼
api  (services/index.ts)
   │  one of:
   ├── mockServices  → simulate() → handlers → MockDb (localStorage)
   └── httpServices  → request() → fetch → backend
```

Rules:

- **Screens never call `fetch` and never import from `services/mock` or `services/http`.** They import `api` from `@/services`. The only exceptions are development tools (`components/dev`, `pages/design-system`).
- **Service methods return domain types** from `types/domain.ts` and throw only `ApiError`.
- **The server owns business rules.** Prices, availability, permissions and status changes come from the API. `lib/pricing.ts` exists so the mock can produce realistic quotes; screens must not use it to calculate totals.

### Switching to the real backend

1. Set `VITE_API_MODE=http` and `VITE_API_BASE_URL`.
2. Make sure the backend matches [API.md](API.md). The endpoint map lives in `services/http/index.ts`.
3. Nothing else changes. `import.meta.env.VITE_API_MODE` is replaced at build time, so production builds in http mode leave the mock backend out of the bundle.

### Adding a service method

1. Add the method and its types to `services/contracts/index.ts`. Add request schemas to `contracts/schemas.ts` if the frontend validates the same input.
2. Implement it in `services/mock/handlers.ts` with the real rules (permissions, validation, conflicts), wrapped in `simulate()`.
3. Implement it in `services/http/index.ts`.
4. Document the endpoint in [API.md](API.md).
5. Add a test in `services/mock/__tests__/` for its rules.

TypeScript will fail the build until both implementations exist.

## Mock backend

Lives in `services/mock/`. It behaves like a server, not like fixtures:

| File             | Role                                                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `seed/*.ts`      | Deterministic, realistic data: 11 users, 3 companies, 3 placeholder locations, about 40 bookings spread over 130 days that never exceed capacity |
| `db.ts`          | In-memory database, loaded lazily and saved to `localStorage` (`buhmol.mock.db`). `SCHEMA_VERSION` re-seeds when the shape changes               |
| `session.ts`     | Token sessions (12 hours), `requireUser(...roles)` permission checks                                                                             |
| `simulate.ts`    | Latency with jitter, forced and random failures, deep copies of results                                                                          |
| `query.ts`       | Search, filter, sort and pagination the way the API will do it                                                                                   |
| `handlers.ts`    | One function per contract method, with the PRD rules                                                                                             |
| `receipt-pdf.ts` | Builds a one-page receipt PDF as a data URL, standing in for the gateway's receipt link. Ad previews are SVG creatives in `public/mock/ads/`     |
| `controls.ts`    | Latency, error rate and "fail next request", changed from the dev panel                                                                          |

All seed people use `example.com` addresses and the password `Password123!`. Accounts registered in the mock keep their own password. The mock sends no email: in dev builds, the verify and reset screens show the link that would have been emailed (`DevEmailLink`). Locations are placeholders until Buhmol confirms the launch locations.

## State

| Kind of state                             | Where it lives                                                                                                                                        |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server data (bookings, locations, prices) | The screen that shows it, through `useQuery`. Re-fetched, never cached globally                                                                       |
| Who is signed in                          | `stores/session.ts` (the router, header and permission checks all need it)                                                                            |
| Toasts                                    | `stores/toasts.ts`                                                                                                                                    |
| List search, filters, sort, page          | `useListParams` in the screen. My bookings syncs to the URL query (`pages/account/bookings/urlState.ts`), so Back from a booking restores the filters |
| Form values and errors                    | `useForm` in the screen                                                                                                                               |
| UI state (open menus, selected tab)       | Local `ref` in the component                                                                                                                          |

Add a Pinia store only for state that several unrelated screens read and write. Server data does not qualify.

## Composables

| Composable                      | Use it for                                                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useQuery(fetcher, { params })` | Reading data. Exposes `data`, `error`, `status`, `isLoading`, `isInitialLoading`, `refresh`. Ignores stale responses. `params: null` pauses it          |
| `useMutation(fn)`               | Writing data. `run()` never throws; read `status` and `error`                                                                                           |
| `useListParams()`               | Search (debounced), filters, sort and page for tables. Resets to page 1 when the query changes                                                          |
| `useForm(schema, initial)`      | Forms with zod. Errors show after blur or submit; server field errors map onto fields. `errorMessage` overrides the form-level message for chosen codes |
| `useDelayedFlag(ref, 150)`      | Show loading UI only when a request is slow, so fast responses don't flash                                                                              |
| `usePlannedRoute()`             | Links to pages later work adds. Until the route exists the link uses a fallback (a home page section), so it never lands on Not found                   |

Conventions: name them `useX`, keep them free of UI, return refs (not reactive objects) so callers can destructure.

## Routing

- Routes are in `router/routes.ts`; each page loads as its own chunk.
- Route `meta`: `title`, `layout` (`blank`, `public`, `portal`; `admin` in Phase 3), `requiresAuth`, `roles`, `guestOnly`, `overlay`.
- The guard waits for the session only on protected and guest-only routes. Signed-out visitors go to `/sign-in?redirect=…`; signed-in users without the role go to `/access-denied`. Guest-only routes (sign in, register, password reset) send signed-in people on to `redirect` or their dashboard.
- `redirect` is followed only when it is a path on this site (`lib/auth-redirect.ts`), so a crafted link can't send someone elsewhere after sign-in.
- **Auth overlay.** `/sign-in`, `/register`, `/forgot-password`, `/reset-password` and `/verify-email` render the home page as the default view and the auth screen in the `overlay` named view, which `PublicLayout` shows in a modal `<dialog>` (`layouts/public/AuthOverlay.vue`). The URLs are real, so links work and Back closes the overlay. Moving between auth screens replaces the history entry. Scroll position is kept while the overlay opens and closes.
- **Portal.** `/account` uses the `portal` layout: sidebar (collapsible, remembered in `localStorage` `buhmol.sidebar.collapsed`), top bar with breadcrumb, a drawer below 1024px, and the email-confirmation banner. Navigation lives in `layouts/portal/nav.ts`; items whose route doesn't exist yet show as "Soon" and become links once it does.
- After a deploy, a stale chunk fails to load. The router reloads the page once to pick up the new build.
- `/design-system` exists only when `VITE_ENABLE_DEV_TOOLS=true`. The check is static, so production builds leave it out.

Planned route groups are listed at the top of `routes.ts`.

## Error handling

| Layer                     | What it does                                                                                                                                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Services                  | Throw `ApiError` with a `code` from `types/api.ts`. The HTTP client maps network failures and timeouts (20s) to `NETWORK_ERROR` and `TIMEOUT`, and error responses without the JSON error body to `SERVER_ERROR` |
| `useQuery`                | Catches and exposes `error`. Screens render `BErrorState`, which offers "Try again" for retryable codes and shows the request reference                                                                          |
| `useForm`                 | `VALIDATION_ERROR` field messages go to fields; anything else becomes `formError`, shown in a `BSectionMessage`                                                                                                  |
| `useMutation`             | Exposes `error`. The screen chooses a toast, inline message or modal (see [INTERACTION_GUIDELINES.md](INTERACTION_GUIDELINES.md))                                                                                |
| `app.config.errorHandler` | Last resort for bugs: logs and shows a generic error toast                                                                                                                                                       |

Show people `toUserMessage(error)`, never raw server messages or stack traces.

Session expiry: navigating to a protected page signs people in and back. A session that expires while a portal page is open is not handled yet (open item: on `UNAUTHENTICATED`, refresh the session and send them to sign in with `redirect`).

## Validation

- **Client:** zod schemas next to the form, or in `contracts/schemas.ts` when the mock (and later the server) validates the same input. Messages say how to fix the problem.
- **Server:** always authoritative. The mock repeats the checks so error paths can be built and tested now.
- The schemas in `contracts/schemas.ts` are a reference for the backend developer, not a shared runtime package.

## Environment configuration

All variables are read once in `config/env.ts`, validated with zod, and exported as `env`. The app fails at startup if a value is invalid.

| Variable                | Default                                        | Purpose                                                   |
| ----------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| `VITE_API_MODE`         | `mock`                                         | `mock` or `http`                                          |
| `VITE_API_BASE_URL`     | empty                                          | Required in `http` mode, e.g. `https://api.buhmol.com/v1` |
| `VITE_MOCK_LATENCY_MS`  | `450`                                          | Typical mock response time                                |
| `VITE_MOCK_ERROR_RATE`  | `0`                                            | Share of mock requests that fail at random, 0 to 1        |
| `VITE_ENABLE_DEV_TOOLS` | `true` in `.env`, `false` in `.env.production` | Dev panel and `/design-system`                            |

Never put secrets in `VITE_` variables: they are compiled into the public bundle. Payment keys, storage credentials and AI keys belong on the server.

## Performance budget

PRD 10.1: public pages load in under 3 seconds on a typical Nigerian 4G connection. Current production build: about 90 KB gzipped for the main chunk, most of it Vue, the router, Pinia and zod. Each page adds a small lazy chunk. Keep it that way:

- Lazy-load every route.
- Check the build output when adding a dependency.
- Images in Phase 1 need explicit sizes, modern formats and lazy loading below the fold.

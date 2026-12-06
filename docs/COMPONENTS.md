# Components

The UI kit in `src/components/ui/`. Import from the barrel:

```ts
import { BButton, BTextField, type TableColumn } from '@/components/ui'
```

Every component is shown with its states at `/design-system`. Props are typed and documented in each file; this page covers when to use what and the rules that aren't obvious from the types. Behaviour patterns (loading, errors, confirmations) are in [INTERACTION_GUIDELINES.md](INTERACTION_GUIDELINES.md).

## Conventions

- Prefix `B`, one component per file, `<script setup lang="ts">`.
- Props for data, `v-model` for values, emits for events, slots for content. No component reaches into a store or the API.
- Styling with token utilities only (see [DESIGN_TOKENS.md](DESIGN_TOKENS.md)). Variants are lookup maps of full class strings, never built with string templates (Tailwind can't see `rounded-${size}`).
- Form controls set `inheritAttrs: false` and pass attributes (`name`, `autocomplete`, `inputmode`) to the native element, not the wrapper.
- A new component needs: a section on `/design-system` showing every state, an entry here, and a test if it has logic.

## Actions

### BButton

`appearance`: `primary` (one per area: the main action), `bold` (dark neutral, the main action on public pages, where the warm surfaces suit it better than the placeholder blue), `default`, `subtle` (secondary actions in toolbars and footers), `warning`, `danger` (destructive). `size`: `sm` 32px (dense admin), `md` 40px (default), `lg` 48px (public calls to action).

- `loading` shows a spinner, keeps the width and **ignores clicks**, so a form can't be submitted twice.
- `disabled` is a last resort. Prefer an enabled button that explains what's missing.
- `to` renders a router link, `href` a plain link. Use them for navigation, not `@click` with `router.push`.
- `iconBefore`, `iconAfter`: icon names from the registry.
- Labels are verbs: "Book this screen", "Pay ₦520,000".

### BIconButton

Square, icon only. `label` is required; it becomes the accessible name and the tooltip. `pressed` for toggles (sets `aria-pressed`). Use for toolbars, row actions and close buttons, not for primary actions.

### BTooltip

Wraps one focusable element and names or explains it. `placement` top (default), bottom, or right (icon-only items in the collapsed sidebar). 500ms delay, immediate on focus, neighbours open at once for 300ms after one closes, Escape hides. Never put essential information or links in a tooltip; touch screens can't show it.

## Forms

All fields share `BFormField` (label, required marker or "(optional)", hint, error, ids and `aria-describedby`). Pass `label` always; `hideLabel` only when the context is obvious (a search box above a table), and the label is still read aloud.

| Component           | Use                                                                                                                                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BTextField`        | Single-line text. `type` email, tel, password (with show and hide), search, number, url. `prefix` and `suffix` for "₦", "+234", units. `clearable` for search. `iconBefore`                                    |
| `BTextarea`         | Multi-line text. Grows with content up to `maxRows`. `maxlength` adds a live counter                                                                                                                           |
| `BSelect`           | Native select, one choice from many. `placeholder` makes an empty first option. Native, so it works with every screen reader and phone picker                                                                  |
| `BCheckbox`         | Independent yes or no. `v-model` boolean, or an array with `value` for groups. `indeterminate` for "select all"                                                                                                |
| `BRadioGroup`       | One of 2 to 5 options that should all stay visible. Options can have descriptions                                                                                                                              |
| `BSwitch`           | A setting that applies immediately. If it needs Save, use a checkbox                                                                                                                                           |
| `BSegmentedControl` | One of 2 to 5 short options that change what's shown next to it (booking length on pricing, slots per loop). A radio group underneath; the selected pill slides. `label` names the group, `showLabel` shows it |

Mark either the required fields or the optional ones in a form, whichever is rarer. Errors come from `useForm` (see [ARCHITECTURE.md](ARCHITECTURE.md), Validation).

## Status and feedback in place

| Component         | Use                                                                                                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BStatusLozenge`  | A booking status. Labels and colours come from `lib/booking-status.ts` only. `live` pulses                                                                                                   |
| `BLozenge`        | Any other short status. `appearance` default, success, removed, inprogress, new, moved. `bold` for the one status that most needs attention                                                  |
| `BBadge`          | A count: "Review queue 12". Shows "99+" past `max`                                                                                                                                           |
| `BAvatar`         | A person (circle) or company (rounded square), initials when there's no image                                                                                                                |
| `BSectionMessage` | Information about a page or section that stays until resolved: a hold about to expire, a rejected ad. `appearance` information, success, warning, error, discovery. `actions` slot for links |
| `BSpinner`        | Loading inside a control or a small area. Give it `label` when it's the only sign of loading                                                                                                 |
| `BSkeleton`       | Loading placeholder shaped like the content. `text` mode keeps line height. Wrap the region in `aria-busy`                                                                                   |
| `BEmptyState`     | Nothing to show. Title says what's missing, description says why or what to do, default slot for the next action                                                                             |
| `BErrorState`     | A failed load. Takes the `ApiError`, writes a plain message, offers "Try again" when retrying can help, shows the reference                                                                  |

## Overlays

### BModal

`v-model:open`, `title`, optional `description`, default slot, `footer` slot for buttons: secondary first, primary last (it lands on the right on desktop and on top on phones). `size`: `sm` 400px, `md` 600px, `lg` 800px. Becomes a bottom sheet on phones.

- Native `<dialog>`: focus is trapped, Escape closes, focus returns to the trigger.
- `danger` for destructive confirmations: the first footer button (the safe action, like "Keep booking") gets focus, there's no close icon, and backdrop clicks don't close it.
- `closeOnBackdrop` off for forms with input in progress.
- Don't stack modals. Don't use one for something a page or inline message can do.

### Toasts (`BToaster`, `useToastStore`)

Mounted once in `App.vue`. Call from anywhere:

```ts
const toasts = useToastStore()
toasts.success({ title: 'Location saved' })
toasts.error({
  title: 'Payment failed',
  description: 'Your card was declined.',
  action: { label: 'Try again', onClick: retry },
})
```

Bottom-left, three at most, newest first. Success and info stay 5 seconds, errors and warnings 8. Timers pause on hover, on focus and while the tab is hidden. `duration: 0` keeps a toast until dismissed.

## Navigation and data

### BTabs

`v-model`, `tabs` (`value`, `label`, optional `count`), `label`, `idPrefix`. The indicator slides. Arrow keys move, Home and End jump. Render panels with `id="{idPrefix}-panel-{value}"` and `role="tabpanel"`. Tabs switch views of the same content; use links for separate pages.

### BTable

Generic over the row type. The screen owns the data; the table renders it.

```vue
<BTable
  :columns="columns"
  :rows="rows"
  row-key="id"
  caption="Bookings"
  :sort="list.sort.value"
  :loading="showSkeleton"
  :busy="isRefetching"
  @sort="list.toggleSort($event)"
>
  <template #cell-status="{ row }"><BStatusLozenge :status="row.status" /></template>
  <template #empty><BEmptyState title="No bookings match" /></template>
</BTable>
```

- `columns: TableColumn[]`: `key`, `label`, `sortable`, `align: 'end'` for numbers and money, `width`, `hideBelow: 'md' | 'lg'` for secondary columns on small screens.
- `loading` shows skeleton rows (first load), `busy` dims existing rows (refetching).
- `caption` is required for screen readers; it's visually hidden.
- Clickable rows (`rowClickable`, `@row-click`) still need a real link in the row for keyboard users.
- The table scrolls sideways on narrow screens. For phone-first lists in the portal, consider a stacked list instead.

### BPagination

`meta` from the API, `@change` with the page number. Shows "Showing 21–30 of 124", previous and next, and page numbers with gaps.

## Icons

### BIcon

`name` from the registry, `size` 12, 16 (default), 20, 24 or 32, `variant` linear (default) or bold. Decorative by default; pass `label` when the icon is the only carrier of meaning.

To add an icon:

1. Find the Iconsax name (for example `ArrowDown2`) at [iconsax.io](https://iconsax.io) or in the `iconsax-react` package.
2. Add a meaning to `components/ui/icons.ts`: `download: { icon: 'DocumentDownload' }`.
3. Run `npm run icons`, then check the icon on `/design-system`.

`icon-paths.ts` is generated. Don't edit it by hand.

## Public site

Layout pieces in `components/layout`, used by the `public` layout:

| Component                | Notes                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PublicHeader`           | Logo, section links, Sign in (Dashboard when signed in), Book a slot. Sticky; gains a border on scroll. Below 768px the links move into a disclosure menu (Escape closes) |
| `PublicFooter`           | Logo and tagline, link columns from `layouts/public/site.ts`, faint watermark mark. Contact details show once `SITE_CONTACT` is filled in                                 |
| `BrandLogo`, `BrandMark` | Placeholder logo until Buhmol supplies one: a screen split into the 8 slots of the loop                                                                                   |

The auth overlay (`layouts/public/AuthOverlay.vue`) holds the sign-in, register, password and email screens from `pages/auth/`. Its right half (`AuthShowcase`) reuses the hero's `BillboardPoster`.

## Customer portal

Shell pieces in `components/layout/portal`, used by the `portal` layout:

| Component           | Notes                                                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `PortalSidebar`     | `mode="rail"` (desktop, collapses to icons) or `mode="drawer"` (below 1024px, in a modal `<dialog>`). Groups from `layouts/portal/nav.ts` |
| `PortalNavLink`     | Active item is a white raised pill. A route that doesn't exist yet renders muted with "Soon", not as a link. Collapsed: icon plus tooltip |
| `PortalUserMenu`    | Avatar, name, verified mark, email, and a disclosure with "Back to the website" and "Sign out". Closes on outside click and Escape        |
| `PortalTopbar`      | Menu button (small screens), breadcrumb from `meta.title`, link back to the website                                                       |
| `EmailVerifyBanner` | Warning section message with "Resend email" until the email is confirmed (PRD 3.2: verify before the first booking)                       |

The overview's panels, stat cards and charts live in `pages/account/parts/`. Move them to `components/` when the admin overview needs the same pieces. Charts use the `chart-*` colour tokens and always carry a legend with counts, so colour is never the only cue.

Home page sections live in `pages/home/` (`sections/`, `parts/`, and the hero `scene/`). They aren't general components; move one to `components/` when a second page needs it (the location card will, on the locations page).

## Planned components

Added in the phase that first needs them, following the same rules:

| Component                            | Phase | Notes                                                     |
| ------------------------------------ | ----- | --------------------------------------------------------- |
| Photo gallery, map                   | 1     | Map provider is an open question                          |
| Date range picker with availability  | 2     | Shows free slots per day; the heart of booking            |
| File upload with progress and checks | 2     | Ad upload; format, size and duration checks before upload |
| Stepper                              | 2     | Booking flow steps                                        |
| Dropdown menu                        | 2     | Row actions (the account menu is a simple disclosure)     |
| Admin shell (sidebar, top bar)       | 3     | Reuse the portal shell pieces                             |
| Filters bar, date range filter       | 3     | Admin lists                                               |
| Stat tile, simple charts             | 3     | Promote the portal overview's pieces                      |

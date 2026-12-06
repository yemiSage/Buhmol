# Design tokens

Every colour, size, shadow, duration and layer in the product comes from a token. This file lists them and explains how to use and change them. The reasoning is in [DESIGN.md](DESIGN.md).

## How tokens are built

Three files in `src/assets/styles/`, loaded in this order by `main.css`:

| File         | Contains                                                                                                                                                   | Edit when                                           |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `tokens.css` | **Primitives** (`--palette-*`, raw colours) and **semantic tokens** (`--ds-*`, what each colour is for), z-index, motion                                   | Rebranding, adding a theme, adding a semantic token |
| `theme.css`  | Tailwind `@theme inline` mappings from `--ds-*` to utility names. Tailwind's default colours, radii, shadows and breakpoints are reset, so only ours exist | Exposing a new token as a utility                   |
| `base.css`   | Element defaults, the global focus ring, `.ds-container`, `.ds-link`, reduced motion                                                                       | Rarely                                              |

Rules:

1. **Components use semantic tokens only.** Never `--palette-*`, never hex values, never Tailwind's default palette (it's removed, so `bg-blue-500` doesn't exist).
2. **Utilities are named after the token.** `--ds-text-subtle` is `text-subtle`, `--ds-background-neutral` is `bg-neutral`, `--ds-border-input` is `border-input`, `--ds-icon-subtle` is `text-icon-subtle`.
3. **No arbitrary values** (`p-[13px]`, `text-[#333]`). If a value is missing, it's either wrong or needs a token. Exceptions need a comment.
4. A token that isn't mapped to a utility can still be used directly: `bg-(--ds-border)`.

## Colour

Light theme only for now. Values are Atlassian's light theme; the brand blue is a placeholder until Buhmol supplies brand colours. The public site adds a warm canvas and muted accent panels (cream, sage, lavender, forest green), a Buhmol extension named after Atlassian's `color.background.accent.*` tokens. Use them on public pages only; the portal and admin stay on neutral surfaces.

### Text and icons

| Utility                                                                                                                 | Token                 | Value             | Use                                                                          |
| ----------------------------------------------------------------------------------------------------------------------- | --------------------- | ----------------- | ---------------------------------------------------------------------------- |
| `text-default`                                                                                                          | `--ds-text`           | #292A2E           | Body text, headings                                                          |
| `text-subtle`                                                                                                           | `--ds-text-subtle`    | #505258           | Supporting text, inactive navigation                                         |
| `text-subtlest`                                                                                                         | `--ds-text-subtlest`  | #6B6E76           | Hints, metadata, placeholders                                                |
| `text-disabled`                                                                                                         | `--ds-text-disabled`  | neutral 400 alpha | Disabled controls only                                                       |
| `text-inverse`                                                                                                          | `--ds-text-inverse`   | #FFFFFF           | On bold backgrounds                                                          |
| `text-brand`, `text-selected`                                                                                           | `--ds-text-brand`     | #1868DB           | Brand emphasis, selected items                                               |
| `text-link`                                                                                                             | `--ds-link`           | #1868DB           | Links (use `.ds-link`)                                                       |
| `text-accent-green`, `text-icon-accent-green`                                                                           | `--ds-*-accent-green` | #3D6B4F           | Public site labels and check icons on warm surfaces (5:1 on the green panel) |
| `text-danger`, `-warning`, `-success`, `-information`, `-discovery`                                                     | `--ds-text-*`         | 800 shades        | Text on subtle status backgrounds                                            |
| `text-warning-inverse`                                                                                                  |                       | #292A2E           | Text on `bg-warning-bold` (yellow needs dark text)                           |
| `text-icon`, `text-icon-subtle`, `-subtlest`, `-brand`, `-danger`, `-warning`, `-success`, `-information`, `-discovery` | `--ds-icon-*`         |                   | Icons, which can be lighter than text at the same contrast                   |

### Backgrounds

| Utility                                                                                        | Use                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bg-neutral` (+ `-hovered`, `-pressed`)                                                        | Quiet containers, tags, default badges                                                                                                                                                                       |
| `bg-neutral-subtle` (+ `-hovered`, `-pressed`)                                                 | Transparent at rest; hover for subtle buttons and rows                                                                                                                                                       |
| `bg-neutral-bold`                                                                              | Tooltips, strong neutral emphasis                                                                                                                                                                            |
| `bg-brand-bold` (+ `-hovered`, `-pressed`)                                                     | Primary buttons                                                                                                                                                                                              |
| `bg-brand-subtlest`, `bg-selected`                                                             | Selected rows, current page, active filters                                                                                                                                                                  |
| `bg-danger`, `bg-warning`, `bg-success`, `bg-information`, `bg-discovery`                      | Subtle status: lozenges, section messages                                                                                                                                                                    |
| `bg-*-bold` for each status                                                                    | Bold status: danger buttons, bold lozenges                                                                                                                                                                   |
| `bg-disabled`                                                                                  | Disabled controls                                                                                                                                                                                            |
| `bg-accent-green-subtlest`, `-subtler`, `bg-accent-purple-subtlest`, `bg-accent-gray-subtlest` | Public site: soft feature panels on the warm canvas. Portal: small icon tiles only, never surfaces                                                                                                           |
| `bg-accent-green-bolder` (+ `-hovered`)                                                        | Public site only: the one dark, emphasised panel or card in a section (testimonial, full takeover)                                                                                                           |
| `bg-input` (+ `-hovered`)                                                                      | Text fields, selects                                                                                                                                                                                         |
| `bg-blanket`                                                                                   | Behind modals                                                                                                                                                                                                |
| `bg-chart-attention`, `-progress`, `-live`, `-done`, `bg-chart-empty`                          | Chart series in fixed order (orange, blue, green, grey), checked for colour-blind separation and 3:1 contrast on white. `done` is the neutral bucket; `empty` is an unfilled cell. Always pair with a legend |
| `bg-skeleton`, `bg-skeleton-subtle`                                                            | Loading placeholders                                                                                                                                                                                         |

### Surfaces and borders

| Utility                                                               | Use                                                                |
| --------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `bg-surface`                                                          | The page                                                           |
| `bg-surface-sunken`                                                   | Wells and page backgrounds behind cards                            |
| `bg-canvas`, `border-canvas`                                          | Public site page background (warm off-white) and the borders on it |
| `bg-surface-raised` + `shadow-raised`                                 | Cards that can be clicked or moved                                 |
| `bg-surface-overlay` + `shadow-overlay`                               | Menus, popovers, modals, toasts                                    |
| `border-default`                                                      | Dividers and container edges                                       |
| `border-bold`                                                         | Stronger dividers                                                  |
| `border-input`                                                        | Form control borders (3:1 contrast)                                |
| `border-focused`                                                      | Focused inputs; the focus ring colour                              |
| `border-selected`, `border-brand`                                     | Selected items                                                     |
| `border-danger`, `-warning`, `-success`, `-information`, `-discovery` | Status borders, invalid fields                                     |

## Typography

Font: Inter Variable (`font-sans`), `font-mono` for references and code. Each `text-*` size token sets size, line height and weight together.

| Utility                        | Size / line height | Weight            | Use                                |
| ------------------------------ | ------------------ | ----------------- | ---------------------------------- |
| `text-display-lg`              | 56 / 60            | 653, −2% tracking | Public site hero                   |
| `text-display-md`              | 44 / 48            | 653, −2%          | Public section heroes              |
| `text-heading-xxl`             | 32 / 36            | 653, −1%          | Marketing page titles              |
| `text-heading-xl`              | 28 / 32            | 653, −1%          | Public page titles                 |
| `text-heading-lg`              | 24 / 28            | 653               | Portal and admin page titles       |
| `text-heading-md`              | 20 / 24            | 653               | Section and modal titles           |
| `text-heading-sm`              | 16 / 20            | 653               | Card titles                        |
| `text-heading-xs`              | 14 / 20            | 653               | Group titles                       |
| `text-heading-xxs`             | 12 / 16            | 653               | Labels above groups                |
| `text-body-lg`                 | 16 / 24            | 400               | Public site paragraphs             |
| `text-body`                    | 14 / 20            | 400               | Default text and controls          |
| `text-body-sm`                 | 12 / 16            | 400               | Hints, metadata                    |
| `text-metric-lg`, `-md`, `-sm` | 28, 24, 16         | 653               | Dashboard numbers                  |
| `text-code`                    | 12 / 20            | 400               | References, IDs (with `font-mono`) |

Weights: `font-regular` 400, `font-medium` 500, `font-semibold` 600, `font-bold` 653.

## Spacing

Tailwind's spacing scale (1 step = 4px), used on Atlassian's 8px rhythm:

| Atlassian token | px  | Tailwind step |
| --------------- | --- | ------------- |
| space.025       | 2   | `0.5`         |
| space.050       | 4   | `1`           |
| space.075       | 6   | `1.5`         |
| space.100       | 8   | `2`           |
| space.150       | 12  | `3`           |
| space.200       | 16  | `4`           |
| space.250       | 20  | `5`           |
| space.300       | 24  | `6`           |
| space.400       | 32  | `8`           |
| space.500       | 40  | `10`          |
| space.600       | 48  | `12`          |
| space.800       | 64  | `16`          |
| space.1000      | 80  | `20`          |

Use 2 to 4 inside components, 4 to 6 between related groups, 8 to 16 between page sections. Avoid steps outside this list.

## Radius

| Utility        | px  | Use                             |
| -------------- | --- | ------------------------------- |
| `rounded-xs`   | 2   | Tiny marks, progress bars       |
| `rounded-sm`   | 4   | Lozenges, checkboxes, tooltips  |
| `rounded-md`   | 6   | Buttons, inputs                 |
| `rounded-lg`   | 8   | Cards, menus, section messages  |
| `rounded-xl`   | 12  | Modals, large panels            |
| `rounded-2xl`  | 16  | Public site media               |
| `rounded-full` |     | Avatars, switches, dots, badges |

## Elevation

| Utility           | Value               | Use                        |
| ----------------- | ------------------- | -------------------------- |
| `shadow-raised`   | 0 1px 1px, 0 0 1px  | Cards                      |
| `shadow-overlay`  | 0 8px 12px, 0 0 1px | Menus, modals, toasts      |
| `shadow-overflow` | 0 0 8px, 0 0 1px    | Edges of scrolling content |

Layers (`z-(--z-*)`): `nav` 200, `inline-dialog` 300, `popup` 400, `blanket` 500, `modal` 510, `flag` (toasts) 600, `spotlight` 700, `tooltip` 800.

## Breakpoints and containers

| Prefix | Min width |                        |
| ------ | --------- | ---------------------- |
| (none) | 0         | Phones, designed first |
| `sm:`  | 480px     | Large phones           |
| `md:`  | 768px     | Tablets                |
| `lg:`  | 1024px    | Laptops                |
| `xl:`  | 1440px    | Desktops               |
| `2xl:` | 1768px    | Wide screens           |

`.ds-container` is 1248px wide with responsive side padding; `.ds-container-narrow` is 864px. Tailwind `max-w-wide` and `max-w-narrow` match them.

## Motion

| Token                   | Value | Use                                     |
| ----------------------- | ----- | --------------------------------------- |
| `--ds-duration-instant` | 0ms   | Changes that must not lag               |
| `--ds-duration-xxshort` | 50ms  | Hover colours                           |
| `--ds-duration-xshort`  | 100ms | Press scale, checkbox tick              |
| `--ds-duration-short`   | 150ms | Tooltips, buttons                       |
| `--ds-duration-medium`  | 200ms | Menus, switches, modal exit             |
| `--ds-duration-long`    | 250ms | Modal and toast entrance, tab indicator |
| `--ds-duration-xlong`   | 400ms | Large panels                            |
| `--ds-duration-xxlong`  | 600ms | Rare                                    |

| Easing (`ease-*`) | Curve                          | Use                       |
| ----------------- | ------------------------------ | ------------------------- |
| `out-practical`   | cubic-bezier(0.4, 1, 0.6, 1)   | Things entering           |
| `in-practical`    | cubic-bezier(0.6, 0, 0.8, 0.6) | Things leaving            |
| `inout-bold`      | cubic-bezier(0.4, 0, 0, 1)     | Large surfaces moving     |
| `out-bold`        | cubic-bezier(0, 0.4, 0, 1)     | Modals arriving           |
| `out-quart`       | cubic-bezier(0.25, 1, 0.5, 1)  | Things sliding into place |

Animations: `animate-spin`, `animate-fade-in`, `animate-rise-in`, `animate-message-in` (errors appearing), `animate-shimmer` (skeletons). All are reduced under `prefers-reduced-motion`.

## Changing tokens

- **New brand colour:** change the `--ds-*-brand`, `--ds-link`, `--ds-*-selected` and `--ds-background-information*` values in `tokens.css`. Check contrast (4.5:1 for `text-inverse` on `bg-brand-bold`).
- **Dark theme:** add a `[data-theme='dark']` block in `tokens.css` that reassigns every `--ds-*` token. Components don't change.
- **New semantic token:** add it to `tokens.css`, map it in `theme.css` if it needs a utility, add it to the colour section of `/design-system` and to this file.
- Never rename a token without searching for every use; there's no deprecation layer yet.

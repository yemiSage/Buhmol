# Design

The principles and decisions behind the Buhmol Media interface. The design system in code (`src/assets/styles/`, `src/components/ui/`) is the source of truth. This document explains why it looks and behaves the way it does.

Related: [DESIGN_TOKENS.md](DESIGN_TOKENS.md) (values), [COMPONENTS.md](COMPONENTS.md) (building blocks), [INTERACTION_GUIDELINES.md](INTERACTION_GUIDELINES.md) (behaviour). See it all live at `/design-system` when running locally.

## Who we design for

- **Advertisers booking screen time**: small business owners, marketers and agency staff in Lagos. Most will book from a phone (PRD 10.1), often on mobile data. They need to understand what they're buying, what it costs and where their booking stands.
- **Company teams**: owners, managers and members sharing one account, with different permissions.
- **Buhmol staff**: admins working through bookings, ad reviews, prices and payments at a desk, many times a day.

The public site has to build trust and sell. The portal has to make booking and tracking clear. The admin has to be fast and dense without being hard to read. One visual language covers all three; density and type size change, the system doesn't.

## Principles

1. **Clarity over decoration.** Every element explains, guides or acts. No gradients, ornamental cards or effects that don't carry meaning.
2. **Status is never a guess.** A booking's status, price and next step are always visible, in the same words for customers and admins (`lib/booking-status.ts`).
3. **Design for the real case.** Every screen has loading, empty, error and success states, long names, slow networks and small screens.
4. **Money is explicit.** Totals come from the server and are shown in full (₦1,875,000), with what they include. No surprise costs at payment.
5. **Calm motion.** Motion explains a change and is quick. It never delays someone or plays for its own sake.
6. **Accessible by default.** Built into components, so screens get it without extra work.

## References and how they combine

| Source                                                        | What we take                                                                                                                                                                                                                                  | What we don't                                                         |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [Atlassian Design System](https://atlassian.design) (primary) | Foundations: semantic colour tokens, 8px spacing, type scale, radii, elevation, z-index layers, motion durations and curves, focus ring. Component patterns: buttons, lozenges, section messages, flags (toasts), modals, tables, form fields | Atlassian Sans (proprietary), uppercase lozenges, the Atlassian brand |
| [Affect UI](https://www.affectui.com/components) (secondary)  | Micro-interactions: press scale, self-drawing tick, stretching switch thumb, sliding tab indicator, skeleton sheen, warm tooltips, toasts that pause, bottom sheets on phones, live pulse                                                     | Its visual style. Effects are re-built on our tokens                  |

When the two disagree, our tokens and components win. External references inspire; they never override what's in code.

## Decisions

Each needs product approval before Phase 1 (listed in the foundation report).

| Decision                                                           | Reason                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Inter Variable** in place of Atlassian Sans                      | Atlassian Sans can't be licensed for this product. Inter is open, has similar metrics and reads well at small sizes. Headings use weight 653 to match Atlassian's bold                                                                                        |
| **Atlassian blue (#1868DB) as a placeholder brand colour**         | No Buhmol brand colours have been supplied. All brand use goes through `--ds-*-brand` tokens, so swapping it is a one-file change                                                                                                                             |
| **Light theme only at MVP**                                        | Halves visual QA. Tokens are semantic, so a dark theme is a token file, not a rewrite                                                                                                                                                                         |
| **Sentence-case lozenges**                                         | Atlassian uses uppercase. Sentence case reads faster, especially for longer statuses like "Pending payment"                                                                                                                                                   |
| **Display sizes for the public site** (`display-lg`, `display-md`) | Atlassian's scale tops out at 32px, too small for marketing heroes. Added on the same rhythm                                                                                                                                                                  |
| **Button heights 32 / 40 / 48px**                                  | 32 for dense admin tables, 40 default (above Atlassian's 32 for touch use), 48 for public calls to action                                                                                                                                                     |
| **Warm canvas and muted accents on the public site**               | The marketing pages follow a calm, editorial look (cream page, sage and lavender panels, one dark green emphasis). Calls to action there use the dark `bold` button, so the site doesn't lean on the placeholder blue. Portal and admin keep neutral surfaces |
| **Hero drawn in code, not filmed**                                 | A time-lapse billboard scene in SVG and CSS weighs a few KB, stays sharp, pauses, and respects reduced motion. Real footage of Buhmol's screens can replace the backdrop later; the screen and cards stay                                                     |
| **Toasts bottom-left**                                             | Atlassian's position for flags. Keeps them away from primary actions, usually on the right                                                                                                                                                                    |

## Colour

- Neutral surfaces carry the interface; colour signals meaning or action.
- One brand colour, used for primary actions, links, selection and focus.
- Status colours (success, warning, danger, information, discovery) only for status. Never decoration.
- Colour never carries meaning alone: lozenges have text, errors have icons and messages.
- Text contrast meets WCAG AA: 4.5:1 for body text, 3:1 for large text, form control borders and icons that carry meaning.

## Typography

- One family, Inter Variable. Weights 400, 500, 600 and 653.
- Body text 14px in the portal and admin, 16px for public site reading. Admin metadata 12px.
- Use the type tokens, which set size, line height and weight together. Don't combine a size with a custom line height.
- Numbers in tables and totals use tabular figures (`tabular-nums`) so columns align.
- Sentence case everywhere: headings, buttons, labels, lozenges.

## Layout

- Mobile first. Design the phone layout, then add columns.
- Content width: `ds-container` (1248px) for apps and the public site, `ds-container-narrow` (864px) for reading and forms.
- Spacing on the 8px rhythm (with 2, 4, 6 and 12px for tight component internals).
- Prefer whitespace and dividers over boxes. A card is for something that can be picked up or clicked as a unit, not for wrapping every section.

## Iconography

- **Iconsax only.** No other icon library, no hand-drawn substitutes.
- Linear variant for interface icons, 16px by default (20 in larger controls, 24 for feature illustrations). Bold for selected states and filled status icons.
- Icons always sit next to text, except in icon buttons, which require a text label (shown as a tooltip and read by screen readers).
- One icon per meaning. The registry in `components/ui/icons.ts` maps meanings (`delete`, `success`) to Iconsax drawings, so the same action always uses the same icon.

**How icons are sourced.** We first used `@ratoufa/iconsax-vue`. Checking it against a second source showed wrong drawings for several icons. For example, its `ArrowDown2` draws a circled arrow in the linear and bold variants and a chevron in another, and the hamburger menu was mislabelled. So `scripts/build-icons.mjs` now reads the linear and bold drawings from the `iconsax-react` package (as text, without running it) and writes them to `components/ui/icon-paths.ts`. It is still Iconsax artwork, every icon is checked on `/design-system`, and only the icons we use ship. If Buhmol has an Iconsax Pro licence or an official Vue package becomes available, only the generator changes.

## Accessibility

Target WCAG 2.2 AA. Built in:

- Semantic HTML first: real buttons, links, labels, fieldsets, tables, native dialogs.
- A visible focus ring (2px blue #4688EC, 2px offset) on every interactive element, for keyboard users only (`:focus-visible`).
- Every input has a visible label. Hints and errors are linked with `aria-describedby`; invalid fields set `aria-invalid`.
- Errors and warnings in section messages use `role="alert"`; toasts use a live region.
- Modals trap focus, close on Escape and return focus to what opened them.
- Touch targets at least 40px high for primary controls (32px only in dense admin tables).
- `prefers-reduced-motion` turns animation and transitions down to near zero.
- A "Skip to content" link on every page.
- `lang="en-NG"` on the document, so screen readers and number formatting use Nigerian English.

## Content style

- Plain English, short sentences, second person ("Your booking is live").
- Buttons say what happens: "Pay ₦520,000", "Cancel booking", not "Submit" or "OK".
- Errors say what happened and how to fix it: "Enter a Nigerian mobile number, like 0803 123 4567".
- Money: `₦1,875,000`. No kobo unless the amount has them. Dates: `12 Mar 2026`; ranges: `3 Jan – 2 Apr 2027`.
- Don't blame the person, don't use jargon ("loop", "slot share") without explaining it the first time.

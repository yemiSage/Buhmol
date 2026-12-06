# Interaction guidelines

How the product behaves: states, feedback, forms, motion and keyboard use. Components implement most of this already; these rules cover the decisions screens make. Visual rules are in [DESIGN.md](DESIGN.md), component APIs in [COMPONENTS.md](COMPONENTS.md).

## Every screen has four states

Design and build all of them, not just success. The `/design-system` data demo shows the pattern working against the mock API.

| State                                          | Show                                                                                                                                           | Don't                                              |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **Loading, first time**                        | Skeletons shaped like the content, after a 150ms delay (`useDelayedFlag`) so fast responses never flash                                        | A full-page spinner, or a blank screen             |
| **Loading, again** (new page, filter, refresh) | Keep the current content visible and dim it (`BTable busy`)                                                                                    | Replace content with skeletons; layout jumps       |
| **Empty**                                      | `BEmptyState`: what will appear here and the next action. Tell apart "nothing yet" (first use) from "nothing matches" (offer to clear filters) | "No data"                                          |
| **Error**                                      | `BErrorState` in place of the content: what happened in plain words, "Try again" when it can help, the request reference                       | Raw error messages, a toast for a failed page load |
| **Success**                                    | The content. Long names truncate with a tooltip or wrap; numbers align                                                                         |                                                    |

Partial failures (one widget on a dashboard) show the error in that widget only.

## Feedback: which pattern

| Situation                                                                                | Pattern                                                                                               |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| An action worked ("Location saved")                                                      | Success toast. Navigate if the action created something with its own page                             |
| An action failed and can be retried                                                      | Error toast with a "Try again" action, or inline error next to the control                            |
| A form has errors                                                                        | Inline on the fields, plus `BSectionMessage` at the top for errors not tied to a field. Never a toast |
| Something about the page needs attention and stays relevant (hold expiring, ad rejected) | `BSectionMessage` on the page                                                                         |
| A decision is needed before continuing, or an action can't be undone                     | `BModal`                                                                                              |
| An action is reversible                                                                  | Do it, then offer "Undo" in the toast, instead of asking first                                        |
| A long process (upload, payment confirmation)                                            | Progress in place, with what's happening in words ("Confirming your payment…")                        |

Toasts are for confirmation, not for information people must act on later; they disappear.

## Forms

Implemented by `useForm` and the field components.

- Labels above fields, always visible. Placeholders are examples, never labels.
- Validate a field when the person **leaves** it, not while they type the first time. Once a field shows an error, re-check it as they type so the error clears as soon as it's fixed.
- Submitting validates everything, shows all errors and moves focus to the first invalid field.
- **Keep the submit button enabled.** Disabled buttons don't say what's wrong. Exception: while submitting (`loading`).
- Server validation errors land on the matching fields. Other server errors appear in a section message above the form, keeping what was typed.
- Error messages say how to fix the problem: "Enter a Nigerian mobile number, like 0803 123 4567", not "Invalid phone".
- Use the right `type`, `autocomplete` and `inputmode` so phones show the right keyboard and browsers can autofill.
- Don't clear a form after an error. Do clear it, or navigate away, after success.
- Warn before leaving a page with unsaved changes when losing them would cost real effort (the booking flow, admin location editing).

## Destructive and important actions

- Name the thing and the consequence: "Cancel BHM-24A7K2? Your ad won't play and the slots go back on sale."
- The confirm button repeats the action ("Cancel booking"), never "Yes" or "OK". The safe option is "Keep booking", not "Cancel", which is ambiguous next to a cancel action.
- Use a danger modal. Focus starts on the safe action.
- Ask for a reason when the business needs one (admins cancelling, rejecting an ad). The PRD requires it.
- Money actions show the amount on the button: "Pay ₦520,000".

## Buttons and links

- A button does something; a link goes somewhere. Use `BButton to=` for navigation styled as a button.
- One primary button per area. Secondary actions use default or subtle buttons.
- While an action runs, show `loading` on the button that started it. Don't block the whole page.
- Press feedback: buttons scale to 0.97 while pressed (motion-safe only).

## Lists and tables

- Search is debounced (300ms) and resets to page 1, as do filter and sort changes.
- Show the result range ("Showing 21–30 of 124").
- Sorting cycles ascending, descending, back to default. The sorted column shows its direction.
- Keep row actions predictable: an icon button with a menu at the end of the row, and the main action as a link on the row's name or reference.
- Phase plan: put search, filters, sort and page in the URL so admins can share and bookmark a view.

## Booking-specific behaviour

From the PRD; screens must reflect these, and the server enforces them.

- Slots are held for a limited time once the customer reaches the price summary (15 minutes proposed). Show a countdown in a section message; warn when 5 minutes are left; explain what happens when it ends.
- Coming Soon locations can be viewed but not booked. Say so where the booking button would be.
- The price shown is always the server's quote. If the quote fails, don't show a calculated total.
- After paying, don't say "paid" until the server confirms (the gateway webhook). Show "Confirming your payment…" and update when it does.
- Status changes appear the same way to customers and admins (`BStatusLozenge`).

## Motion

| Pattern  | Behaviour                                                                  |
| -------- | -------------------------------------------------------------------------- |
| Hover    | Colour change, 50 to 150ms. No movement                                    |
| Press    | Scale 0.97 on buttons                                                      |
| Enter    | Fade and rise a few pixels, `out-practical`, 150 to 250ms                  |
| Exit     | Faster than enter, `in-practical`                                          |
| Modal    | Fades and rises 24px over a fading blanket; on phones it is a bottom sheet |
| Toasts   | Slide in from the left edge; timers pause on hover and focus               |
| Tabs     | Indicator slides to the new tab                                            |
| Checkbox | Tick draws itself                                                          |
| Switch   | Thumb stretches while pressed                                              |
| Loading  | Skeleton sheen; live bookings pulse                                        |

Rules: nothing over 400ms for routine UI; never animate layout properties on large areas; never block input while something animates. With `prefers-reduced-motion`, all of it is reduced to an instant change.

## Keyboard and focus

- Everything works with a keyboard, in a logical order that follows the layout.
- The focus ring shows for keyboard focus only.
- Tab moves between controls; arrow keys move within a group (tabs, radios, menus).
- Escape closes the top-most overlay: tooltip, menu, then modal.
- Opening a modal moves focus into it; closing returns focus to the trigger.
- After navigation, focus starts at the top of the page; "Skip to content" jumps to `#main`.
- After deleting an item, move focus to the next item or the list heading, not to the top of the page.

## Tooltips

- Only for naming icon buttons or showing the full text of something truncated.
- 500ms delay on hover, immediate on focus, and immediate for neighbours just after one closes.
- Never essential information, never interactive content. Touch screens can't show them.

## Responsive behaviour

- Design phone first, 360px wide upwards.
- Modals become bottom sheets on phones, with actions at thumb height.
- Tables hide secondary columns on small screens (`hideBelow`) and scroll sideways if still too wide. Customer-facing lists should be stacked cards or rows on phones.
- Touch targets at least 40px high, except dense admin tables (32px).
- Toasts span the width on phones.

## Writing for the interface

See Content style in [DESIGN.md](DESIGN.md). In short: plain words, sentence case, verbs on buttons, errors that explain the fix, and the same status names everywhere.

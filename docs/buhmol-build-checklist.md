# Buhmol Media: Build Checklist

The build order is the public website first, then the customer portal, then the admin dashboard. Each item links back to `buhmol-prd.md` (section numbers in brackets) or to a PRD ID such as BC-01.

## Scope: frontend only

We're building the website and dashboards, not the backend. Until the backend developer joins, a **mock data layer acts as the backend**. The frontend must be ready to switch to the real API without rewriting screens.

That means:

- Screens never import mock data directly. They call a typed service layer (`api` from `src/services`), and the mock backend answers those calls.
- Every service method has typed inputs and outputs. Together with `docs/API.md` these form the **API contract** we hand to the backend developer.
- The mock layer behaves like a real server: network delay, errors, pagination, auth, and status changes over time. That way the loading, empty and error states are built and tested now, not discovered later.
- Moving to the real backend means setting `VITE_API_MODE=http` and the API base URL, not touching screens.

**Approach (decided in Phase 0):** Vue 3 and TypeScript. Each service has two implementations behind one interface: an in-browser mock backend (default) and an HTTP client. Screens read data with small composables (`useQuery`, `useMutation`, `useListParams`, `useForm`), not a caching library. Details in `docs/ARCHITECTURE.md`.

**Legend**

- `[ ]` To do
- **(TBC)** Waiting on input from Buhmol or the hardware supplier. Build it as configurable or use placeholder content, and don't hard-code it.
- **(Mock)** Behaviour the mock layer has to simulate, which the real backend will own later.
- **Done when** Acceptance checks for that phase, taken from PRD section 10.2.

---

## Phase 0: Foundations

Status: built, awaiting review. Unticked items are deferred to the phase noted.

### Project setup

- [x] Vue 3, TypeScript (strict), Vite, Tailwind CSS 4, with oxlint, ESLint, Prettier and Vitest
- [x] Env config, validated at startup: `VITE_API_MODE`, `VITE_API_BASE_URL`, mock latency and error rate, dev tools flag
- [x] Global error handler, chunk-load recovery after deploys, route guards for sign-in and roles
- [ ] Hosting environments: local, preview, production (Phase 1, before the first preview link)
- [ ] Frontend error tracking service (Phase 1; needs a choice of provider)

### Design system

- [x] Tokens: colour, type, spacing, radius, elevation, z-index, motion (Atlassian foundations)
- [x] Mobile-first breakpoints and containers [8]
- [x] Core components: button, icon button, tooltip, text field, textarea, select, checkbox, radio group, switch, lozenge, badge, avatar, section message, spinner, skeleton, empty state, error state, modal (bottom sheet on phones), toast, tabs, pagination, table
- [x] Status lozenge for all 9 booking statuses, same names everywhere [4.1]
- [x] Naira and date formatting helpers [4.3]
- [x] Accessibility baseline: focus ring, labels, contrast, reduced motion, skip link
- [x] Iconsax icon registry and generator
- [x] Living design system page at `/design-system` (development only)
- [ ] Date range picker with availability (Phase 2, booking flow)
- [ ] File uploader with progress (Phase 2, ad upload)
- [ ] Drawer, dropdown menu (when first needed)
- [ ] Buhmol brand colours, logo and imagery (TBC)

### API contract (handed to the backend developer)

- [x] TypeScript types for the core entities: User, Company, Location, SlotPackage, DurationPrice, Quote, DayAvailability, BlockedPeriod, Booking, BookingStatusEvent, Ad, ScreeningResult, Payment, Refund, PlatformSettings, AuditEntry
- [x] Standard error format `{ error: { code, message, fieldErrors, requestId } }` and error codes
- [x] Standard pagination, search, sort and filter parameters
- [x] Auth approach proposed: `HttpOnly` cookie session (needs agreement)
- [x] `docs/API.md` (implemented and planned endpoints) and `docs/DATABASE.md` (proposed schema)
- [ ] Types for CompanyMember, Invite, RecoveryRequest (Phase 2)

### Service layer

- [x] One typed contract per domain in `src/services/contracts`: auth, locations, pricing, availability, bookings, settings
- [x] Mock and HTTP implementations, chosen by `VITE_API_MODE`; mock left out of http builds
- [x] Data composables: `useQuery`, `useMutation`, `useListParams`, `useForm`
- [x] Central error type (`ApiError`) with user-facing messages and retryable codes
- [ ] 401 on a protected screen sends people to sign in and back (Phase 2, with the sign-in page)
- [ ] Upload with progress against a presigned-URL style endpoint (Phase 2)

### Mock backend

- [x] Handlers for every implemented endpoint, with permission checks and PRD rules
- [x] Seed data: three placeholder Lagos locations (Active and Coming Soon), packages and PRD prices, about 40 bookings across statuses, individual and company customers, admins
- [x] State persisted to `localStorage`, versioned
- [x] Simulated network delay with jitter, configurable
- [x] **(Mock)** Availability: free slots per day = capacity minus held, booked and blocked [4.2]
- [x] **(Mock)** Auth for every role, including company owner, manager and member
- [x] **(Mock)** Role checks return `FORBIDDEN`
- [x] Reset-mock-data action
- [x] Unit tests for pricing, list queries, availability, visibility and cancellation rules
- [ ] Booking creation, holds, payment, ad upload and screening handlers (Phase 2)

### Dev controls panel (development only)

- [x] Switch the signed-in account
- [x] Response time and random failure rate
- [x] Force an error on the next request (500, network, timeout, 401, 403, 429)
- [x] Reset all data
- [ ] Payment outcome: success, failure, abandoned, slots taken during payment (Phase 2)
- [ ] Advance a booking's status: hold expires, screening result, start date reached, end date reached (Phase 2)
- [ ] Set the AI screening result: pass, blocking flag, low score, screening failed (Phase 2)

This panel is how demos and QA reach every state without a real backend.

---

## Phase 1: Public website

### Global

- [x] Header with navigation, plus Sign in and Book now calls to action
- [ ] Footer with policy links, contact details and socials (links done; contact details and socials wait on Buhmol, `layouts/public/site.ts`)
- [ ] SEO basics: titles, meta descriptions, Open Graph images, sitemap, robots.txt
- [ ] Public pages load in under 3 seconds on a typical Nigerian 4G connection: optimised images, static where possible [8]
- [ ] Responsive on mobile, tablet and desktop
- [ ] 404 and generic error pages

### Homepage (BC-01)

- [x] Explain the service in a clear headline
- [x] The three Lagos locations as cards with status (Active or Coming Soon)
- [x] "How booking works" in steps: pick a location, choose dates, upload your ad, pay, go live
- [x] Pricing teaser with a "from ₦X" figure, linking to locations
- [x] Main call to action into the booking flow (goes to the locations section until location pages exist)

### Locations list

- [ ] All locations with photo, area, screen size, orientation and status
- [ ] Coming Soon locations are visible but can't be booked [BC-03]
- [ ] States: loading skeleton, failed to load with a retry option

### Location detail (BC-02, BC-03)

- [ ] Photo gallery
- [ ] Address and embedded map
- [ ] Screen size, orientation and operating hours
- [ ] Estimated audience, shown only when known
- [ ] Package table: slots, share of screen, plays per day, price [4.2]
- [ ] Duration pricing (1 day, 1 week, 1 month, 3 months) **(TBC)**
- [ ] Availability preview showing free slots per day
- [ ] Explain the loop: 15s slot, plays every 2 minutes, a 30s ad uses 2 slots [4.2] **(TBC with hardware supplier)**
- [ ] Book this location call to action, which leads to sign in or register when signed out
- [ ] Coming Soon state: no booking call to action, optionally a "notify me" interest form
- [ ] States: loading, location not found, availability failed to load

### Advertising policy (BC-04)

- [ ] List the ad categories Buhmol won't accept **(TBC)**
- [ ] Explain that every ad is screened before it can play [5]

### Ad specifications (BC-05)

- [ ] Accepted formats, resolution, orientation, maximum file size and duration **(TBC)**
- [ ] Downloadable spec sheet or template (nice to have)

### Supporting pages (BC-06, Should)

- [ ] FAQ: booking, payment, screening, cancellation, refunds
- [ ] Terms and conditions **(TBC: cancellation and refund rules)**
- [ ] Privacy policy, written to meet the Nigeria Data Protection Act 2023 [8]
- [ ] Contact page with a validated form, posting to a mocked endpoint for now

### Done when

- [ ] Visitors can see each location, its slots and prices without signing in, all read through the API client
- [ ] Coming Soon locations cannot be booked
- [ ] Policy and spec pages are published

---

## Phase 2: Customer portal

### Authentication screens [3.2]

- [x] Register with name, email, phone and password, with inline validation
- [x] Choose an account type: Individual or Company
- [x] "Check your email" screen and email verification landing page (valid, expired, already verified)
- [ ] Prompt unverified users to verify before their first booking (banner and resend in the portal are done; the booking flow still has to block on it)
- [x] Sign in and sign out
- [x] Forgot password and reset password landing page (valid or expired link)
- [x] Too-many-attempts message, shown when the API returns a rate-limit error
- [x] Protected routes redirect to sign in, then back to where the user was going
- [x] States: invalid credentials, unverified email, suspended account

### Profile [3.2]

- [ ] Edit name, phone and contact details
- [ ] Change password

### Company accounts [3.3]

- [ ] Company details form: name, CAC number (optional), business email, phone, address
- [ ] Team page: members, roles, pending invites
- [ ] Invite by email, plus resend and revoke invite
- [ ] Accept-invite landing page, for both new and existing users
- [ ] UI shows or hides actions by company role (Owner, Manager, Member) and also handles a 403 from the API
- [ ] Remove a member, with a confirmation that says their bookings stay with the company
- [ ] Booking history shows who created each booking
- [ ] Transfer ownership flow
- [ ] Block removing or demoting the last Owner, with an explanation
- [ ] Prompt to add a second Owner or Manager
- [ ] Close the company account (Owner only), with a confirmation
- [ ] Account recovery request form, for when no Owner is left

### Booking flow [3.4]

- [ ] Step 1: Choose a location (Active only)
- [ ] Step 2: Choose a package and date range from the availability calendar, with unavailable dates disabled
- [ ] Step 3: Price summary showing location, dates, slot details, unit price and total
- [ ] Slot hold starts at the price summary, with a visible countdown (default 15 min) [4.2] **(TBC)**
- [ ] Step 4: Upload the ad, with client-side checks for format, resolution, file size and duration before uploading
- [ ] Show server-side validation errors from the API clearly
- [ ] Upload progress, cancel, retry, and replace before submitting
- [ ] Step 5: Accept the advertising policy and terms
- [ ] Step 6: Redirect to the payment gateway, then return [4.3]
- [ ] Return page: wait for the API to confirm payment, never trust the redirect alone. Show "confirming payment" until it does
- [ ] Step 7: Confirmation screen with booking reference, and the ad sent to screening
- [ ] Booking flow handles: hold expired, slots taken during checkout (refund or other dates), upload failed, payment failed or abandoned
- [ ] Booking flow can be resumed if the user leaves and comes back while the hold is active
- [ ] **(Mock)** Gateway simulation page standing in for Paystack or Flutterwave

### My Bookings [3.5]

- [x] List showing reference, location, dates, amount, payment status and booking status
- [x] Filter by status group, location and search, plus pagination. State lives in the URL, so Back from a booking keeps the filters
- [x] Company view: all company bookings, with who created each one
- [x] Empty state with a call to action to book
- [x] Booking detail: ad preview (image or video), status timeline, rejection reason and note
- [ ] Replace a rejected ad, or an approved ad before its start date. Show that the previous approved version stays scheduled until the replacement is approved [5.4]
- [x] Cancel a booking within the configured rules, showing the refund amount before confirming [4.4]
- [x] Hide or disable cancel on Live bookings, with an explanation
- [x] Download a receipt or invoice (a PDF URL from the API)

### Done when (against the mock backend)

- [ ] A customer can register, book a slot, upload an ad, pay and receive a booking reference
- [ ] Files that fail format, size or duration checks are refused with a clear message
- [ ] A customer can track a booking through every status and see a rejection reason
- [ ] A customer can replace a rejected ad and cancel within the configured rules
- [ ] A company keeps all its bookings, ads and receipts when a member is removed
- [ ] Every screen has its loading, empty and error states working

---

## Phase 3: Admin dashboard

### Access and shell

- [ ] Admin sign in
- [ ] Admin and Super admin roles: UI shows or hides by role and also handles a 403 from the API [2]
- [ ] Sidebar navigation for all modules
- [ ] Reason fields wherever the PRD requires one (cancellations, rejections, blocked dates)

### Overview [6]

- [ ] Today's live bookings
- [ ] Ads awaiting review
- [ ] Upcoming starts in the next 7 days
- [ ] Revenue this month
- [ ] Occupancy per location

### Locations [6]

- [ ] List, add and edit locations: name, address, map pin, photos, screen size, orientation, operating hours
- [ ] Set status: Active, Coming Soon, Inactive
- [ ] Changes show on the public site straight away (cache invalidation)

### Slots and capacity [6]

- [ ] Define packages per location (duration per play, plays per day)
- [ ] Set capacity
- [ ] Block dates or slots (maintenance, reserved campaigns), with a reason

### Pricing [6]

- [ ] Set prices per location, package and duration
- [ ] Optional date-based pricing for peak periods
- [ ] Tell the admin that changes apply to new bookings only

### Bookings [6]

- [ ] Search and filter by location, status, date and customer
- [ ] Booking detail: customer, ad, payment, status history, audit trail
- [ ] Change dates, with an availability check
- [ ] Cancel with a required reason, previewing the refund before confirming [4.4]
- [ ] Create a booking on behalf of a customer

### Review queue [5.3]

- [ ] Queue ordered by start date, oldest submissions first within a day
- [ ] Highlight bookings starting within 48 hours **(TBC: window)**
- [ ] Review screen: ad preview (image and video player), AI score, flags (blocking or advisory), booking details, customer history
- [ ] Approve
- [ ] Reject with a reason from a list plus an optional note, both visible to the customer
- [ ] Replacement ads appear with the previous version for comparison
- [ ] Keyboard shortcuts for approve, reject and next (nice to have)

### Schedule [6]

- [ ] Calendar per location of Scheduled and Live bookings
- [ ] Export a location's schedule and approved ad files **(TBC: format with hardware supplier)**

### Customers [6]

- [ ] List individual and company accounts
- [ ] Detail: members, roles, booking history
- [ ] Suspend and reactivate accounts
- [ ] Recovery requests: review the evidence, assign a new Owner [3.3]

### Payments [6]

- [ ] List payments and refunds with status, gateway reference, method and amount
- [ ] Issue a refund
- [ ] Export to CSV

### Reports [7.2]

- [ ] Bookings by location, status and period
- [ ] Revenue by location and period, including refunds
- [ ] Occupancy: booked against total capacity, per location and day
- [ ] Approval statistics: auto-approved, manually approved, rejected, average review time
- [ ] Date range filter and CSV export on every report

### Settings (super admin only) [6]

- [ ] Approval mode: Automatic or Full manual [5.2]
- [ ] AI score threshold **(TBC)**
- [ ] Blocking flag list **(TBC)**
- [ ] Slot hold period
- [ ] Cancellation deadline and refund rule (full, partial, none) **(TBC)**
- [ ] Create and remove admin accounts
- [ ] Choose which admins receive alerts **(TBC)**

### Audit log [6]

- [ ] Who changed what and when, for bookings, ads, prices and settings
- [ ] Filter by entity, admin and date

### Done when (against the mock backend)

- [ ] Admin changes to prices or availability appear in the customer booking flow
- [ ] In automatic mode, eligible ads skip the queue. In full manual mode, every ad appears in the queue
- [ ] Failed or incomplete screening results appear in the queue
- [ ] Only a super admin can see and change the approval mode, threshold and admin accounts
- [ ] A Buhmol admin can assign a new company Owner after verifying a recovery request
- [ ] Reports render correctly from mock data and export to CSV

---

## Backend handoff: owned by the backend developer

The UI already expects these. They're listed so nothing is lost at handoff, and each one has to match the API contract.

**Security and infrastructure** [8]

- [ ] Password hashing, rate-limited sign-in, server-side role and company-role checks on every endpoint
- [ ] Private ad file storage served by signed links
- [ ] 99.5% uptime target, daily backups kept for at least 30 days
- [ ] Customer data handled under the Nigeria Data Protection Act 2023

**Booking and availability** [4]

- [ ] Availability calculation and slot holds that expire automatically
- [ ] Locking so two customers can never be confirmed into the same last slot
- [ ] Capacity re-check on payment confirmation
- [ ] Status transitions on a schedule: Expired, Scheduled to Live, Live to Completed

**Payments** [4.3]

- [ ] Paystack or Flutterwave integration **(TBC)**
- [ ] Webhook verification as the only way a booking becomes paid, with idempotent handling
- [ ] Refunds through the gateway
- [ ] Receipt and invoice PDF generation

**Screening** [5]

- [ ] AI screening for images and video (frame sampling), with score and flags
- [ ] Approval mode logic, with failures always going to manual review

**Notifications** [7.1]

- [ ] Every email in PRD section 9.1, for customers and admins
- [ ] SMS or WhatsApp **(TBC, optional)**

**Audit**

- [ ] An audit log entry written for every admin change to a booking, ad, price or setting

---

## Open questions to resolve before the phase that needs them

| Question                                                                                                         | Blocks              | Why it matters                                            |
| ---------------------------------------------------------------------------------------------------------------- | ------------------- | --------------------------------------------------------- |
| What happens to a paid booking whose ad is rejected and never replaced before the start date?                    | Phase 2             | No status or refund path is defined                       |
| How are custom date ranges priced (for example 10 days)?                                                         | Phase 0 (mock data) | Prices only exist for 1 day, 1 week, 1 month and 3 months |
| How does an admin pay for a booking made on a customer's behalf, with no offline payment allowed?                | Phase 3             | A pay link sent to the customer is the likely answer      |
| How is an approved ad being replaced shown, given that a booking can't be Scheduled and Awaiting review at once? | Phase 2             | Needs an ad-level status separate from the booking status |
| Is an email about the hold expiring useful in a 15-minute window?                                                | Phase 2             | An in-app countdown would do that job better              |
| Can Members see receipts?                                                                                        | Phase 2             | The PRD lists receipts for Managers only                  |
| What file format does the hardware supplier need for the schedule export?                                        | Phase 3             | Defines the export                                        |
| Session cookie or bearer token for auth?                                                                         | Phase 0             | Shapes the API client and route protection                |

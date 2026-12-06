# Buhmol Media: Build Checklist

The build order is the public website first, then the customer portal, then the admin dashboard. Each item links back to `buhmol-prd.md` (section numbers in brackets) or to a PRD ID such as BC-01.

**Legend**
- `[ ]` To do
- **(TBC)** Waiting on input from Buhmol or the hardware supplier. Build it as configurable or use placeholder content, and don't hard-code it.
- **Done when** Acceptance checks for that phase, taken from PRD section 10.2.

---

## Phase 0: Foundations (needed before Phase 1)

The public site shows live locations, slots and prices (BC-02, BC-03). That data normally comes from the admin dashboard, which is built last. So the data model and seed data have to exist first.

### Project setup
- [ ] Repo, framework, linting and formatting, environments (dev, staging, prod)
- [ ] Hosting and deployment pipeline
- [ ] HTTPS everywhere [8]
- [ ] Error tracking and basic uptime monitoring (target 99.5%) [8]
- [ ] Daily database backups, kept for at least 30 days [8]

### Design system
- [ ] Brand tokens: colour, type, spacing, radius, elevation
- [ ] Mobile-first breakpoints (most customers book from a phone) [8]
- [ ] Core components: button, input, select, date picker, modal, toast, table, tabs, badge, empty state, skeleton loader
- [ ] Status badge for all 9 booking statuses, using the same names everywhere [4.1]
- [ ] Naira currency formatting (₦) used everywhere [4.3]
- [ ] Accessibility baseline: keyboard focus, contrast, labels, alt text

### Data model
- [ ] Location: name, address, map pin, photos, screen size, orientation, operating hours, estimated audience, status (Active, Coming Soon, Inactive) [6]
- [ ] Slot capacity per location (8 per day by default) [4.2]
- [ ] Packages: Full takeover, Half, Quarter, Single slot [4.2]
- [ ] Prices per location, package and duration (1 day, 1 week, 1 month, 3 months) [4.2] **(TBC)**
- [ ] Blocked dates and slots [4.2]
- [ ] Bookings and status history, holds, ads, payments, users, companies, audit log (schema only for now)
- [ ] Seed data for the three Lagos locations **(TBC: which take bookings at launch)**

### Availability engine
- [ ] Free slots per location per day = capacity minus confirmed, held and blocked slots [4.2]
- [ ] A date range is bookable only if enough slots are free on every day in it [4.2]
- [ ] Read API used by the public site and the booking calendar

---

## Phase 1: Public website

### Global
- [ ] Header with navigation, plus Sign in and Book now calls to action
- [ ] Footer with policy links, contact details and socials
- [ ] SEO basics: titles, meta descriptions, Open Graph images, sitemap, robots.txt
- [ ] Public pages load in under 3 seconds on a typical Nigerian 4G connection [8]
- [ ] Responsive on mobile, tablet and desktop
- [ ] 404 and generic error pages

### Homepage (BC-01)
- [ ] Explain the service in a clear headline
- [ ] The three Lagos locations as cards with status (Active or Coming Soon)
- [ ] "How booking works" in steps: pick a location, choose dates, upload your ad, pay, go live
- [ ] Pricing teaser with a "from ₦X" figure, linking to locations
- [ ] Main call to action into the booking flow

### Locations list
- [ ] All locations with photo, area, screen size, orientation and status
- [ ] Coming Soon locations are visible but can't be booked [BC-03]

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
- [ ] Contact page with a form that emails Buhmol

### Done when
- [ ] Visitors can see each location, its slots and prices without signing in
- [ ] Coming Soon locations cannot be booked
- [ ] Policy and spec pages are published

---

## Phase 2: Customer portal

### Authentication [3.2]
- [ ] Register with name, email, phone and password
- [ ] Choose an account type: Individual or Company
- [ ] Email verification, required before the first booking
- [ ] Sign in and sign out
- [ ] Forgot and reset password
- [ ] Rate-limited sign-in and hashed passwords [8]
- [ ] Server-side role checks on every request [8]
- [ ] States: invalid credentials, unverified email, expired reset link, suspended account

### Profile [3.2]
- [ ] Edit name, phone and contact details
- [ ] Change password

### Company accounts [3.3]
- [ ] Company details: name, CAC number (optional), business email, phone, address
- [ ] The person who registers the company becomes its Owner
- [ ] Invite members by email (each person has their own login)
- [ ] Accept an invite to an existing or new account
- [ ] Roles: Owner, Manager, Member, with permissions enforced on the server
- [ ] Remove a member: access ends immediately, and their bookings stay with the company and aren't changed
- [ ] Booking history still shows who created each booking
- [ ] Transfer ownership
- [ ] Block removing or demoting the last Owner
- [ ] Prompt to add a second Owner or Manager
- [ ] Close the company account (Owner only)
- [ ] Request account recovery when no Owner is left (the request form feeds the admin queue in Phase 3)

### Booking flow [3.4]
- [ ] Step 1: Choose a location (Active only)
- [ ] Step 2: Choose a package and date range from the availability calendar, with unavailable dates disabled
- [ ] Step 3: Price summary showing location, dates, slot details, unit price and total
- [ ] Slot hold starts at the price summary, with a visible countdown (default 15 min) [4.2] **(TBC)**
- [ ] Step 4: Upload the ad, with client and server checks for format, resolution, file size and duration
- [ ] Clear message for each failed file check
- [ ] Upload progress, retry and replace before submitting
- [ ] Ad files stored privately and served by signed links [8]
- [ ] Step 5: Accept the advertising policy and terms
- [ ] Step 6: Pay through the gateway (Paystack or Flutterwave) [4.3] **(TBC)**
- [ ] Step 7: Confirmation screen with booking reference, and the ad sent to screening
- [ ] Booking flow handles: hold expired, slots taken during checkout, upload failed, payment failed or abandoned
- [ ] Admin-created bookings can be paid by the customer (see open questions)

### Payments [4.3]
- [ ] Gateway checkout supporting card, bank transfer and USSD
- [ ] Booking marked paid only by the server-side webhook, never on the redirect alone
- [ ] Idempotent webhook handling (retried webhooks don't double-pay)
- [ ] Store the gateway reference, amount, method and time
- [ ] Capacity re-checked on payment confirmation. If the slots are gone, refund or offer other dates
- [ ] Two customers can never be confirmed into the same last slot (locking or a transaction)
- [ ] Failed payment leaves the booking in Pending payment until the hold expires
- [ ] Expired holds release capacity automatically (scheduled job) and the booking moves to Expired

### Booking lifecycle automation [4.1]
- [ ] Pending payment, then Awaiting review on payment
- [ ] Approved, then Scheduled
- [ ] Scheduled, then Live on the start date
- [ ] Live, then Completed after the end date
- [ ] Status history recorded for every change

### AI screening (runs after payment) [5.1]
- [ ] Screen images, and video by sampling frames across the full duration
- [ ] Overall score plus flags marked blocking or advisory
- [ ] Store results with the booking
- [ ] Failure, timeout or an incomplete result always goes to manual review, never auto-approval
- [ ] Automatic mode: above threshold with no blocking flags is approved, then Scheduled [5.2]

### My Bookings [3.5]
- [ ] List showing reference, location, dates, amount, payment status and booking status
- [ ] Filter by status
- [ ] Company view: all company bookings, with who created each one
- [ ] Empty state with a call to action to book
- [ ] Booking detail: ad preview, status timeline, rejection reason and note
- [ ] Replace a rejected ad, or an approved ad before its start date. The previous approved version stays scheduled until the replacement is approved [5.4]
- [ ] Cancel a booking within the configured rules, showing the refund amount before confirming [4.4]
- [ ] Customers can't cancel a Live booking
- [ ] Download a receipt or invoice

### Customer emails [7.1]
- [ ] Account registered and email verification
- [ ] Booking created and payment confirmed
- [ ] Ad approved
- [ ] Ad rejected, with the reason
- [ ] Booking goes live
- [ ] Booking completed
- [ ] Booking cancelled and refund issued
- [ ] Slot hold about to expire
- [ ] Company invite (implied by [3.3])
- [ ] SMS or WhatsApp **(TBC, optional)**

### Done when
- [ ] A customer can register, book a slot, upload an ad, pay and receive a booking reference
- [ ] Files that fail format, size or duration checks are refused with a clear message
- [ ] A customer can track a booking through every status and see a rejection reason
- [ ] A customer can replace a rejected ad and cancel within the configured rules
- [ ] A company keeps all its bookings, ads and receipts when a member is removed
- [ ] Two customers cannot be confirmed into the same last unit of capacity
- [ ] A booking becomes Scheduled only after its ad is approved, and only for its confirmed dates

---

## Phase 3: Admin dashboard

### Access and shell
- [ ] Admin sign in, separate from or role-gated within customer auth
- [ ] Roles: Admin and Super admin, checked on the server [2]
- [ ] Sidebar navigation for all modules
- [ ] Audit log writes for every change to a booking, ad, price or setting [2]

### Overview [6]
- [ ] Today's live bookings
- [ ] Ads awaiting review
- [ ] Upcoming starts in the next 7 days
- [ ] Revenue this month
- [ ] Occupancy per location

### Locations [6]
- [ ] List, add and edit locations: name, address, map pin, photos, screen size, orientation, operating hours
- [ ] Set status: Active, Coming Soon, Inactive
- [ ] Changes show on the public site immediately

### Slots and capacity [6]
- [ ] Define packages per location (duration per play, plays per day)
- [ ] Set capacity
- [ ] Block dates or slots (maintenance, reserved campaigns), with a reason

### Pricing [6]
- [ ] Set prices per location, package and duration
- [ ] Optional date-based pricing for peak periods
- [ ] Changes apply to new bookings only, and existing bookings keep their price

### Bookings [6]
- [ ] Search and filter by location, status, date and customer
- [ ] Booking detail: customer, ad, payment, status history, audit trail
- [ ] Change dates, with an availability check
- [ ] Cancel with a required reason, applying the refund rule [4.4]
- [ ] Create a booking on behalf of a customer

### Review queue [5.3]
- [ ] Queue ordered by start date, oldest submissions first within a day
- [ ] Highlight bookings starting within 48 hours **(TBC: window)**
- [ ] Review screen: ad preview (image and video player), AI score, flags, booking details, customer history
- [ ] Approve
- [ ] Reject with a reason from a list plus an optional note, both visible to the customer
- [ ] Replacement ads appear in the queue with the previous version for comparison

### Schedule [6]
- [ ] Calendar per location of Scheduled and Live bookings
- [ ] Export a location's schedule and approved ad files **(TBC: format with hardware supplier)**

### Customers [6]
- [ ] List individual and company accounts
- [ ] Detail: members, roles, booking history
- [ ] Suspend and reactivate accounts
- [ ] Recovery requests: review the evidence, assign a new Owner, remove the previous Owner, log it [3.3]

### Payments [6]
- [ ] List payments and refunds with status, gateway reference, method and amount
- [ ] Issue refunds through the gateway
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

### Audit log [6]
- [ ] Who changed what and when, for bookings, ads, prices and settings
- [ ] Filter by entity, admin and date

### Admin emails [7.1]
- [ ] Booking created and payment confirmed
- [ ] Ad needs manual review
- [ ] Booking cancelled and refund issued
- [ ] Choose which admins receive alerts **(TBC)**

### Done when
- [ ] Admin changes to prices or availability appear in the customer booking flow
- [ ] In automatic mode, eligible ads are approved automatically. In full manual mode, every ad needs an admin decision
- [ ] Failed or incomplete AI screening always sends the ad to manual review
- [ ] Only a super admin can change the approval mode, threshold or admin accounts
- [ ] A Buhmol admin can assign a new company Owner after verifying a recovery request
- [ ] Required email notifications are sent for each event
- [ ] Reports show correct figures and export to CSV

---

## Open questions to resolve before the phase that needs them

| Question | Blocks | Why it matters |
|---|---|---|
| What happens to a paid booking whose ad is rejected and never replaced before the start date? | Phase 2 | No status or refund path is defined |
| How are custom date ranges priced (for example 10 days)? | Phase 0 | Prices only exist for 1 day, 1 week, 1 month and 3 months |
| How does an admin pay for a booking made on a customer's behalf, with no offline payment allowed? | Phase 3 | A pay link sent to the customer is the likely answer |
| How is an approved ad being replaced shown, given that a booking can't be Scheduled and Awaiting review at once? | Phase 2 | Needs an ad-level status separate from the booking status |
| Is an email about the hold expiring useful in a 15-minute window? | Phase 2 | An in-app countdown would do that job better |
| Can Members see receipts? | Phase 2 | The PRD lists receipts for Managers only |
| What file format does the hardware supplier need for the schedule export? | Phase 3 | Defines the export |

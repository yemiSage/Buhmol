# Buhmol Media: MVP Requirements

Extracted from _Musol Construction & Buhmol Media, MVP Product Requirements Document (v2)_, dated Nov 4, 2026. Only the Buhmol content is kept here. Section numbers in brackets point back to the source PRD.

---

## 1. Overview and scope [2]

Buhmol Media needs a platform for booking digital billboard advertising across **three Lagos locations**, with an admin dashboard for listings, bookings and ad review.

**Delivery priority:** the Buhmol customer platform and admin dashboard start straight after the Musol public website.

**In scope**

- Billboard listings, customer accounts, booking, payment, ad upload and screening.
- Admin dashboard: locations, pricing, availability, bookings, approvals, customers, reports and settings.
- Schedule view and export of approved ads per location.

**Out of scope:** billboard screen hardware and playback software.

**What v2 added over v1:** user roles, a booking lifecycle, payment and cancellation rules, admin workflows, notifications, reporting, and full acceptance criteria.

---

## 2. User roles and permissions [4]

Four roles. Only a super admin can change the approval mode, AI thresholds or admin accounts.

| Capability                                 | Visitor       | Customer                       | Admin                   | Super admin             |
| ------------------------------------------ | ------------- | ------------------------------ | ----------------------- | ----------------------- |
| View locations, slots and prices           | Yes           | Yes                            | Yes                     | Yes                     |
| Register, sign in, manage own profile      | Register only | Yes                            | Yes                     | Yes                     |
| Create bookings, upload ads, pay           | No            | Own only                       | On behalf of a customer | On behalf of a customer |
| View booking status and history            | No            | Own only                       | All                     | All                     |
| Cancel a booking                           | No            | Own, within cancellation rules | Any                     | Any                     |
| Approve or reject ads                      | No            | No                             | Yes                     | Yes                     |
| Manage locations, pricing and availability | No            | No                             | Yes                     | Yes                     |
| Manage customers (view, suspend)           | No            | No                             | Yes                     | Yes                     |
| View reports and audit history             | No            | No                             | Yes                     | Yes                     |
| Change approval mode and AI threshold      | No            | No                             | No                      | Yes                     |
| Create and remove admin accounts           | No            | No                             | No                      | Yes                     |

- A customer is either an **individual** or a **member of a company account**. Inside a company, access is set by company roles (section 3.3 below).
- Every admin and super admin action that changes a booking, ad, price or setting is written to an **audit log** with who, what and when.

---

## 3. Customer platform [5]

### 3.1 Public pages [5.1]

| ID    | Requirement                                                                                                               | Priority |
| ----- | ------------------------------------------------------------------------------------------------------------------------- | -------- |
| BC-01 | Homepage explaining the service, the three Lagos locations and how booking works                                          | Must     |
| BC-02 | Location page per billboard: address, map, photos, screen size, orientation, operating hours, estimated audience if known | Must     |
| BC-03 | Each location shows available slots and prices. Locations not taking bookings show Coming Soon and cannot be booked       | Must     |
| BC-04 | Advertising policy page listing ads Buhmol will not accept                                                                | Must     |
| BC-05 | Ad specifications page: accepted formats, resolution, file size and duration                                              | Must     |
| BC-06 | FAQ, terms and conditions, privacy policy and contact pages                                                               | Should   |

### 3.2 Customer account [5.2]

- Register with name, email, phone and password. Choose an account type: **Individual** or **Company**.
- Verify email before the first booking.
- Sign in, sign out and reset a forgotten password.
- Edit profile and contact details.

### 3.3 Company accounts [5.3]

Bookings, ads, payments and receipts made for a company belong to the **company account**, not the person who made them. The company keeps its full history when a staff member resigns.

- A company account holds the company name, CAC registration number (optional at MVP), business email, phone and address.
- The person who registers the company becomes its **Owner**.
- The Owner invites colleagues by email. Each person signs in with their own email and password; logins are never shared.

| Company role | What they can do                                                                                               |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| Owner        | Everything a Manager can do, plus edit company details, transfer ownership and close the account               |
| Manager      | Invite and remove members, create and cancel bookings, upload ads, pay, view all company bookings and receipts |
| Member       | Create bookings, upload ads and pay; view all company bookings                                                 |

**When someone leaves**

- An Owner or Manager removes the person. Their access ends immediately.
- Their bookings, ads and receipts stay with the company. The history still shows who created each booking.
- Removing a member never cancels or changes their bookings.
- Before leaving, an Owner can transfer ownership to another member.
- A company must always have at least one Owner. The platform recommends at least two Owners or Managers.

**Account recovery**

- If the only Owner has left and nobody can manage the account, the company requests recovery from Buhmol.
- A Buhmol admin verifies the request, for example with a letter on company letterhead, CAC documents or confirmation from the registered business email.
- The admin then assigns a new Owner. The previous Owner's access is removed.
- Every recovery is recorded in the audit log.

### 3.4 Booking flow [5.4]

1. Choose a location.
2. Choose a slot package and date range from an availability calendar. Unavailable dates cannot be selected.
3. Review the price summary: location, dates, slot details, unit price and total.
4. Upload the ad file. The platform checks format, resolution, file size and duration before accepting it.
5. Accept the advertising policy and terms.
6. Pay online through the payment gateway.
7. The ad is submitted for screening and the customer receives a booking reference.

The slot is **held** for a limited period while the customer completes steps 3 to 6.

### 3.5 My Bookings [5.5]

- List of the customer's bookings with reference, location, dates, amount, payment status and booking status.
- Booking detail page showing the ad preview, status history and any rejection reason.
- Customers can replace a rejected ad. The replacement is screened and approved again before it can play.
- Customers can cancel a booking within the cancellation rules.
- Customers can download a payment receipt or invoice.

---

## 4. Booking, availability, payment and cancellation [6]

### 4.1 Booking lifecycle [6.1]

Every booking moves through a fixed set of statuses. Customers and admins see the same status names. **An ad plays only after payment and approval, within its booked dates.**

```
Pending payment ──► Awaiting review ──► Approved ──► Scheduled
      │                 │      ▲                        │
  hold lapses     fails review │ new ad             start date
      ▼                 ▼      │                        ▼
   Expired            Rejected ┘        Completed ◄── Live
```

Cancelled is possible from any state before Live, under the cancellation rules (section 4.4).

| Status          | Meaning                                             | Set by            |
| --------------- | --------------------------------------------------- | ----------------- |
| Pending payment | Slot held, payment not yet confirmed                | System            |
| Awaiting review | Paid; ad is in AI screening or manual review        | System            |
| Approved        | Ad passed screening or an admin approved it         | System or admin   |
| Scheduled       | Approved and waiting for its start date             | System            |
| Live            | Inside its booked dates                             | System            |
| Completed       | Booked dates have ended                             | System            |
| Rejected        | Ad failed review; customer may upload a replacement | System or admin   |
| Expired         | Slot hold lapsed before payment                     | System            |
| Cancelled       | Cancelled by the customer or an admin               | Customer or admin |

### 4.2 Slot model, pricing and availability [6.2]

Each billboard is sold as a share of a repeating loop that runs 24/7. A full billboard is priced at **₦15,000,000 per month**; one slot is one-eighth of that, **₦1,875,000 per month**.

**Loop structure** (proposed, to be confirmed with Buhmol and the hardware supplier)

- One loop = 120 seconds, divided into **8 slots of 15 seconds**.
- The loop repeats 720 times a day (86,400 seconds ÷ 120).
- One slot plays once every 2 minutes: 720 plays a day, 3 hours of screen time a day, about 21,600 plays a month.
- A 30-second ad uses 2 slots and is priced as 2 slots.

**Monthly packages** (per location, 30-day month)

| Package       | Slots | Share of screen | Plays per day | Price per month |
| ------------- | ----- | --------------- | ------------- | --------------- |
| Full takeover | 8     | 100%            | 5,760         | ₦15,000,000     |
| Half          | 4     | 50%             | 2,880         | ₦7,500,000      |
| Quarter       | 2     | 25%             | 1,440         | ₦3,750,000      |
| Single slot   | 1     | 12.5%           | 720           | ₦1,875,000      |

A single slot works out to about ₦87 per play.

**Duration pricing** (per slot, proposed)

| Duration | Pro-rata price | Proposed price | Adjustment              |
| -------- | -------------- | -------------- | ----------------------- |
| 1 day    | ₦62,500        | ₦80,000        | +28% short-term premium |
| 1 week   | ₦437,500       | ₦520,000       | +19% short-term premium |
| 1 month  | ₦1,875,000     | ₦1,875,000     | Base rate               |
| 3 months | ₦5,625,000     | ₦5,250,000     | About 7% discount       |

All prices are set by admins per location and can be changed without a developer.

**Time bands** (post-MVP option)

- MVP sells 24/7 slots only.
- Later, Buhmol may sell time bands: Prime (6am to 10pm, 480 loops a day) and Overnight (10pm to 6am, 240 loops a day).
- A Prime-only slot could be priced at about 80 to 85% of the 24/7 slot, as daytime plays are worth more.

**Availability rules**

- Each location has a capacity of 8 slots per day.
- A booking = location + number of slots + start date + end date.
- The availability calendar shows how many of the 8 slots are free on each day. A date range can be booked only if enough slots are free on every day in it.
- Slots are **held** when the customer reaches the price summary, for a configurable period (default 15 minutes, to be confirmed).
- Capacity is checked again when payment is confirmed. If the slots were taken, the booking is not confirmed and the customer is refunded or offered other dates.
- Expired holds release capacity automatically.
- Admins can block dates or slots (maintenance, reserved campaigns). Blocked capacity cannot be booked.
- Two customers can never be confirmed into the same last slot.

### 4.3 Payment [6.3]

All payments are made online through a payment gateway: **Paystack or Flutterwave** (final choice to be confirmed). There is no manual or offline payment.

- Customers pay by any method the gateway offers, including card, bank transfer and USSD. Bank transfers go through the gateway, not to a Buhmol account directly.
- A booking is marked paid only when the gateway's **server-side webhook** confirms the payment, never on the browser redirect alone.
- Each payment stores the gateway reference, amount, method and time.
- Failed or abandoned payments leave the booking in Pending payment until the slot hold expires.
- The customer receives a receipt by email and can download it from My Bookings.
- All amounts are in Naira (₦).

### 4.4 Cancellations and refunds [6.4]

Rules to be confirmed by Buhmol; the platform will make them configurable:

- Customers can cancel their own booking until a set number of days before the start date.
- Admins can cancel any booking and must enter a reason.
- Refund amount follows the configured rule (full, partial or none). Refunds are processed through the payment gateway.
- A Live booking cannot be cancelled by the customer.
- Cancellation releases the slot capacity immediately.

---

## 5. Ad screening and approval [7]

Every submitted ad is screened by AI before any approval decision. A super admin chooses one of two approval modes, and the mode applies to all locations.

### 5.1 AI screening [7.1]

- Screens images and video for NSFW content and the other categories in Buhmol's advertising policy (for example violence, hate symbols, weapons, drugs, gambling, alcohol or tobacco where restricted, misleading claims, and political content if restricted).
- Returns an overall score and a list of flags, each marked as **blocking** or **advisory**.
- Video is screened by sampling frames across its full duration.
- Results are stored with the booking and shown to admins.
- If screening fails, times out or returns an incomplete result, the ad goes to manual review. It is **never auto-approved**.

### 5.2 Approval modes [7.2]

| Mode                 | Ad scores above threshold, no blocking flags | Any other result     |
| -------------------- | -------------------------------------------- | -------------------- |
| Automatic approval   | Approved automatically, then Scheduled       | Sent to admin review |
| Full manual approval | Sent to admin review                         | Sent to admin review |

- The threshold and the list of blocking flags are set by the super admin.
- Every mode change is recorded in the audit log.

### 5.3 Manual review [7.3]

- Admins see a review queue ordered by booking start date, oldest submissions first within a day.
- The review screen shows the ad preview, AI score, flags, booking details and the customer's history.
- Admins approve or reject. A rejection needs a reason chosen from a list, plus an optional note; the customer sees both.
- Bookings starting within 48 hours are highlighted in the queue (window to be confirmed).

### 5.4 Replacement ads [7.4]

- A customer can replace a rejected ad, or an approved ad before its start date.
- The replacement goes through screening and approval again. The previous approved version, if any, stays scheduled until the replacement is approved.
- An ad can only play after approval and during its confirmed booking dates.

---

## 6. Admin dashboard [8]

Where Buhmol staff run the business day to day. Every module is in MVP scope.

| Module                 | What admins can do                                                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overview               | See today's live bookings, ads awaiting review, upcoming starts in the next 7 days, revenue this month and occupancy per location                                         |
| Locations              | Add and edit locations: name, address, map pin, photos, screen size, orientation, operating hours. Set status: Active, Coming Soon or Inactive                            |
| Slots and capacity     | Define slot packages per location (for example duration per play and plays per day), set capacity, block dates                                                            |
| Pricing                | Set prices per location and package. Optional date-based pricing for peak periods. Changes apply to new bookings only                                                     |
| Bookings               | Search and filter all bookings by location, status, date and customer. View detail, change dates, cancel with a reason, create a booking for a customer                   |
| Review queue           | Approve or reject ads with AI score and flags shown                                                                                                                       |
| Schedule               | Calendar view per location of all Scheduled and Live bookings. Export a location's schedule and approved ad files                                                         |
| Customers              | View individual and company accounts with their members and booking history, suspend or reactivate accounts, assign a new company Owner after a verified recovery request |
| Payments               | List payments and refunds, status, gateway reference, export to CSV                                                                                                       |
| Reports                | See section 7.2 below                                                                                                                                                     |
| Settings (super admin) | Approval mode, AI threshold and blocking flags, hold period, cancellation and refund rules, admin accounts                                                                |
| Audit log              | Who changed what and when, for bookings, ads, prices and settings                                                                                                         |

Price and availability changes made here appear in the customer booking flow immediately.

---

## 7. Notifications and reporting [9]

### 7.1 Notifications [9.1]

Email is required at launch. SMS or WhatsApp is optional and to be confirmed.

| Event                                  | Customer | Admin |
| -------------------------------------- | -------- | ----- |
| Account registered, email verification | Yes      | No    |
| Booking created / payment confirmed    | Yes      | Yes   |
| Ad needs manual review                 | No       | Yes   |
| Ad approved                            | Yes      | No    |
| Ad rejected (with reason)              | Yes      | No    |
| Booking goes live                      | Yes      | No    |
| Booking completed                      | Yes      | No    |
| Booking cancelled / refund issued      | Yes      | Yes   |
| Slot hold about to expire              | Yes      | No    |

### 7.2 Reporting [9.2]

- Bookings by location, status and period.
- Revenue by location and period, including refunds.
- Occupancy: booked capacity against total capacity, per location and day.
- Approval statistics: auto-approved, manually approved, rejected, average review time.
- All reports filter by date range and export to CSV.

---

## 8. Non-functional requirements [10.1]

These apply to the whole PRD, Buhmol included.

- **Security:** HTTPS everywhere, hashed passwords, role-based access checked on the server, rate-limited sign-in, ad files stored privately and served by signed links.
- **Data protection:** customer data handled in line with the Nigeria Data Protection Act 2023; privacy policy published.
- **Performance:** public pages load in under 3 seconds on a typical Nigerian 4G connection; upload supports files up to the agreed maximum size.
- **Availability:** target 99.5% uptime; daily database backups kept for at least 30 days.
- **Usability:** responsive on mobile first, since most customers will book from a phone.
- **Auditability:** all admin actions logged.

---

## 9. MVP acceptance criteria [10.2]

**Customer platform**

- [ ] Visitors can see each location, its slots and prices; Coming Soon locations cannot be booked.
- [ ] A customer can register, book a slot, upload an ad, pay and receive a booking reference.
- [ ] Files that fail format, size or duration checks are refused with a clear message.
- [ ] A customer can track a booking through every status and see a rejection reason.
- [ ] A customer can replace a rejected ad and cancel within the configured rules.
- [ ] A company keeps all its bookings, ads and receipts when a member is removed.
- [ ] A Buhmol admin can assign a new company Owner after verifying a recovery request.

**Admin dashboard**

- [ ] Admin changes to prices or availability appear in the customer booking flow.
- [ ] Two customers cannot be confirmed into the same last unit of capacity.
- [ ] In automatic mode, eligible ads are approved automatically; in full manual mode, every ad needs an admin decision.
- [ ] Failed or incomplete AI screening always sends the ad to manual review.
- [ ] Only a super admin can change the approval mode, threshold or admin accounts.
- [ ] A booking becomes Scheduled only after its ad is approved, and only for its confirmed dates.
- [ ] Required email notifications are sent for each event in section 7.1.
- [ ] Reports in section 7.2 show correct figures and export to CSV.

---

## 10. Open items to confirm with Buhmol [10.3]

| Item                     | Needed from                | Detail                                                                      |
| ------------------------ | -------------------------- | --------------------------------------------------------------------------- |
| Launch locations         | Buhmol                     | All three Lagos locations, and which take bookings at launch                |
| Slot packages and prices | Buhmol                     | What each booking includes, plays per day, duration per play, prices in ₦   |
| Advertising policy       | Buhmol                     | Ad categories Buhmol will not accept; which flags block auto-approval       |
| Ad specifications        | Buhmol / hardware supplier | Formats, resolution, orientation, maximum file size and duration per screen |
| AI threshold             | Buhmol                     | Auto-approval score threshold                                               |
| Payment method           | Buhmol                     | Paystack or Flutterwave; merchant account set up in Buhmol's name           |
| Cancellation and refunds | Buhmol                     | Who can cancel, the deadline, refund amount                                 |
| Slot hold period         | Buhmol                     | Default 15 minutes proposed                                                 |
| Notification channels    | Buhmol                     | Email only, or SMS/WhatsApp too; which admins receive alerts                |

Also marked "to be confirmed" inside the body of the PRD:

- Loop structure (120s loop, 8 × 15s slots), with Buhmol and the hardware supplier.
- Duration pricing table (proposed figures).
- 48-hour highlight window in the review queue.

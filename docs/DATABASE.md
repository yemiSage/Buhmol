# Database (anticipated)

A proposed schema for the backend developer. Nothing here is built. It is derived from the PRD ([buhmol-prd.md](buhmol-prd.md)) and the API types in `src/types/domain.ts`, which the backend must return. The backend developer owns the final design; treat this as a starting point that already matches the frontend.

Assumes PostgreSQL. The rules matter more than the engine: capacity checks need transactions and row locks, which any mainstream relational database provides.

## Conventions

- IDs: text with a prefix (`usr_`, `bkg_`, `loc_`), or UUIDs. The frontend treats them as opaque.
- Money: `bigint` kobo. Never `numeric` floats in application code, never formatted strings.
- Calendar days: `date`, meaning a day in Africa/Lagos. Moments: `timestamptz`.
- Every table has `created_at`; mutable tables have `updated_at`.
- Enums as Postgres enums or `text` with a `CHECK`. Values match `domain.ts` exactly.
- Soft deletes are not needed at MVP. Records customers or finance depend on (bookings, payments, ads) are never deleted.

## Entities

```
companies ─┬─< users (company members)
           └─< bookings (company-owned)
users ─────┬─< bookings (individually owned, created_by)
           └─< audit_log (actor)
locations ─┬─< location_photos
           ├─< slot_packages
           ├─< duration_prices
           ├─< blocked_periods
           └─< bookings ─┬─< booking_status_events
                         ├─< ads ──< screening_results
                         └─< payments ──< refunds
platform_settings (one row)
sessions, email_verifications, password_resets
```

## Tables

### users

| Column                 | Type                                    | Notes                                                         |
| ---------------------- | --------------------------------------- | ------------------------------------------------------------- |
| id                     | pk                                      |                                                               |
| name, email, phone     | text                                    | `email` unique, stored lowercase                              |
| password_hash          | text                                    | Argon2id or bcrypt (PRD 10.1)                                 |
| role                   | enum `customer`, `admin`, `super_admin` |                                                               |
| account_type           | enum `individual`, `company`, null      | Customers only                                                |
| company_id             | fk companies, null                      |                                                               |
| company_role           | enum `owner`, `manager`, `member`, null |                                                               |
| email_verified_at      | timestamptz null                        | `emailVerified` in the API is `email_verified_at is not null` |
| status                 | enum `active`, `suspended`              |                                                               |
| created_at, updated_at | timestamptz                             |                                                               |

Constraints: `company_id` and `company_role` are both set or both null. One `owner` per company (partial unique index on `company_id where company_role = 'owner'`).

### companies

| Column                      | Type                       | Notes           |
| --------------------------- | -------------------------- | --------------- |
| id                          | pk                         |                 |
| name, email, phone, address | text                       |                 |
| cac_number                  | text null                  | Optional at MVP |
| status                      | enum `active`, `suspended` |                 |
| created_at, updated_at      | timestamptz                |                 |

Removing a member never touches the company's bookings, ads or receipts (PRD 10.2).

### locations, location_photos

| Column                   | Type                                     | Notes                                        |
| ------------------------ | ---------------------------------------- | -------------------------------------------- |
| id, slug                 | pk, text unique                          | Slug from the name                           |
| name, area, address      | text                                     |                                              |
| lat, lng                 | numeric(9,6)                             |                                              |
| screen_size, resolution  | text                                     | Resolution as `1920 × 640`                   |
| orientation              | enum `landscape`, `portrait`             |                                              |
| operating_hours          | text                                     |                                              |
| estimated_daily_audience | integer null                             | Unknown at launch for some sites             |
| status                   | enum `active`, `coming_soon`, `inactive` | Only `active` takes bookings                 |
| slot_capacity            | smallint                                 | 8 by default (proposed loop: 8 × 15 seconds) |

`location_photos`: `id`, `location_id`, `url` (storage key), `alt`, `position`.

`fromPricePerMonth` in the API is derived (lowest single-slot monthly price), not stored.

### slot_packages, duration_prices

`slot_packages`: `location_id`, `code` (`full`, `half`, `quarter`, `single`), `name`, `slots`, `plays_per_day`. `share` is `slots / slot_capacity`.

`duration_prices`: `location_id`, `tier` (`day`, `week`, `month`, `quarter`), `days`, `price_per_slot` (kobo), `valid_from`.

Price changes apply to new bookings only (PRD 8), so bookings store their own total. Keep old rows with `valid_from` rather than updating in place, which also gives price history for the audit log. Date-based peak pricing (PRD 8, optional) can be added as rows with a date range later.

### blocked_periods

`id`, `location_id`, `start_date`, `end_date`, `slots`, `reason`, `created_by`, `created_at`. Blocked slots count against capacity like bookings.

### bookings

| Column                                      | Type             | Notes                                                                                                                  |
| ------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------- |
| id                                          | pk               |                                                                                                                        |
| reference                                   | text unique      | Customer-facing, e.g. `BHM-24A7K2`. Short, no ambiguous characters                                                     |
| location_id                                 | fk               |                                                                                                                        |
| package_code                                | enum             |                                                                                                                        |
| slots                                       | smallint         | Copied from the package at booking time                                                                                |
| start_date, end_date                        | date             | Inclusive                                                                                                              |
| status                                      | enum, 9 values   | `pending_payment`, `awaiting_review`, `approved`, `scheduled`, `live`, `completed`, `rejected`, `expired`, `cancelled` |
| payment_status                              | enum             | `unpaid`, `paid`, `refunded`, `partially_refunded`, `failed`                                                           |
| total                                       | bigint kobo      | From the quote, fixed at creation                                                                                      |
| daily_rate_per_slot, applied_tier           | bigint, enum     | Kept for receipts and disputes                                                                                         |
| owner_type, owner_user_id, owner_company_id |                  | Exactly one owner id set, matching `owner_type`                                                                        |
| created_by                                  | fk users         | A company member, or an admin booking for a customer                                                                   |
| hold_expires_at                             | timestamptz null | Set while `pending_payment`                                                                                            |
| current_ad_id                               | fk ads null      | The approved (or latest) ad                                                                                            |
| rejection_reason, rejection_note            | text null        |                                                                                                                        |
| cancellation_reason                         | text null        |                                                                                                                        |
| created_at, updated_at                      | timestamptz      |                                                                                                                        |

`ownerName`, `createdByName` and `locationName` in the API are joined, not stored.

### booking_status_events

`id`, `booking_id`, `status`, `at`, `by` (user id, or null for the system), `note`. Append-only. This is `Booking.history` in the API.

### ads, screening_results

`ads`: `id`, `booking_id`, `version` (1, 2, 3… per booking), `file_key` (private storage), `file_name`, `media_type`, `mime_type`, `size_bytes`, `width`, `height`, `duration_seconds`, `review_status` (`screening`, `awaiting_review`, `approved`, `rejected`, `superseded`), `uploaded_at`, `reviewed_by`, `reviewed_at`.

`previewUrl` in the API is a short-lived signed URL generated per request, never stored (PRD 10.1).

`screening_results`: `ad_id`, `provider`, `score` (null if failed), `flags` (jsonb: category, severity, confidence), `outcome` (`passed`, `needs_review`, `failed`), `raw` (jsonb, for debugging), `completed_at`.

A replacement ad keeps the previous approved version scheduled until the new one is approved (PRD 7.4); the old one then becomes `superseded`.

### payments, refunds

`payments`: `id`, `booking_id`, `amount`, `gateway` (`paystack` or `flutterwave`, open item), `gateway_reference` unique, `method`, `status` (`pending`, `succeeded`, `failed`), `paid_at`, `raw_webhook` (jsonb), `created_at`.

`refunds`: `id`, `payment_id`, `booking_id`, `amount`, `reason`, `status`, `gateway_reference`, `created_by`, `created_at`.

`gateway_reference` unique makes webhook handling idempotent: a repeated webhook finds the existing payment.

### platform_settings

One row: `approval_mode`, `ai_score_threshold`, `blocking_flag_categories` (text[]), `hold_minutes`, `cancellation_cutoff_days`, `refund_rule`, `partial_refund_share`, `updated_at`, `updated_by`. Every change writes an audit entry.

### audit_log

`id`, `actor_id`, `entity_type`, `entity_id`, `action`, `changes` (jsonb `{ field: { from, to } }`), `reason`, `at`. Append-only, no updates or deletes.

### sessions, email_verifications, password_resets

Standard auth tables. Store token hashes, not tokens. Sessions expire (the mock uses 12 hours) and are deleted on sign-out and on suspension.

## Capacity: the rule that needs care

PRD 6.2: two customers can never be confirmed into the same last slot, and capacity is checked again when payment is confirmed.

Used capacity for a location and day is:

```
sum(slots) of bookings covering the day where
    status in (awaiting_review, approved, scheduled, live, rejected)
    or (status = pending_payment and hold_expires_at > now())
+ sum(slots) of blocked_periods covering the day
```

`completed` bookings are in the past, so they no longer matter for new bookings. `rejected` bookings keep their slots because the customer has paid and may upload a replacement (PRD 7.4). **Open question:** how long a rejected booking can hold slots without a replacement before it's cancelled and refunded. Confirm with Buhmol.

Suggested approach:

1. Create a booking and its hold inside one transaction that locks the location row (`select … for update`), recomputes used capacity for every day in the range, and fails with `SLOTS_UNAVAILABLE` if any day would exceed `slot_capacity`.
2. Repeat the same check, under the same lock, when the payment webhook arrives. If it fails, mark the booking for refund or rebooking (PRD 6.2) instead of confirming it.
3. A scheduled job expires holds (`pending_payment` → `expired`) and moves bookings to `live` and `completed` at the start and end of each day in Lagos time.

A per-day capacity table (`location_id`, `date`, `used`) updated in the same transaction is an alternative if the range query gets slow. It isn't needed at MVP volumes.

## Indexes worth having from day one

- `bookings (location_id, start_date, end_date)` for availability.
- `bookings (owner_company_id)`, `bookings (owner_user_id)` for My Bookings.
- `bookings (status, start_date)` for the review queue and the scheduler.
- `ads (booking_id, version)` unique.
- `audit_log (entity_type, entity_id, at)`.

## Data protection

Customer data is handled under the Nigeria Data Protection Act 2023 (PRD 10.1): ad files private and served by signed links, daily backups kept for 30 days, and personal data limited to what bookings and invoices need.

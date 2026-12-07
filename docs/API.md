# API contract

The REST API the frontend expects. The backend has not been built; this document and `src/services/contracts/` are the agreement it should implement. The mock backend (`src/services/mock/`) implements the same contract in the browser today.

- **Implemented** endpoints exist in the frontend contract, the mock and the HTTP client. Changing them means changing all three.
- **Planned** endpoints are what later phases will need, derived from the PRD ([buhmol-prd.md](buhmol-prd.md)). They are proposals to agree with the backend developer, not final.

Types referenced below are in `src/types/domain.ts` and `src/types/api.ts`. Field names in JSON match them exactly (camelCase).

## Conventions

| Topic         | Rule                                                                                                                                    |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Base URL      | `VITE_API_BASE_URL`, for example `https://api.buhmol.com/v1`. Versioned in the path                                                     |
| Format        | JSON in and out. `Accept: application/json` on every request                                                                            |
| Auth          | Session cookie (`HttpOnly`, `Secure`, `SameSite=Lax`). The client sends `credentials: 'include'`. See [Authentication](#authentication) |
| Money         | Integer kobo (`Kobo`). ₦1,875,000 is `187500000`. Never floats, never formatted strings                                                 |
| Dates         | Calendar days as `YYYY-MM-DD` in Africa/Lagos time (`IsoDate`). Moments as ISO 8601 with offset (`IsoDateTime`)                         |
| IDs           | Opaque strings. The frontend never parses them                                                                                          |
| Empty success | `204 No Content`                                                                                                                        |
| Timeouts      | The client gives up after 20 seconds                                                                                                    |

### Lists

Every list endpoint takes the same query parameters and returns `Paginated<T>`.

| Parameter  | Example                 | Notes                                                            |
| ---------- | ----------------------- | ---------------------------------------------------------------- |
| `q`        | `q=lekki`               | Case-insensitive partial match on the fields each endpoint lists |
| `page`     | `page=2`                | 1-based. Default 1                                               |
| `pageSize` | `pageSize=25`           | Default 10, maximum 100                                          |
| `sort`     | `sort=startDate:desc`   | `field:asc` or `field:desc`. Allowed fields per endpoint         |
| Filters    | `status=live,scheduled` | Named per endpoint. Arrays are comma-separated                   |

```json
{
  "items": [],
  "meta": { "page": 2, "pageSize": 25, "totalItems": 42, "totalPages": 2 }
}
```

A page past the end returns `200` with empty `items` and correct `meta`, not `404`.

### Errors

Every non-2xx response has this body:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "fieldErrors": { "email": "An account already uses this email" },
    "requestId": "req_8f2a91c4"
  }
}
```

- `code` is one of the values below. The frontend branches on it, never on `message`.
- `fieldErrors` keys match request body field names; messages are shown to people as written, so write them as instructions ("Enter a valid email").
- `requestId` is shown to people on error screens so support can find the log entry.

| Code                 | HTTP | When                                                                                   |
| -------------------- | ---- | -------------------------------------------------------------------------------------- |
| `VALIDATION_ERROR`   | 422  | Input failed validation. Include `fieldErrors` when the problem is a field             |
| `UNAUTHENTICATED`    | 401  | No session or it expired                                                               |
| `FORBIDDEN`          | 403  | Signed in, but not allowed                                                             |
| `EMAIL_NOT_VERIFIED` | 403  | Action needs a verified email                                                          |
| `ACCOUNT_SUSPENDED`  | 403  | Account suspended by an admin                                                          |
| `NOT_FOUND`          | 404  | Doesn't exist, or the caller may not know it exists                                    |
| `CONFLICT`           | 409  | Valid request, but the current state doesn't allow it (cancelling a completed booking) |
| `SLOTS_UNAVAILABLE`  | 409  | The requested slots are no longer free                                                 |
| `HOLD_EXPIRED`       | 410  | The slot hold lapsed before payment                                                    |
| `TOKEN_INVALID`      | 410  | An emailed link (verification, password reset) is wrong, already used or expired       |
| `RATE_LIMITED`       | 429  | Too many attempts (sign-in, resending emails)                                          |
| `SERVER_ERROR`       | 500  | Anything unexpected                                                                    |

`NETWORK_ERROR` and `TIMEOUT` are produced by the client only.

## Authentication

**Assumption, needs agreement:** a server session in an `HttpOnly` cookie, not a bearer token in the browser. Reasons: tokens in `localStorage` can be read by any injected script, and cookies give the backend control over expiry and revocation. If the API is on a different domain from the site, it must allow credentialed CORS from the site's origin and protect state-changing requests against CSRF (for example a CSRF token header or `SameSite` plus an origin check).

The mock uses a token in `localStorage` (`buhmol.mock.session`) only because it has no server.

## Implemented endpoints

### Auth

| Method and path       | Body                  | Returns             | Notes                                                                                                                                                                          |
| --------------------- | --------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /auth/session`   |                       | `Session` or `null` | Returns `200 null` for visitors, never 401                                                                                                                                     |
| `POST /auth/sign-in`  | `{ email, password }` | `Session`           | `UNAUTHENTICATED` for a wrong email or password (one message, never say which was wrong), `VALIDATION_ERROR` for empty or malformed input, `ACCOUNT_SUSPENDED`, `RATE_LIMITED` |
| `POST /auth/sign-out` |                       | `204`               |                                                                                                                                                                                |

| `POST /auth/register` | `RegisterInput` | `Session` | Creates the account and signs it in with `emailVerified: false`, then emails a verification link. `accountType: "company"` also creates the `Company` with the person as `owner`. A taken email is `VALIDATION_ERROR` with `fieldErrors.email` |
| `POST /auth/verify-email` | `{ token }` | `User` | Works signed out (people open the email on another device). `TOKEN_INVALID` if wrong, used or older than 24 hours |
| `POST /auth/resend-verification` | | `204` | Signed in. `RATE_LIMITED` within 60 seconds of the last email. No-op when already verified |
| `POST /auth/forgot-password` | `{ email }` | `204` | Always `204`, whether or not the email has an account, so it can't reveal who is registered. Emails a link valid for 1 hour; a newer link retires older ones |
| `POST /auth/reset-password` | `{ token, password }` | `204` | `TOKEN_INVALID` as above. Ends every session of that user. Does not sign in |

`Session` is `{ user: User, expiresAt: IsoDateTime }`.

`RegisterInput` is `{ accountType, name, companyName, email, phone, password, acceptTerms }`. `companyName` is required for company accounts and ignored otherwise. `phone` accepts Nigerian mobile numbers with or without `0` or `+234`; the API stores it as `+234 803 123 4567`. Passwords need 8 to 128 characters with a letter and a number. Rules are in `src/services/contracts/schemas.ts`; the backend should enforce the same ones.

**For the backend:** email links point at the site: `/verify-email?token=…` and `/reset-password?token=…`.

### Locations

| Method and path              | Access | Returns               | Notes                                                                                                                                                                         |
| ---------------------------- | ------ | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /locations`             | Public | `Paginated<Location>` | Visitors and customers see `active` and `coming_soon`; admins also see `inactive`. Search: name, area, address. Filter: `status`. Sort: `name`, `area`, `status`, `createdAt` |
| `GET /locations/:slug`       | Public | `Location`            | `NOT_FOUND` for inactive locations unless the caller is staff                                                                                                                 |
| `POST /admin/locations`      | Admin  | `Location`            | Body: `LocationInput`. `CONFLICT` if the generated slug exists                                                                                                                |
| `PATCH /admin/locations/:id` | Admin  | `Location`            | Body: partial `LocationInput`                                                                                                                                                 |

Validation rules for `LocationInput` are in `src/services/contracts/schemas.ts`.

### Pricing and availability

| Method and path                           | Access | Returns             | Notes                                                                                                                                                                                       |
| ----------------------------------------- | ------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /locations/:id/pricing`              | Public | `LocationPricing`   | Packages and per-slot duration prices                                                                                                                                                       |
| `POST /quotes`                            | Public | `Quote`             | Body: `{ locationId, packageCode, startDate, endDate }`. `CONFLICT` if the location isn't `active`; `VALIDATION_ERROR` for past dates, end before start, or start more than 12 months ahead |
| `GET /locations/:id/availability?from&to` | Public | `DayAvailability[]` | One entry per day, inclusive. Maximum 120 days per request                                                                                                                                  |

The server calculates every price. The frontend displays `Quote.total` and never computes totals itself.

**Open item:** the PRD prices 1 day, 1 week, 1 month and 3 months. For other lengths the mock uses the daily rate of the longest tier the booking reaches (a 10-day booking uses the weekly rate). Buhmol needs to confirm this rule.

### Bookings

| Method and path                  | Access    | Returns              | Notes                                                                                                                                                                                                                                                        |
| -------------------------------- | --------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /bookings`                  | Signed in | `Paginated<Booking>` | Customers see their own bookings and their company's; staff see all. Search: reference, owner, location, creator. Filters: `status`, `locationId`, `from` and `to` (overlap). Sort: `createdAt` (default, desc), `startDate`, `total`, `status`, `reference` |
| `GET /bookings/:id`              | Signed in | `Booking`            | `NOT_FOUND` when it exists but isn't visible to the caller                                                                                                                                                                                                   |
| `POST /bookings/:id/cancel`      | Signed in | `Booking`            | Body: `{ reason }`. Rules below                                                                                                                                                                                                                              |
| `GET /bookings/:id/cancellation` | Signed in | `CancellationTerms`  | Whether the caller can cancel now and the refund they'd get. Shown before the confirm step, so the refund is never a surprise                                                                                                                                |
| `GET /bookings/:id/ads`          | Signed in | `Ad[]`               | Every uploaded version, newest first. `previewUrl` is a signed, short-lived URL                                                                                                                                                                              |
| `GET /bookings/:id/receipt`      | Signed in | `Receipt`            | `{ url, fileName }`, a short-lived PDF link. `CONFLICT` while nothing is paid                                                                                                                                                                                |

Cancellation rules (PRD 6.4, values from settings):

- Company **members** can't cancel (`FORBIDDEN`). Owners and managers can.
- `completed`, `cancelled` and `expired` bookings return `CONFLICT`.
- Only staff can cancel a `live` booking.
- Customers can cancel a paid booking until `cancellationCutoffDays` before the start date; staff any time. An unpaid hold can be cancelled at any time.
- Staff must give a reason of at least 5 characters.
- A paid booking's `paymentStatus` becomes `refunded`, `partially_refunded` or stays `paid`, per `refundRule`. The real backend issues the refund through the gateway.
- Cancelling releases capacity immediately and adds a `history` entry.

`CancellationTerms`: `{ allowed, blockedReason, lastDay, refund, refundRule }`. `blockedReason` is written for the customer ("Live bookings can only be cancelled by Buhmol. Contact support.") and is null when `allowed`. `refund` is in kobo and is 0 when nothing was paid. Customers can't read settings, so this is where they learn the refund.

### Settings

| Method and path         | Access             | Returns            | Notes                                                                                |
| ----------------------- | ------------------ | ------------------ | ------------------------------------------------------------------------------------ |
| `GET /admin/settings`   | Admin, super admin | `PlatformSettings` |                                                                                      |
| `PATCH /admin/settings` | Super admin        | `PlatformSettings` | `aiScoreThreshold` 0 to 1, `holdMinutes` 5 to 60. Every change goes to the audit log |

## Planned endpoints

Proposals for later phases. Shapes reuse the domain types.

### Phase 2: customer portal

| Method and path                                                                                                                                  | Purpose                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /me`, `PATCH /me`                                                                                                                           | Profile                                                                                                                                                         |
| `GET /companies/:id/members`, `POST /companies/:id/invitations`, `PATCH /companies/:id/members/:userId`, `DELETE /companies/:id/members/:userId` | Company members and roles (PRD 5.3). Removing a member never removes the company's bookings                                                                     |
| `POST /bookings`                                                                                                                                 | Create a booking and **hold** its slots for `holdMinutes`. Returns `Booking` in `pending_payment` with `holdExpiresAt`. `SLOTS_UNAVAILABLE` if capacity is gone |
| `POST /bookings/:id/ads/upload-url`                                                                                                              | Signed upload URL for the ad file, so files go straight to storage                                                                                              |
| `POST /bookings/:id/ads`                                                                                                                         | Register the uploaded file. Server checks format, size, resolution and duration, then starts screening                                                          |
| `POST /bookings/:id/payments`                                                                                                                    | Start payment with the gateway. Returns the gateway's checkout URL or reference                                                                                 |
| `GET /bookings/:id/receipt`                                                                                                                      | Receipt PDF                                                                                                                                                     |

Payment is confirmed **only** by the gateway's server-side webhook (`POST /webhooks/paystack` or `/webhooks/flutterwave`), never by the browser redirect (PRD 6.3). After the redirect, the frontend polls `GET /bookings/:id` until `paymentStatus` changes. Capacity is checked again when the webhook arrives.

### Phase 3: admin

| Area           | Endpoints                                                                                                                                                  |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overview       | `GET /admin/overview` (live today, awaiting review, starts in 7 days, revenue this month, occupancy)                                                       |
| Bookings       | `POST /admin/bookings` (on behalf of a customer), `PATCH /admin/bookings/:id` (change dates, with a capacity check)                                        |
| Review queue   | `GET /admin/reviews`, `POST /admin/ads/:id/approve`, `POST /admin/ads/:id/reject` (`{ reason, note }`)                                                     |
| Capacity       | `GET/POST/DELETE /admin/locations/:id/blocked-periods`                                                                                                     |
| Pricing        | `PUT /admin/locations/:id/pricing`. Applies to new bookings only                                                                                           |
| Schedule       | `GET /admin/locations/:id/schedule`, `GET /admin/locations/:id/schedule/export`                                                                            |
| Customers      | `GET /admin/customers`, `GET /admin/companies/:id`, `POST /admin/users/:id/suspend`, `POST /admin/users/:id/reactivate`, `POST /admin/companies/:id/owner` |
| Payments       | `GET /admin/payments`, `GET /admin/refunds`, CSV export                                                                                                    |
| Reports        | `GET /admin/reports/{bookings,revenue,occupancy,approvals}` with a date range, CSV export                                                                  |
| Admin accounts | `GET/POST/PATCH /admin/staff` (super admin)                                                                                                                |
| Audit log      | `GET /admin/audit-log`                                                                                                                                     |

CSV exports: return `text/csv` with `Content-Disposition: attachment`, or a short-lived download URL for large files.

## Business rules the server must enforce

The browser can't be trusted with these. The mock implements the ones marked ✓ so screens can be built against them.

| Rule                                                                                                             | Source   | Mock                                |
| ---------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------- |
| A day's booked + held + blocked slots never exceed capacity; two customers can't be confirmed into the last slot | PRD 6.2  | ✓ availability, ✗ concurrent writes |
| Holds expire after `holdMinutes` and release capacity                                                            | PRD 6.2  | ✓                                   |
| A booking is paid only on the gateway webhook                                                                    | PRD 6.3  | Phase 2                             |
| Failed or incomplete AI screening always goes to manual review                                                   | PRD 7.1  | Phase 2                             |
| Automatic approval needs a score at or above the threshold and no blocking flags                                 | PRD 7.2  | Phase 2                             |
| An ad plays only after approval and within its booked dates                                                      | PRD 6.1  | Phase 2                             |
| Only super admins change approval mode, threshold and admin accounts                                             | PRD 8    | ✓ settings                          |
| Price changes apply to new bookings only                                                                         | PRD 8    | Phase 3                             |
| Every admin action is written to the audit log                                                                   | PRD 10.1 | Phase 3                             |
| Role checks happen on the server, for every request                                                              | PRD 10.1 | ✓                                   |

## Portal additions: booking, checkout and account settings

The mock implementation and HTTP adapter expose the following additions. These are backend
contracts; HTTP mode requires the matching server implementation.

| Endpoint | Request / response | Rules |
| --- | --- | --- |
| `GET /auth/accounts` | `User[]` | Only accounts already authenticated in this browser session group; never enumerate arbitrary users. |
| `POST /auth/switch-account` | `{ userId }` → `Session` | Requires an existing valid remembered session for that account. |
| `PATCH /auth/profile` | Optional `name`, `phone`, `notifications: { bookingUpdates, productUpdates }` → `User` | Only the authenticated user's fields may change. Role, ownership and email cannot be changed here. |
| `POST /auth/change-password` | `{ currentPassword, password, confirmPassword }` → `204` | Verify the current password and invalidate other sessions for the same account. |
| `POST /bookings` | `CreateBookingInput` → `Booking` | Require a verified customer; calculate pricing and design fee server-side, validate creative, recheck capacity and create a payment hold atomically. Deduplicate `requestKey` per creating user. |
| `POST /payments/checkout` | `{ bookingId, method: 'card' \| 'bank_transfer' \| 'ussd' }` → `{ booking, redirectUrl? }` | Require booking access, valid hold and accepted price. HTTP checkout must return a secure hosted gateway URL; payment confirmation is server-owned. |

`CreateBookingInput` extends a quote request with a stable `requestKey` and `creative`. Creative is
an upload's validated metadata or `{ kind: 'design', brief }`. Mock upload metadata includes a local
`mediaKey`; HTTP deployments need a server upload flow and a server-issued asset reference instead.
Design assistance costs ₦25,000 per design. The server includes `screenTotal`, `designFee` and the
combined `total` in its quote. It derives the fee from the creative choice rather than trusting a
client-supplied amount. Mock payments simulate success and never process real funds.

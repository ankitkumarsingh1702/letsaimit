# Coaching payments

The existing React, Google sign-in, Supabase and SMTP setup is retained. A parent
sends an enrolment request and separately agrees to the displayed payment terms.
An admin accepts it with a monthly fee. With billing enabled and the saved quote
and payment consent, the backend creates a Razorpay hosted invoice and emails
the enrolment approval and payment link to the parent. A free trial never creates
a bill or a parent welcome email; its saved request alerts approved admins.

Parents pay each hosted invoice themselves. This is monthly invoicing, not an
automatic debit mandate. A return from Razorpay does not prove payment. The
server fetches and verifies the provider invoice, linked order and captured
payment before recording money received.

## Price and schedule

- Admins enter each child's monthly fee at approval. **₹6,000** is the admin
  input's starting suggestion, not a public fixed plan. ₹1 is valid for the
  user's manual payment test. Amounts are ₹1–₹1,00,000, with up to two decimals.
- First invoice: due on approval. Following calendar months: invoice on the 1st,
  due by the end of the 5th, in India Standard Time.
- Admin fee changes take effect from the **next calendar month**. The fee-change
  email and next invoice show the saved amount before payment.
  If no change is saved, the current fee continues.
- Unpaid reminders have four daily slots: **09:00, 12:00, 15:00 and 18:00 IST**.
  Each parent receives one grouped reminder per slot across their children and
  unpaid invoices. Recovery sends the current slot only, not missed reminders.
  Paid invoices are removed from reminders after provider reconciliation.
- Overdue coaching invoices retain their amount until an admin adjusts them.
  Reminders include payable monthly and one-time invoices.
- Existing fixed-price agreements and legacy team accounts retain their saved
  coaching amounts. Stopping monthly billing stops future cycles. Previously
  issued coaching invoices remain payable.

## Student payments

Open **Students → student → Payments** to see the outstanding balance, monthly
fee, invoices and activity. **Create invoice** sets an amount, due date and
description for a one-time Razorpay invoice. Its link appears in the parent's
payments and uses the existing invoice email. **Edit monthly fee** schedules the
price for the next month.

Open an unpaid invoice to adjust its amount or waive it. An issued invoice
remains in the history. The worker confirms closure with Razorpay before
creating a replacement with the new amount. A waiver creates no replacement.
If a payment arrives during the adjustment, the saved payment takes precedence.
Activity records who requested the change, when and why. Legacy accounts retain
their existing consent and fee policy.

## Month-end review

At **18:00 IST on the last calendar day**, current admins receive one summary of
the following month's active children, planned fees and expected total. Earlier
unpaid invoices appear as a separate outstanding balance. The Billing screen
shows the same upcoming-month list and allows next-month fee changes. The email
is a dated snapshot; the dashboard shows the latest saved plan.

## Saved data and interfaces

All monetary values are integer paise; currency is INR. The database owns prices,
dates, parent ownership, queue recipients, invoice identities and account states.
Only current admins can set prices or adjust unpaid invoices. Parent form
payloads cannot select charge amounts.

| Interface | Access | Result |
| --- | --- | --- |
| `get_billing_terms()` | Public | Versioned quoted-fee policy and admin input defaults only |
| `submit_registration(payload)` | Verified Google parent | Durable registration receipt; new quoted enrolments require the current policy version and explicit quoted-fee consent |
| `review_registration(p_id,p_decision,p_expected_revision,p_monthly_amount_paise)` | Current approved admin | Audited Accept/Decline; a new paid enrolment requires a valid admin quote |
| `set_monthly_coaching_fee(p_registration_id,p_amount_paise,p_expected_revision)` | Current approved admin | Audited, revision-checked fee change effective next month |
| `create_student_payment_invoice(...)` | Current approved admin | One-time invoice with a saved date, amount, description and request ID |
| `adjust_student_payment_invoice(...)` | Current approved admin | Audited adjustment or waiver for an eligible unpaid invoice, with provider reconciliation |
| `list_my_billing()` | Verified Google parent | That user's invoice history and billing accounts |
| `list_admin_billing()` | Current approved admin | Saved invoices, accounts and aggregate totals |
| `cancel_billing_account(p_registration_id,p_expected_revision)` | Current approved admin | Audited stop of future billing, guarded by revision |
| `billing-worker` | Backend bearer only | Bounded create/reconcile/email jobs; request bodies choose no bills or recipients |
| `razorpay-webhook` | Valid Razorpay raw-body HMAC | Durable event receipt before acknowledgement |

The parent and admin dashboards use compact single-line rows, status/search
filters, payment/invoice links and saved-row CSV. The parent sees child, month,
fee, due date, total and status. Global totals are independent of filters. They
show gross captured payments, processed refunds and outstanding balances. Net
received is captured minus refunds; this is not a claim about bank settlements,
provider fees or tax accounting. Invoice lists return the latest 1,000 records
with an explicit limit notice; aggregate totals cover all authorized invoices.

Private snapshots refresh silently while the tab is visible and on focus. A
changed/revoked identity cannot keep using another account's data. Payment status
is never optimistically marked paid in the browser.

## Backend setup

Use the ordered migrations in `supabase/migrations/` and the release procedure in
[README-SHEET-DEPLOYMENT.md](README-SHEET-DEPLOYMENT.md). The billing migration
starts **disabled**. It does not backfill old accepted requests or charge an
existing parent. Keep the target explicit: `nlgfcmywgwibvmbsgkox` is UAT.

Deploy the two functions with their entrypoints and shared modules. Both disable
the gateway's legacy JWT guard because each has its own authentication boundary:
the worker's backend bearer and the webhook's Razorpay signature. This does not
make their protected actions anonymous.

The billing worker reuses the existing backend SMTP settings and
`NOTIFICATION_CRON_SECRET`. Additional backend-only settings are:

```text
RAZORPAY_KEY_ID
RAZORPAY_KEY_SECRET
RAZORPAY_WEBHOOK_SECRET
```

Never put these values in `VITE_*`, a browser bundle, Git, screenshots or logs.
The live-key ID must start `rzp_live_`. A test-key fallback is not enabled by this
release. Secrets are provisioned in the selected Supabase project, not copied
between environments.

Create a live Razorpay webhook pointing to:

```text
https://nlgfcmywgwibvmbsgkox.supabase.co/functions/v1/razorpay-webhook
```

Select `invoice.paid`, `invoice.partially_paid`, `invoice.expired`,
`payment.authorized`, `payment.captured`, `payment.failed`, `refund.created`,
`refund.processed` and `refund.failed`. The webhook secret must exactly match
the backend setting. Alerts go to the confirmed operator email.

The worker URL belongs in the Vault entry `letsaimit_billing_worker_url`.
The existing Vault worker secret is reused by the minute scheduler. Enable
`private.billing_settings.enabled` only after a read-only live-credential check,
the active provider webhook configuration, signature/deduplication intake checks
and the current quoted-fee policy are verified. Distinguish a locally signed smoke
event from actual Razorpay delivery: the first captured-payment event is verified
after the payer completes checkout. Preserve previously agreed coaching prices.

For an existing target migrating from daily late fees, apply the forward
removal migration and deploy the updated billing worker. Verify that active
balances contain only monthly invoices. Confirm cancellation of issued unpaid
late-fee invoices through Razorpay. Reconcile any uncertain prior creation by
its saved receipt, and retain captures and refunds in the accounting history.

## Financial reliability

- Each registration has one scheduled monthly invoice per cycle. One-time and
  replacement invoices have their own records. A durable creation job records
  the intent before the provider request.
- Razorpay invoice creation has no documented general idempotency header. An
  ambiguous create is reconciled by its stable receipt; it is never blindly
  repeated. A bounded/incomplete scan needs operator attention, not another bill.
- Webhook signatures cover the exact raw bytes. Event IDs and payload hashes
  deduplicate retries. No invented five-minute cutoff rejects legitimate delayed
  provider delivery. Unknown early events remain available for later matching.
- A provider snapshot must match the saved receipt, amount, INR currency, invoice,
  order and payment. Authorization alone is not captured revenue. Refund totals
  include processed refunds only. Reordered events cannot reduce saved captures
  or refunds, or double-count them.
- A nullable reverse payment invoice reference is accepted only when the owned
  provider invoice names that exact payment and its current reported order
  matches. A conflicting nonempty reference still fails. An explicit captured
  payment with zero provider refunds and zero saved refunds needs no refund-list
  request; unknown, positive or stale refund evidence retains the exact-payment
  processed-refund check. A failed refund lookup is never treated as zero.
- Reminders reconcile the parent bill first, then recheck the durable job.
  Retry/lease state survives worker errors. Repeated failed reconciliation uses
  an operational cooldown of 15 minutes, 1 hour, 6 hours, then 24 hours; failure
  never advances the verified `checked_at` timestamp. A valid saved provider
  snapshot or changed provider binding clears this cooldown. New verified
  provider events can recover payments promptly through the existing checks.
- Before SMTP, workers confirm a durable send boundary and current eligibility.
  Known nonacceptance can retry with the existing bound. If SMTP acceptance or
  its database acknowledgement is uncertain, the job becomes `unconfirmed`
  and is not automatically resent. This avoids a blind second dispatch and
  does not claim exactly-once inbox delivery. Stable message IDs remain.
- Grouped reminders reconcile pending invoices in bounded chunks across retries
  before sending a complete outstanding total. A large parent group must make
  progress rather than permanently defer or send a partial total.
- Fee edits check the account revision and retain who changed what and when.
  A superseded fee notice is not sent as the current fee. Month-end emails check
  current admin membership before sending and are deduplicated per recipient/month.
- A browser sign-in does not grant admin access. Existing current-membership
  checks and account ownership remain separate capabilities.

Razorpay's API creates [non-GST invoices](https://razorpay.com/docs/api/payments/invoices/create-with-details).
This release does not invent a tax invoice, issue refunds, change bank accounts,
capture unrelated payments or configure an automatic debit mandate. Its hosted
invoice model also avoids the ₹5 authentication amount associated with some
[future-start subscription mandates](https://razorpay.com/docs/payments/subscriptions/workflow).
See the provider's [issued-invoice restrictions](https://razorpay.com/docs/api/payments/invoices/update),
[signature validation](https://razorpay.com/docs/webhooks/validate-test) and
[webhook delivery rules](https://razorpay.com/docs/webhooks/best-practices).

## Activation evidence

Source, automated tests, applied migrations, deployed functions and actual live
payments are recorded separately in [docs/RELEASE-PARITY.md](docs/RELEASE-PARITY.md).
A successful build is not evidence of a live charge. The user completes manual
payment testing through Razorpay Checkout, with an admin-selected ₹1 quote if
desired. Automated verification uses mocked provider/SMTP calls and local SQL;
no test should mark a live bill paid by editing the database or trusting a redirect.

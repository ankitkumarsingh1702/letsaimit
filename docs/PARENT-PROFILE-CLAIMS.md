# Parent profile pre-onboarding and claim contract

This extends the existing Google identity, private parent dashboard and Gmail worker. Private imported profiles are independent of submitted registrations, admissions, billing and acquisition metrics. Importing creates neither Auth users nor consent. Invitation delivery is disabled by default and has a distinct owner-operated gate.

## Data and operator boundaries

`stage_parent_profile_family(p_payload jsonb)` is service-only. Payload:

```
{importKey, source:{spreadsheetId,sheetId,rowNumber}, email,parentName,phone,
 phoneCountry,community,address,eligible,holdReason,
 children:[{childName,age,school,sport,community,linkedRegistrationId?}]}
```

`importKey` is a bounded idempotency key, not an email lookup. Repeating the exact canonical input returns the original family; changed input fails PT409. Source fields are exact verified spreadsheet provenance. Every child receives a stable UUID. An optional linkedRegistrationId is an explicitly reviewed mapping: it must already belong to a live Google Auth identity with the exact target email, and claim checks that owner ID again. No email/phone/name-based automatic attachment occurs. Staging creates an eligible parent-only allowlist entry, never admin membership. Green but inactive or ambiguous rows must be held; missing identities are not invented.

Family projection:

```
{id,revision,parentName,email,phone,phoneCountry,community,address,
 children:[{id,childName,age,school,sport,community,linkedRegistrationId}],
 claimedAt,profileComplete}
```

All data fields are strings (unknown is an empty string); IDs are UUID strings; revision is a positive integer; linkedRegistrationId and claimedAt may be null. ProfileComplete requires parentName/phone and every child's name/age; programme, school and address may remain pending. Bounds: parentName/childName120, school/community160, sport80, address500; optional staging E.164 phone 7–15 digits, phoneCountry ISO2 uppercase (IN requires +91 and ten local digits), optional staging age canonical string1–17. Claim/save require parentName, valid phone and all child names/ages. At most ten children. Parent corrections use the same fields and exact existing child IDs, excluding email, provenance and linkage IDs. Reviewed linked-registration fields fill missing values only before claim. A null correction payload materializes that reviewed view on claim; afterwards explicit empty optional fields remain empty and never restore legacy values.

## Authenticated parent RPCs

- `preview_parent_profile_claim(p_token text)`: verifies real current Google identity and exact approved email against live auth.users confirmed email/provider and the verified Google auth.identities record; JWT user metadata cannot substitute for this. Returns `{family,expiresAt,consentVersion:'2026-12-24',termsVersion:'2026-11-05',claimed:false}`. It is read-only and never consumes or activates anything.
- `confirm_parent_profile_claim(p_token text,p_expected_revision bigint,p_consent jsonb,p_profile jsonb default null)`: requires `{guardianConsent:true,termsAccepted:true,consentVersion:'2026-12-24',termsVersion:'2026-11-05'}` and optional corrected profile. Atomically binds owner, records actual consent time/version and consumes one invitation. Returns `{ok:true,family,claimedAt,duplicate}`. Exact same-owner retries (same original consent, corrections and expected revision) are idempotent; changed retries return PT409; another actor cannot claim/replay.
- `list_my_parent_profiles()`: `{families:[family]}` for the current authenticated owner only. No table access is granted.
- `save_my_parent_profile(p_family_id uuid,p_expected_revision bigint,p_profile jsonb)`: owner-only canonical profile corrections with revision conflict protection, returns `{ok:true,family}`. Identity email, original source and reviewed ownership links remain immutable.

Invitations use 32 random bytes as exactly 64 lowercase hex characters. Link format is `/parent/claim/#token=<token>`. Frontend scrubs the fragment before SDK/analytics initialization; raw token only travels in an authenticated RPC POST body and bounded temporary session storage through OAuth. No link GET, email scanner, preview or sign-in consumes a token. Wrong email, invalid/expired/revoked tokens and unavailable invitations return the same PT410 response without child data. Invalid Google/deleted identity:42501; validation:22023; stale edit:PT409. Auth/account switches discard private responses.

## Admin progress and draft queue

`list_parent_profile_onboarding()` is current-admin only and returns `{dispatchEnabled,families:[{...family,state,eligible,holdReason,source,readinessIssues,invitation}]}`. `invitation` is null or `{id,state,expiresAt,sentAt,attempts,failureCode,ccRequired,ccRecipients,deliveryReceipt}`; no raw token/hash/lease is exposed. States distinguish unclaimed/claimed/held and queued/SMTP accepted/uncertain delivery. SMTP acceptance is not inbox delivery. The admin view accepts older projections without the three CC fields. Historic invitations have `ccRequired:false` and null CC snapshot/receipt; missing receipts never imply successful or zero delivered copies.

`create_parent_profile_invitation(p_family_id uuid,p_expected_revision bigint,p_expires_at timestamptz)` is current-admin/service-only. It creates a draft pending outbox, with expiry 10minutes–7days from now, and returns `{ok:true,family,invitation}`. Exact live pending/current invitation is returned without generating duplicates. It never enables the delivery gate or sends mail. `cancel_parent_profile_invitation(p_family_id uuid,p_expected_revision bigint)` revokes the invitation and returns `{ok:true,family}`. Claimed or in-flight/uncertain sends cannot be silently resent. `set_parent_profile_dispatch(p_enabled boolean)` is service-only; release saves leave it OFF until the owner has informed the user before mail.

## Existing worker delivery duty

All RPCs below are service-only:

1. `claim_parent_claim_email()` → null or `{id,leaseToken,attempt}`. Maximum5 attempts; expired leases become uncertain, not automatic resend.
2. `prepare_parent_claim_email(p_id uuid,p_lease_token uuid)` → null or `{id,recipientEmail,ccRequired,invitation:{parentName,expiresAt}}`. Rechecks current gate, eligible allowlist/profile, unclaimed state, exact stored recipient and expiry.
3. Worker creates random token in memory; `set_parent_claim_email_token(p_id,p_lease_token,p_token_hash text)` → boolean stores only64hex SHA256 digest.
4. New invitations default to `ccRequired:true` after forward migration39. Worker parses private `PARENT_CLAIM_CC_EMAILS` as a JSON array of strict single mailboxes, case-normalizes/deduplicates to exactly two different addresses, then calls `begin_parent_claim_email_send_cc(p_id,p_lease_token,p_expected_recipient_email,p_cc_recipients text[])`. This rechecks the same parent boundaries/hash and both configured recipients' current admin membership, under locks. It snapshots the canonical pair and returns `{ok:true,ccEmails,ccHeaderEmails,uniqueEnvelopeCount}`. To is always the exact guardian; an admin matching To is omitted from the Cc header and receives the message only once. The two admin roles still retain their acceptance status. The claim link only works after this send boundary.
5. `finish_parent_claim_email_cc(p_id,p_lease_token,p_receipt jsonb,p_failure_code text default '')` validates the bounded fixed receipt `{phase:'not_attempted'|'smtp',parent,cc:[status,status],uniqueEnvelopeCount}`. Statuses are `accepted`, `rejected`, `unknown`, or `not_attempted`; the latter is allowed only for an entirely unattempted send. SMTP requires the saved send-boundary snapshot and matching unique envelope count. The durable receipt adds `version:1` and bounded `attempt`. Raw SMTP text, tokens, bodies and arbitrary fields are rejected. Guardian accepted becomes `sent` even when CC is partial; any CC accepted while guardian is not accepted, or any unknown result, becomes `unconfirmed` unless guardian acceptance already establishes sent. Only a fully proven rejection or entirely unattempted send may clear the hash and retry with existing bounded backoff. Receipt-write retries never repeat SMTP. SMTP RCPT acceptance in an error is not proof the message was accepted. Admin progress reports role counts and distinct envelope count, never inbox delivery.

The original `begin_parent_claim_email_send(p_id,p_lease_token,p_expected_recipient_email)` and `finish_parent_claim_email(p_id,p_lease_token,p_outcome,p_failure_code)` remain available for historical `ccRequired:false` rows and refuse all CC-required rows. Their original `sent`/`not_sent`/`unconfirmed` behavior is retained. Migration39 requires the parent gate OFF and no pending/in-flight legacy invitation, adds only the three private columns and the service-only protocol, and preserves the five historical sent invitations and their valid tokens without fabricating a copy receipt. Worker bytes must be deployed and verified before the forward migration. Child details remain absent from email templates.

Mail duty shares the existing worker's time/job budget and SMTP transport. It uses no new sender, credential, provider or subscription. The CC setting is private target configuration; actual addresses are never committed. Generic notification mail is unchanged. Hashes are never returned/logged. Gate stays OFF in UAT and production until separately authorized dispatch and the user has been informed of the concrete batch. Cancellation, loss of eligibility and account deletion invalidate claims; parent profile deletion hooks scrub imported personal fields and cancel claim jobs without altering the existing registration/payment deletion contract.

## Required verification

Full migration-chain tests cover idempotent import, source bounds, no new Auth/registrations/billing/acquisition writes, access/RLS, explicit reviewed mappings, exact Google email, read-only preview/list, consent/revision validation, sibling preservation, owned projections/corrections, replay/expiry, send gating/current rechecks, hash-only storage, uncertain-delivery quarantine, and deletion. Mounted tests cover OAuth token handling/account switch, unchecked consent and draft retention; actual mocked SMTP tests cover the new worker duty. Apply the same tested source on UAT before production. No real test email or payment is a release prerequisite.

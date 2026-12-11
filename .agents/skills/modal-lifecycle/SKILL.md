---
name: modal-lifecycle
description: "Mandatory lifecycle, auto-close, reset, focus, and post-close confirmation standards for every modal, dialog, and drawer in LetsAimIt. Use whenever creating, editing, or reviewing any modal, `<dialog>`, drawer, or overlay form in this repository."
---

# LetsAimIt Modal & Dialog Lifecycle Standard

Apply this standard to **every** form, submission, confirmation, or action modal (`<dialog>`, drawer, or overlay) in the LetsAimIt repository.

## 1. Auto-Close After Confirmed Submission or Action (Mandatory)

- **Always close automatically on confirmed success:** Whenever a user completes a modal's primary action (submitting a registration/trial/enquiry form, saving edits, confirming an approval/decline/fee update/billing stop, or confirming account/access removal), the modal **MUST close automatically** once the backend/storage receipt is confirmed (`result.ok === true` or verified save receipt).
- **Never leave a completed form modal stuck open** on an inline "Thank you / Saved" panel waiting for the user to hunt for an `X` button.
- **Close synchronously + update React state:** Call `if (dialogRef.current?.open) dialogRef.current.close();` (and remove any body scroll-lock class such as `form-open`) immediately alongside `onClose()`, so the native top-layer `<dialog>` disappears with zero flicker.

## 2. Reset State & Clear Drafts on Success

- Reset form inputs, multi-step counters (e.g. `societyStep = 1`), checkboxes/consents, validation errors, and submission idempotency IDs before or as the modal closes.
- Reopening the modal later must show a clean, empty form — never stale submitted answers or an old success message.

## 3. Show Post-Close Confirmation Outside the Modal

- Move user confirmation to a **non-blocking page-level toast or status banner** (`role="status"`, auto-dismissing with an explicit dismiss button) so the user sees immediate proof that their submission succeeded after the modal closes (for example, `RegistrationNotice` on public/parent pages or `adm-toast` / `billing-notice` in dashboards).
- Preserve existing identity/privacy boundaries: authenticated confirmation notices must remain bound to the verified `userId` and clear on sign-out or account switch, and external handoff links (e.g. WhatsApp) must validate safe `https://wa.me/` or `https://api.whatsapp.com/` URLs only.

## 4. Keep the Modal Open on Errors, Validation, Conflicts, or Stale Replies

- **Never close** when client-side validation fails, a network/server error occurs, a revision conflict is returned, or a response is stale/unconfirmed/belongs to a switched account.
- Preserve the user's entered answers, focus the first invalid field or error alert (`role="alert"`), and let them fix or retry safely.
- Lock close actions (`Escape`, backdrop click, `X` button) while an in-flight mutation (`busy` / `saving`) is executing to prevent accidental double-submission or lost state.

## 5. Standard Modal UX, Accessibility & Form-Control Hygiene

- Use native `<dialog>` opened via `showModal()`, with `aria-labelledby`, `Escape` (`onCancel`), backdrop outside-click close (checking pointer bounds on `dialog` itself), and focus restoration to the opener element when closed.
- Prevent horizontal clipping on tablets and small viewports (`width: min(<max>, 100% - 32px)` and `max-height: calc(100dvh - 32px)` with `overflow: auto`).
- Custom-styled `<select>` wrappers inside modals (`.fm-select-wrap select`) must include `-webkit-appearance: none; appearance: none; background-image: none;` and `::picker-icon { display: none; }` so browsers never render duplicate dropdown triangles.
- **Strict Typography Schema:** Every modal, dialog, and drawer must use `var(--font-body)` (`Plus Jakarta Sans`) exclusively, map every text size/line-height strictly to the shared `--type-*` / `--line-*` tokens from `src/styles/site.css` (split-modal display titles `--type-h2`, modal/drawer headings `--type-h3`, field/button/section labels `--type-label`, primary CTAs `--type-action`, body & form inputs `--type-body`, descriptions/facts/errors `--type-caption`, secondary notes/legal `--type-legal`), use weights `400`, `600`, or `700` only (never `500`, `650`, or `750`), and never render text below `12px` (`--type-legal`).

## 6. Required Verification Checklist

Before finishing any PR that adds or modifies a modal:

1. Verify that **every** confirmed success path in the modal resets state, closes the `<dialog>`, and surfaces a post-close confirmation notice.
2. Verify that validation failures and server errors keep the modal open with the draft intact.
3. Add or update automated tests in `tests/modalLifecycle.test.js` (or the feature's UI test file) and run `npm test` and `npm run build`.
4. Visually verify desktop (`1440×900`) and mobile (`390×844`) rendering, dropdown controls, and close behavior before deploying to UAT.

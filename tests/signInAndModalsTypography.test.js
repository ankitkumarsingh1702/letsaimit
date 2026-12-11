import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

function extractDialogRules(css, selectorPrefix) {
  return css
    .split("\n")
    .filter((line) => line.includes(selectorPrefix))
    .join("\n");
}

test("Sign-in and all modal/dialog stylesheets strictly follow the unified Plus Jakarta Sans token schema", async () => {
  const [
    signInCss,
    avatarCss,
    siteUpdatesCss,
    registrationCss,
    accountDeletionCss,
    requestDetailCss,
    billingCss,
    parentTrackerCss,
    adminCss,
    siteCss,
  ] = await Promise.all([
    readFile(new URL("../src/styles/sign-in.css", import.meta.url), "utf8"),
    readFile(new URL("../src/components/profile-avatar.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/site-updates.css", import.meta.url), "utf8"),
    readFile(new URL("../src/features/registration/registration.css", import.meta.url), "utf8"),
    readFile(new URL("../src/features/account/account-deletion.css", import.meta.url), "utf8"),
    readFile(new URL("../src/features/admin/request-detail.css", import.meta.url), "utf8"),
    readFile(new URL("../src/features/billing/billing.css", import.meta.url), "utf8"),
    readFile(new URL("../src/features/parent/parent-tracker.css", import.meta.url), "utf8"),
    readFile(new URL("../src/features/admin/admin.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/site.css", import.meta.url), "utf8"),
  ]);

  // 1. Broken "Google Sans" font-face and fallback are completely gone from sign-in.css.
  assert.doesNotMatch(signInCss, /Google Sans/i, "sign-in.css must not reference missing Google Sans font");
  assert.match(
    signInCss,
    /\.signin-google\s*\{[^}]*font-family:\s*var\(--font-body\);[^}]*font-size:\s*var\(--type-action\);[^}]*line-height:\s*var\(--line-action\);[^}]*font-weight:\s*600;/s,
  );

  // 2. Full stylesheets dedicated to Sign-In and modals must have zero hardcoded px/rem font sizes
  //    and zero banned intermediate font weights (500, 650, 750).
  const strictFullFiles = [
    ["sign-in.css", signInCss],
    ["profile-avatar.css", avatarCss],
    ["site-updates.css", siteUpdatesCss],
    ["registration.css", registrationCss],
    ["account-deletion.css", accountDeletionCss],
    ["request-detail.css", requestDetailCss],
  ];

  for (const [name, css] of strictFullFiles) {
    assert.doesNotMatch(
      css,
      /font-size\s*:\s*\d+(?:\.\d+)?(?:px|rem)/i,
      `${name} must use --type-* tokens instead of hardcoded px/rem font sizes`,
    );
    assert.doesNotMatch(
      css,
      /\bfont\s*:\s*(?:\d+\s+)?\d+(?:\.\d+)?(?:px|rem)/i,
      `${name} must not use hardcoded px/rem sizes in font shorthand`,
    );
    assert.doesNotMatch(
      css,
      /font-weight\s*:\s*(?:500|650|750)\b/i,
      `${name} must only use allowed weights (400, 600, 700)`,
    );
    assert.doesNotMatch(
      css,
      /\bfont\s*:\s*(?:500|650|750)\b/i,
      `${name} must not use banned weights in font shorthand`,
    );
  }

  // 3. Dialog-scoped sections in shared dashboard CSS files must also strictly use tokens & allowed weights.
  const dialogSlices = [
    ["billing.css (.billing-dialog*)", extractDialogRules(billingCss, ".billing-dialog") + "\n" + extractDialogRules(billingCss, ".billing-close") + "\n" + extractDialogRules(billingCss, ".billing-invoice-heading") + "\n" + extractDialogRules(billingCss, ".billing-facts") + "\n" + extractDialogRules(billingCss, ".billing-fee-field") + "\n" + extractDialogRules(billingCss, ".billing-month-item")],
    ["parent-tracker.css (.parent-feedback-*)", extractDialogRules(parentTrackerCss, ".parent-feedback-dialog") + "\n" + extractDialogRules(parentTrackerCss, ".parent-feedback-facts")],
    ["admin.css (.adm-dialog*)", extractDialogRules(adminCss, ".adm-dialog")],
  ];

  for (const [label, slice] of dialogSlices) {
    assert.ok(slice.trim().length > 0, `${label} must exist`);
    assert.doesNotMatch(
      slice,
      /font-size\s*:\s*\d+(?:\.\d+)?(?:px|rem)/i,
      `${label} must use --type-* tokens only`,
    );
    assert.doesNotMatch(
      slice,
      /\bfont\s*:\s*(?:\d+\s+)?\d+(?:\.\d+)?(?:px|rem)/i,
      `${label} must not use hardcoded px/rem sizes in font shorthand`,
    );
    assert.doesNotMatch(
      slice,
      /font-weight\s*:\s*(?:500|650|750)\b/i,
      `${label} must only use allowed weights (400, 600, 700)`,
    );
    assert.ok(slice.includes("var(--font-body)"), `${label} must bind var(--font-body)`);
    assert.ok(slice.includes("var(--type-h3)"), `${label} must use var(--type-h3) for dialog headings`);
  }

  // 4. Public dialogs in site.css explicitly bind var(--font-body).
  for (const selector of [".media-dialog", ".contact-dialog", ".photo-gallery-dialog"]) {
    const escaped = selector.replace(".", "\\.");
    assert.match(
      siteCss,
      new RegExp(`${escaped}\\s*\\{[^}]*font-family:\\s*var\\(--font-body\\);`, "s"),
      `${selector} must explicitly declare font-family: var(--font-body)`,
    );
  }
});

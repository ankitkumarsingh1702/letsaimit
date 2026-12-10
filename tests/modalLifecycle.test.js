import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

async function loadModules() {
  const [{ createServer }, React, { renderToStaticMarkup }] = await Promise.all([
    import("vite"),
    import("react"),
    import("react-dom/server"),
  ]);
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: "custom" });
  const contactDialog = await vite.ssrLoadModule("/src/components/ContactDialog.jsx");
  const registrationNotice = await vite.ssrLoadModule("/src/features/registration/RegistrationNotice.jsx");
  const adminAuth = await vite.ssrLoadModule("/src/context/AdminAuth.jsx");
  return { vite, React, renderToStaticMarkup, contactDialog, registrationNotice, adminAuth };
}

test("society modal submission helper resets, closes modal, and emits post-close notice", async () => {
  const { vite, contactDialog } = await loadModules();
  try {
    const order = [];
    let notified = null;
    const ok = contactDialog.completeSocietySubmission({
      saved: true,
      handoffUrl: "https://wa.me/918868886074?text=Hello",
      onReset: () => order.push("reset"),
      onClose: () => order.push("close"),
      onNotify: payload => { order.push("notify"); notified = payload; },
    });
    assert.equal(ok, true);
    assert.deepEqual(order, ["reset", "close", "notify"]);
    assert.deepEqual(notified, {
      mode: "society",
      saved: true,
      handoffUrl: "https://wa.me/918868886074?text=Hello",
    });
  } finally {
    await vite.close();
  }
});

test("RegistrationNotice renders safe post-close confirmation for society enquiries and rejects unsafe URLs", async () => {
  const { vite, React, renderToStaticMarkup, registrationNotice, adminAuth } = await loadModules();
  try {
    const safeHtml = renderToStaticMarkup(
      React.createElement(
        adminAuth.AdminAuthProvider,
        null,
        React.createElement(registrationNotice.default, {
          notice: { mode: "society", saved: true, handoffUrl: "https://wa.me/918868886074?text=Hi" },
          onDismiss: () => {},
        }),
      ),
    );
    assert.match(safeHtml, /Society enquiry received/);
    assert.match(safeHtml, /Continue in WhatsApp/);
    assert.match(safeHtml, /https:\/\/wa\.me\/918868886074\?text=Hi/);

    const unsafeHtml = renderToStaticMarkup(
      React.createElement(
        adminAuth.AdminAuthProvider,
        null,
        React.createElement(registrationNotice.default, {
          notice: { mode: "society", saved: false, handoffUrl: "javascript:alert(1)" },
          onDismiss: () => {},
        }),
      ),
    );
    assert.match(unsafeHtml, /WhatsApp message ready/);
    assert.doesNotMatch(unsafeHtml, /javascript:/);
  } finally {
    await vite.close();
  }
});

test("all action modals enforce automatic close on confirmed completion and select CSS hides duplicate picker icons", async () => {
  const [contactSrc, detailSrc, reviewSrc, deleteSrc, siteCss, skillSrc] = await Promise.all([
    readFile(new URL("../src/components/ContactDialog.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/features/admin/RequestDetail.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/features/admin/ReviewDecision.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/features/account/DeleteAccountPanel.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/site.css", import.meta.url), "utf8"),
    readFile(new URL("../.agents/skills/modal-lifecycle/SKILL.md", import.meta.url), "utf8"),
  ]);

  assert.match(contactSrc, /completeSocietySubmission\(/, "Society modal must reset, close, and notify after submit");
  assert.match(contactSrc, /if \(dialogRef\.current\?\.open\) dialogRef\.current\.close\(\)/, "ContactDialog must close native dialog immediately");
  assert.match(detailSrc, /if \(dialogRef\.current\?\.open\) dialogRef\.current\.close\(\);\s*onClose\?\.\(\);/, "RequestDetail must auto-close on follow-up save");
  assert.match(detailSrc, /onCompleted=\{\(\) => \{ if \(dialogRef\.current\?\.open\) dialogRef\.current\.close\(\); onClose\?\.\(\); \}\}/, "RequestDetail must auto-close after confirmed review decision");
  assert.match(reviewSrc, /onCompleted\?\.\(result\)/, "ReviewDecision must notify parent drawer to close on confirmed decision");
  assert.match(deleteSrc, /if \(dialog\.current\?\.open\) dialog\.current\.close\(\);\s*onClose\(\);/, "DeleteAccountConfirmation must auto-close on confirmed deletion");
  assert.match(siteCss, /-webkit-appearance:\s*none;/, "Select wrapper must disable WebKit native dropdown icon");
  assert.match(siteCss, /\.fm-select-wrap select::picker-icon\s*\{\s*display:\s*none;\s*\}/, "Select wrapper must hide modern Chromium picker icon");
  assert.match(skillSrc, /name:\s*modal-lifecycle/, "Project-local modal-lifecycle skill must exist");
});

import * as React from "react";
import { PARENT_CAMPAIGN_LINKS } from "../../lib/parentAcquisition.js";
import ActionNotice from "../../components/ActionNotice.jsx";

const PRESETS = Object.freeze([
  { key: "whatsappBasketball", label: "WhatsApp · Basketball", basketball: true },
  { key: "instagramBasketball", label: "Instagram · Basketball", basketball: true },
  { key: "whatsappProgramme", label: "WhatsApp · Coaching programmes", basketball: false },
  { key: "instagramProgramme", label: "Instagram · Coaching programmes", basketball: false },
]);

export function parentCampaignContent(key) {
  const preset = PRESETS.find(item => item.key === key);
  if (!preset) return null;
  const link = PARENT_CAMPAIGN_LINKS[preset.key];
  const introduction = preset.basketball
    ? "Looking for basketball coaching for your child aged 5–14 in Bengaluru? Explore LetsAimIt sessions at Nambiar Bellezea and Nambiar Ellegenza."
    : "Help your child aged 5–14 get moving with LetsAimIt football and basketball coaching at Nambiar Bellezea and Nambiar Ellegenza in Bengaluru.";
  return { label: preset.label, link,
    message: `${introduction} Request a first session; the team will confirm availability, timings and community access.\n\n${link}` };
}

/** Explicit copy only. No messaging, analytics or provider calls are made here. */
export async function copyParentCampaign({ key, kind, checkAccess, writeText, isCurrent = () => true }) {
  const content = parentCampaignContent(key);
  if (!content || !["link", "message"].includes(kind)) return { ok: false, code: "invalid" };
  let allowed = false;
  try { allowed = typeof checkAccess === "function" && await checkAccess(); } catch { /* fixed result only */ }
  if (!allowed || !isCurrent()) return { ok: false, code: "access" };
  if (typeof writeText !== "function") return { ok: false, code: "clipboard" };
  try {
    await writeText(content[kind]);
    return isCurrent() ? { ok: true, code: "copied" } : { ok: false, code: "access" };
  } catch { return { ok: false, code: "clipboard" }; }
}

export default function ParentCampaignLinks({ checkAccess }) {
  const [selected, setSelected] = React.useState(PRESETS[0].key);
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const [error, setError] = React.useState("");
  const current = React.useRef(true);
  const messageRef = React.useRef(null);
  const prefix = React.useId();
  React.useEffect(() => { current.current = true; return () => { current.current = false; }; }, []);
  const content = parentCampaignContent(selected);
  async function copy(kind) {
    if (busy) return;
    setBusy(true); setNotice(""); setError("");
    const result = await copyParentCampaign({ key: selected, kind, checkAccess,
      writeText: typeof navigator !== "undefined" && navigator.clipboard?.writeText
        ? value => navigator.clipboard.writeText(value) : undefined,
      isCurrent: () => current.current });
    if (!current.current) return;
    setBusy(false);
    if (result.ok) setNotice(kind === "link" ? "Link copied. Ready to paste." : "Parent message copied. Ready to paste.");
    else if (result.code === "access") setError("Admin access could not be confirmed. Refresh your session before copying.");
    else {
      setError("Copy is unavailable. Select and copy the parent message below.");
      messageRef.current?.focus(); messageRef.current?.select();
    }
  }
  return <section className="adm-card" aria-labelledby={`${prefix}-heading`} style={{ marginTop: 16 }}>
    <div className="adm-card-heading"><div><h2 id={`${prefix}-heading`}>Parent invitation links</h2><p>Choose a channel, then copy a link or ready-to-paste message.</p></div></div>
    <div style={{ padding: "0 16px 16px", display: "grid", gap: 12 }}>
      <label className="adm-field" htmlFor={`${prefix}-preset`} style={{ fontSize: "var(--type-caption)", fontWeight: 600 }}>Channel and programme
        <select id={`${prefix}-preset`} value={selected} disabled={busy} onChange={event => { setSelected(event.target.value); setNotice(""); setError(""); }}>
          {PRESETS.map(preset => <option key={preset.key} value={preset.key}>{preset.label}</option>)}
        </select>
      </label>
      <label className="adm-field" htmlFor={`${prefix}-message`} style={{ fontSize: "var(--type-caption)", fontWeight: 600 }}>Parent message
        <textarea ref={messageRef} id={`${prefix}-message`} readOnly rows={6} value={content.message} style={{ width: "100%", minWidth: 0, padding: 10, resize: "vertical", fontFamily: "var(--font-body)", fontSize: "var(--type-caption)", lineHeight: "var(--line-caption)", fontWeight: 400, border: "1px solid var(--adm-border)", borderRadius: 5 }} />
      </label>
      <div className="adm-toolbar-actions" style={{ flexWrap: "wrap" }}><button type="button" className="adm-button adm-button-dark" disabled={busy} onClick={() => copy("link")}>Copy link</button><button type="button" className="adm-button adm-button-outline" disabled={busy} onClick={() => copy("message")}>Copy parent message</button></div>
      <p className="adm-dialog-note" style={{ marginTop: 0 }}>Nothing is sent automatically. Shared campaign details are optional and do not verify a parent or customer.</p>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <ActionNotice message={notice} onDismiss={() => setNotice("")} />
    </div>
  </section>;
}

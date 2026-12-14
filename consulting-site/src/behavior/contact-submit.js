export const CONTACT_CONSENT_VERSION = '2026-12-14';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fields = ['name', 'company', 'email', 'message'];

// An exact retry retains its uncertain attempt ID. Drafts and keys stay out of
// browser storage, and only a matching durable receipt counts as acceptance.
export function createContactSubmitter({
  url,
  key,
  fetchImpl = (...args) => globalThis.fetch(...args),
  randomUUID = () => globalThis.crypto.randomUUID(),
  timeoutMs = 15000,
} = {}) {
  let attempt;
  return async function submit(payload) {
    let origin;
    try {
      origin = new URL(url);
      if (origin.protocol !== 'https:' || origin.username || origin.password || origin.search || origin.hash) throw new Error();
    } catch {
      return { status: 'not-configured' };
    }
    if (typeof key !== 'string' || !key.startsWith('sb_publishable_')) return { status: 'not-configured' };
    if (!fields.every(field => typeof payload?.[field] === 'string')) return { status: 'failed' };
    const data = Object.fromEntries(fields.map(field => [field, payload[field].trim()]));
    const fingerprint = JSON.stringify(data);
    if (!attempt || attempt.fingerprint !== fingerprint) {
      const submissionId = randomUUID();
      if (!uuidPattern.test(submissionId)) return { status: 'failed' };
      attempt = { fingerprint, submissionId };
    }
    const submissionId = attempt.submissionId;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(new URL('/rest/v1/rpc/submit_consulting_enquiry', origin).href, {
        method: 'POST',
        headers: { apikey: key, 'Content-Type': 'application/json' },
        credentials: 'omit',
        signal: controller.signal,
        body: JSON.stringify({ payload: { submissionId, consent: { agreed: true, version: CONTACT_CONSENT_VERSION }, data } }),
      });
      const receipt = await response.json();
      if (controller.signal.aborted) return { status: 'failed' };
      if (!response.ok) {
        const field = receipt?.code === '22023' && fields.includes(receipt?.details) ? receipt.details : undefined;
        return { status: 'failed', ...(field ? { field } : {}), ...(receipt?.code === 'PT429' ? { limited: true } : {}) };
      }
      if (receipt?.ok !== true || receipt.submissionId !== submissionId || !uuidPattern.test(receipt.id)
        || typeof receipt.savedAt !== 'string' || !Number.isFinite(Date.parse(receipt.savedAt))
        || typeof receipt.duplicate !== 'boolean') return { status: 'failed' };
      // A deliberate later submission, even with identical text, is a new action.
      if (attempt?.submissionId === submissionId) attempt = undefined;
      return { status: 'sent', id: receipt.id, savedAt: receipt.savedAt };
    } catch {
      return { status: 'failed' };
    } finally {
      clearTimeout(timeout);
    }
  };
}

const env = import.meta.env ?? {};
export const submitContact = createContactSubmitter({
  url: env.VITE_CONSULTING_SUPABASE_URL,
  key: env.VITE_CONSULTING_SUPABASE_PUBLISHABLE_KEY,
});

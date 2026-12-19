const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const PRODUCTION_ORIGIN = 'https://letsaimit.com';
const APPROVED_OWNER = 'ankitkumarsingh97593@gmail.com';
const SCOPES = Object.freeze([
  'https://www.googleapis.com/auth/webmasters.readonly',
  'openid',
  'https://www.googleapis.com/auth/userinfo.email',
]);
const CREDENTIAL_FIELDS = Object.freeze([
  'type', 'target_origin', 'client_id', 'client_secret', 'refresh_token', 'owner_email', 'owner_sub', 'scopes',
]);
const MAX_JSON_BYTES = 16384;

const opaque = (value, max) => typeof value === 'string' && value.length > 0 && value.length <= max && /^[\x21-\x7e]+$/.test(value);
const exactScopes = (values, requireUnique) => Array.isArray(values)
  && values.length > 0 && values.length <= (requireUnique ? SCOPES.length : 32)
  && (!requireUnique || new Set(values).size === values.length)
  && new Set(values).size === SCOPES.length
  && values.every(value => SCOPES.includes(value));

async function boundedJson(response) {
  const declared = response.headers.get('content-length');
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > MAX_JSON_BYTES)) throw new Error();
  const reader = response.body?.getReader();
  if (!reader) throw new Error();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (!(value instanceof Uint8Array) || (size += value.byteLength) > MAX_JSON_BYTES) {
        await reader.cancel();
        throw new Error();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}

/**
 * Refresh the separately consented, production-only GSC owner grant.
 * Identity metadata is trusted private provisioning output: provisioning verifies
 * Google's signed identity and the actual GSC read before saving this credential.
 * This runtime helper never consumes customer identity metadata or adds userinfo calls.
 */
export async function acquireGscOwnerReportingToken({ credential, origin, fetchFn = fetch }) {
  try {
    if (typeof credential !== 'string' || !credential || credential.length > MAX_JSON_BYTES) throw new Error();
    const account = JSON.parse(credential);
    if (!account || typeof account !== 'object' || Array.isArray(account)
      || Object.keys(account).length !== CREDENTIAL_FIELDS.length
      || CREDENTIAL_FIELDS.some(field => !Object.hasOwn(account, field))
      || account.type !== 'authorized_user'
      || origin !== PRODUCTION_ORIGIN || account.target_origin !== PRODUCTION_ORIGIN
      || account.owner_email !== APPROVED_OWNER || !opaque(account.owner_sub, 255)
      || !opaque(account.client_id, 255) || !/^\d+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(account.client_id)
      || !opaque(account.client_secret, 1024) || !opaque(account.refresh_token, 4096)
      || !exactScopes(account.scopes, true)) throw new Error();

    const response = await fetchFn(TOKEN_URL, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000), cache: 'no-store',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token', client_id: account.client_id,
        client_secret: account.client_secret, refresh_token: account.refresh_token,
      }),
    });
    if (!response.ok) throw new Error();
    const value = await boundedJson(response);
    if (!value || typeof value !== 'object' || Array.isArray(value)
      || value.token_type !== 'Bearer' || !opaque(value.access_token, 8192)
      || !Number.isSafeInteger(value.expires_in) || value.expires_in <= 0 || value.expires_in > 3600
      || (Object.hasOwn(value, 'scope') && (typeof value.scope !== 'string' || value.scope.length > 1024
        || !exactScopes(value.scope.trim().split(/\s+/), false)))) throw new Error();
    // OAuth may omit scope when unchanged. The trusted saved grant remains exact.
    return value.access_token;
  } catch {
    // Neither provider errors nor private configuration values cross this boundary.
    throw new Error('google_auth_unavailable');
  }
}

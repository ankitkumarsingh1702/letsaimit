const SCOPES = 'https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const encode = value => btoa(typeof value === 'string' ? value : String.fromCharCode(...value)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

/** Dedicated app identity only. Never imports browser sessions or delegates a user. */
export async function acquireReportingToken({ credential, environment, fetchFn = fetch, now = Date.now() }) {
  let account;
  try { account = JSON.parse(credential); } catch { throw new Error('google_not_configured'); }
  const name = environment === 'uat' ? 'letsaimit-monitor-uat' : environment === 'production' ? 'letsaimit-monitor-prod' : '';
  if (!name || account?.type !== 'service_account' || account.token_uri !== TOKEN_URL
    || !/^letsaimit-monitor-(uat|prod)@[a-z0-9-]+\.iam\.gserviceaccount\.com$/.test(account.client_email || '')
    || !account.client_email.startsWith(name + '@')
    || typeof account.private_key !== 'string' || account.private_key.length > 10000
    || account.private_key_id && !/^[a-f0-9]{40}$/.test(account.private_key_id)) throw new Error('google_not_configured');
  let assertion;
  try {
    const pem = account.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, '');
    const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)),
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
    if (key.algorithm.modulusLength < 2048) throw new Error();
    const iat = Math.floor(Number(now) / 1000);
    if (!Number.isSafeInteger(iat)) throw new Error();
    const header = encode(JSON.stringify({ alg: 'RS256', typ: 'JWT', ...(account.private_key_id ? { kid: account.private_key_id } : {}) }));
    const claims = encode(JSON.stringify({ iss: account.client_email, scope: SCOPES, aud: TOKEN_URL, iat, exp: iat + 300 }));
    const content = `${header}.${claims}`;
    const signature = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(content)));
    assertion = `${content}.${encode(signature)}`;
  } catch { throw new Error('google_not_configured'); }
  try {
    const result = await fetchFn(TOKEN_URL, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }) });
    if (!result.ok) throw new Error();
    const value = await result.json();
    if (value.token_type !== 'Bearer' || typeof value.access_token !== 'string' || !value.access_token || value.access_token.length > 8192
      || !Number.isFinite(value.expires_in) || value.expires_in <= 0) throw new Error();
    return value.access_token;
  } catch { throw new Error('google_auth_unavailable'); }
}

/**
 * @typedef {Object} ContactPayload
 * @property {string} name Trimmed; required.
 * @property {string} company Trimmed; optional (empty string allowed).
 * @property {string} email Trimmed; required work email.
 * @property {string} message Trimmed; required.
 */

/**
 * @param {ContactPayload} payload The complete four-field payload.
 * @returns {Promise<{status: 'not-configured'} | {status: 'sent'}>}
 * `not-configured`: nothing was delivered. `sent`: backend confirmed acceptance.
 */
export async function submitContact(payload) {
  // The user's future Google Sheet backend belongs HERE.
  // Return { status: 'sent' } only after confirmed backend acceptance.
  void payload;
  return { status: 'not-configured' };
}

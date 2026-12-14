# Field review

Evidence: Native and React `contact.js` agree. Name/Company default to text; Work email uses `type="email"`. Autocomplete is correctly `name`, `organization`, and `email`. Name/email/message are required; Company is optional. Maxlength values are 100/140/200/5000 respectively. Wrapped labels provide accessible names.

Proposal: Preserve these field names, types, tokens, limits, and required flags. Reject required values that become empty after trimming; native `required` accepts whitespace. Do not restrict Work email to company domains. Ensure initialization enables the currently disabled fieldset and the simplified markup exposes all four fields directly.

# Implementation 11: privacy copy

Replaced exactly one contact-form privacy sentence in each assigned source file:

- `/workspace/scratch/ebccf2f20296/dhiraj-portfolio/.sites-checkout/build.mjs`
- `/workspace/scratch/ebccf2f20296/react-work/dhiraj-portfolio-react/src/components/PrivacyDialog.jsx`

Before:

> The contact form prepares an email draft in your email app. Your message is not submitted to this site. You choose when to send it.

After:

> The contact form is not connected yet and does not send your message. Please use the email link to get in touch.

## Verification

- Byte-level read-back assertions passed for both files: the old sentence is absent, the replacement appears exactly once, and every byte before and after the replacement is unchanged.
- Each source file changed by -19 bytes; no other content or formatting was changed by this contribution.
- No build, browser, publication, or runtime modification was performed.

| File | SHA-256 before | SHA-256 after |
| --- | --- | --- |
| `build.mjs` | `9339e7b1776550325ada28e1125d7072f356f82b7dfdc4617eba95f295aa2554` | `5a89e5f66cb52a95af8a78fdb6c848a2d01f1e96064a69894272bdd3ff154da3` |
| `PrivacyDialog.jsx` | `c0b4957839a24f0b9633fb01a494195379e61c340a0203f13bdf6500865a3dbf` | `a9c759799046dfe7b9b05de48c8bcb540417bc26562430144015141c43af1ce6` |

# Submit-state review

Evidence: current `dist/app.js` still composes a `mailto:` draft, navigates via `window.location.href`, reveals `.copy-message`, and reports “Your draft is ready…”. No Google Sheet endpoint or network submission appears in this handler.

Required: call shared `submitContact` with exactly trimmed `{name,company,email,message}`. Its default must return `{status:'not-configured'}` without requests, storage, or navigation. Preserve values and show “Message not sent. Please use email below.” Remove draft/copy-message behavior. Unknown results and exceptions must preserve values and report failure. Clear fields only after confirmed `{status:'sent'}`.

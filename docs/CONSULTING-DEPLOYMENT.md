# Consulting website deployment

Public URL: https://consulting.letsaimit.com

The stable release branch is `consulting`. Create feature branches from it,
open pull requests targeting `consulting`, and merge after the portfolio checks
pass. The existing Vercel project `letsaimit` maps the custom hostname to that
branch. Do not promote this deployment to the coaching project's production
environment.

The editable React/Vite app is in `consulting-site/`. The branch-specific root
`vercel.json` installs its lockfile, builds/prerenders it, verifies the preserved
body/assets, runs its interaction/hydration tests and publishes only its `dist`.
The coaching app's root API entry is intentionally absent on this branch so the
consulting deployment does not expose its health worker. No app credentials or
backend services are needed by the consulting app.

Local verification, from the repository root:

```sh
npm ci --prefix consulting-site
npm --prefix consulting-site run build
npm --prefix consulting-site run verify
npm --prefix consulting-site test
```

The imported app's README and reference/docs describe the original ZIP export;
the consulting origin in its current `index.html` is the deployment canonical.
The contact form prepares a `mailto:` draft for the visitor to review and send.
It makes no server request and does not claim that an email has been delivered.

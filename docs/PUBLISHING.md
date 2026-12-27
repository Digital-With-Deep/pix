# Publishing PIX (first release)

One-time setup, about 15 minutes.

1. **npm org** — sign in at npmjs.com → *Add Organization* → name it `pix-ui` (free for public packages). This reserves the `@pix-ui/*` scope.
2. **GitHub repo** — the repo lives at `github.com/Digital-With-Deep/pix`. Wire it up and push:
   ```sh
   git remote add origin git@github.com:Digital-With-Deep/pix.git
   git push -u origin main
   ```
3. **Publishing access** — set up a trusted publisher for each package (see [Trusted publishing](#trusted-publishing) below). For a package's very first publish, use a granular npm token with publish access to `@pix-ui`, saved in the GitHub repo as the secret `NPM_TOKEN`, or publish it once from your machine (step 4).
4. **First publish** — either merge a changeset (the Release workflow publishes), or from your machine:
   ```sh
   pnpm install && pnpm build && pnpm test
   npm login
   pnpm -r --filter "./packages/*" publish --access public
   ```
5. **Check** — `npm view @pix-ui/react` and try `examples/html-starter` with the jsDelivr URLs.

Before going public, replace the placeholder contact in `CODE_OF_CONDUCT.md`.

## Trusted publishing

The Release workflow publishes with npm trusted publishing: npm checks that the publish comes from `.github/workflows/release.yml` in `Digital-With-Deep/pix` and issues a short-lived token for that run. There is no long-lived npm token to renew, and provenance is added automatically. It needs Node 22.14+ and npm 11.5.1+, which the workflow installs.

One-time setup, repeated for each package — `@pix-ui/tokens`, `@pix-ui/css`, `@pix-ui/react`, `@pix-ui/react-native`, `@pix-ui/icons`, `@pix-ui/adapters`, `@pix-ui/a2ui`, `@pix-ui/mcp` (and any new package after its first publish):

1. On npmjs.com, open the package page → **Settings** → **Trusted Publisher** → **GitHub Actions**.
2. Fill in:
   - **Organization or user:** `Digital-With-Deep`
   - **Repository:** `pix`
   - **Workflow filename:** `release.yml`
   - **Environment name:** leave empty
   - **Allowed actions:** check `npm publish` (changesets runs a plain publish)
3. Save. npm doesn't check these values when you save, so a typo only shows up as a failed publish. A new trusted publisher must be used for a publish within 2 days or it expires, so add them shortly before a release.

After the first release publishes this way:

- Remove the `NPM_TOKEN` and `NODE_AUTH_TOKEN` lines from `release.yml` and delete the `NPM_TOKEN` repo secret.
- Optionally, on each package's **Settings**, choose **Require two-factor authentication and disallow tokens** so no token can publish it.
- Delete the old granular tokens on npmjs.com (Access Tokens).

## Using it before it's on npm

```sh
pnpm build
cd packages/react && npm pack   # → pix-ui-react-0.1.0.tgz
cd your-app && npm i /path/to/pix-ui-tokens-0.1.0.tgz /path/to/pix-ui-css-0.1.0.tgz /path/to/pix-ui-react-0.1.0.tgz
```

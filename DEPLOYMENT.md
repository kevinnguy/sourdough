# Sourdough deployment: Cloudflare Pages previews

Push a branch, get a live URL. No local build or upload needed.

## How it works

`.github/workflows/deploy-preview.yml` runs on every push to `master` and
`feature/**`, on same-repo pull requests, and on manual dispatch. It:

1. Checks out the repo, installs Bun 1.4.2 and stable Rust.
2. Clones the Exact checkout at the commit pinned in `exact.mjs`
   (`b1f3a9029a329894daf2d15fe6a4d115918dacb8`) and provisions it
   (`bun install --frozen-lockfile`, `cargo fetch --locked`). `setup
   --platform web` is deliberately not used: it hangs on an unexplained
   confirmation.
3. Builds with `bun exact.mjs web-build --out dist`, after overriding
   `app.json`'s `host.web.base` to `/` for the CI run only. The committed
   `app.json` keeps `"/sourdough/"` for the GitHub Pages site; Cloudflare
   serves the site at the domain root, so a Cloudflare build must use `/`.
4. Verifies `dist/` (`<base href="/">`, `index.html`, `shell.html`,
   `app.plan`, JS/CSS bundles, fonts, no `/sourdough/` references) and adds
   a `_redirects` SPA fallback (`/* /shell.html 200`, matching Exact's own
   `serve` rule).
5. Deploys with Wrangler: `master` goes to production, any other branch to
   a branch preview at `https://<branch>.sourdough.pages.dev`.

There is no WASM step. Exact's web build is a JS target (the plan compiled
to one ES module over a small runtime); no `.wasm` file is produced or
checked for. `wasm32-unknown-unknown` is not installed for the same reason.

## One-time setup (Cloudflare)

Do these once, in this order. They need the Cloudflare dashboard; the
workflow cannot do them.

1. **Create the Pages project.** Cloudflare dashboard → Workers & Pages →
   Create → Pages → Direct Uploads → name it `sourdough`. No build settings:
   GitHub Actions builds, Pages only hosts. Then Settings → Builds &
   deployments → Production branch → `master`.
2. **Create an API token.** Dashboard → My Profile → API Tokens → Create
   Token → use the **Edit Cloudflare Workers** template (it includes Pages),
   or a custom token with Account → Cloudflare Pages → Edit. Copy the token
   and the **Account ID** (right sidebar of any dashboard page).
3. **Add GitHub secrets** to `kevinnguy/sourdough` (Settings → Secrets and
   variables → Actions):
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`

## Testing a feature branch

```sh
git checkout -b feature/new-ui
# ... change app.contract, app.forma, whatever ...
git push -u origin feature/new-ui
```

Wait for the Actions run (linked from the commit), then open
`https://feature-new-ui.sourdough.pages.dev` (dots in the branch name
become dashes in the preview subdomain). Push again and the preview
updates. Merging to `master` updates production at
`https://sourdough.pages.dev`.

The first run on a fresh cache is slow (roughly 15–20 minutes): it
compiles the Contract compiler. Later runs reuse the cached Cargo registry
and Exact module cache and take a few minutes.

## Previews and privacy

Preview URLs are public by default — do not treat the URL as a secret, and
never put secrets in the frontend. To restrict previews, enable
**Cloudflare Access** on the Pages project (Workers & Pages → sourdough →
Settings → Access): it can gate preview deployments behind an identity
provider (free for up to 50 users on the Zero Trust free plan). Production
and preview protection are configured separately; decide which one you want
gated before turning it on.

## GitHub Pages

`kevinnguy.com/sourdough` still serves from `kevinnguy.github.com` and is
unaffected by this pipeline. The two hosts now deploy independently: a
change pushed here updates Cloudflare only. If the GitHub Pages copy falls
behind, rebuild with the committed `/sourdough/` base and copy `dist/` to
`kevinnguy.github.com/sourdough/` as before.

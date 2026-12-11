# House of Saeyl on Cloudflare Workers

Use the `Enmiya/Houseofsaeyl` repository and `master` as the production branch after review. The three Workers share one EmDash catalogue. The storefront and dashboard call their own `/api` URLs, which Cloudflare service bindings forward to the backend. Supabase continues to authenticate the product dashboard.

## Workers Builds

| Worker | Root directory | Build command | Deploy command | Custom domain |
| --- | --- | --- | --- | --- |
| `houseofsaeyl-backend` | `admin-website/admin/house-of-saeyl` | `npm run build` | `npm run deploy` | `api.houseofsaeyl.com` |
| `houseofsaeyl-admin` | `admin-website/product-dashboard` | Leave empty | `npx --yes wrangler@4.171.0 deploy` | `admin.houseofsaeyl.com` |
| `houseofsaeyl-customer` | `customer/customer_website/homepage` | Leave empty | `npx --yes wrangler@4.171.0 deploy` | `www.houseofsaeyl.com` |

Set `NODE_VERSION=26.7.0` for the backend build, matching the local build. Begin with the backend because both frontend bindings reference its Worker name. Configure each Worker’s build watch paths to include its own root folder. Use separate data bindings for staging before enabling automatic previews. Review the current apex and `www` routing before cutover.

## First deployment

1. In the Cloudflare account that owns the domain, verify that the Worker and storage names are available or belong to this project. The backend configuration uses D1 `houseofsaeyl-content` and the private R2 bucket `houseofsaeyl-media`. Wrangler can provision the named resources. The Astro adapter also provisions the `SESSION` KV binding.
2. Set backend **runtime** variables `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `ADMIN_EMAIL` to match the dashboard's existing Supabase project and confirmed owner login. The browser uses the project's publishable key. Store any future privileged credentials as Worker secrets.
3. Keep the backend and dashboard's `workers.dev` and version URLs disabled. Before making the backend reachable at its custom domain, protect `/_emdash/*` on that domain with Cloudflare Access for authorized operators. Open `/_emdash/admin` there and complete the owner setup. The dashboard uses Supabase separately and the product API verifies the bearer token and confirmed admin email on every write.
4. The seed creates the `products` collection on a fresh D1 installation. GitHub contains the schema and source assets. If the existing catalogue lives in an older EmDash SQLite installation, export its catalogue and media first, then import them into D1/R2 and check that image references resolve. For an already initialized D1 instance, verify the collection schema before importing or serving products.
5. Deploy the dashboard and storefront with bindings to the deployed backend. On staging hostnames, sign in as the owner, create a product with an image, edit it, and remove it. Confirm that published products and images appear on the storefront and that mutations require the owner session. Connect the live storefront hostname after those checks.

The production launches and domain bindings are separate from the code changes. Worker settings are documented in the [Cloudflare Workers Builds guide](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/). EmDash setup and media transfer are covered in the [EmDash Cloudflare guide](https://docs.emdashcms.com/deployment/cloudflare/).

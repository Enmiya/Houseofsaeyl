# EmDash Starter Template

A general-purpose starting point for building sites with [EmDash](https://github.com/emdash-cms/emdash). Runs on Cloudflare Workers with D1 for content and R2 for media. Includes posts, pages, categories, and tags with minimal styling -- designed as a base you can build on rather than a finished theme.

## What's Included

- Posts with category and tag archives
- Static pages via slug routing
- Seed data with demo content
- Minimal layout and styling

## Pages

| Page | Route |
|---|---|
| Homepage | `/` |
| All posts | `/posts` |
| Single post | `/posts/:slug` |
| Category archive | `/category/:slug` |
| Tag archive | `/tag/:slug` |
| Static pages | `/:slug` |
| 404 | fallback |

## Infrastructure

- **Runtime:** Cloudflare Workers
- **Database:** Cloudflare D1
- **Storage:** Cloudflare R2
- **Framework:** Astro with `@astrojs/cloudflare`

## Getting Started

```bash
npm ci
npm run dev
```

Open http://localhost:4321/_emdash/admin and complete the setup wizard. EmDash runs database migrations and applies the starter seed during setup. The site is available at http://localhost:4321.

## Deployment

See the [House of Saeyl deployment guide](../../../DEPLOYMENT.md) for the three Worker configurations and runtime settings. For local product administration, put the settings from `.dev.vars.example` in a local `.dev.vars` file. The storefront and product dashboard use Worker service bindings to reach this backend.

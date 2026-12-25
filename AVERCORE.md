# Avercore demo

Avercore is a fictional car brand. Cars, prices and offers are invented. For demos only.

- Web app: `industry-verticals/energy` (Next.js, Sitecore Content SDK)
- Sitecore items: `authoring/items/industry-verticals/sites/avercore`, plus the Avercore templates and renderings

## Hosting on Vercel

Root directory `industry-verticals/energy`, branch `main`, Node.js 24.

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_LOCK_SITE` | `avercore` (required: keeps every other site on the tenant out of reach, and search engines away) |
| `NEXT_PUBLIC_DEFAULT_SITE_NAME` | `avercore` |
| `NEXT_PUBLIC_DEFAULT_LANGUAGE` | `en` |
| `NEXT_PUBLIC_REQUIRE_CONSENT` | `true` |
| `SITECORE_EDGE_CONTEXT_ID`, `NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID` | From SitecoreAI Deploy, Developer settings, **Live** context. Never commit these. |

## Before connecting this repository to SitecoreAI Deploy

Use a new, empty environment. Some modules here can delete items that are not in the files, so deploying to an
environment that holds other sites could remove their templates and renderings.

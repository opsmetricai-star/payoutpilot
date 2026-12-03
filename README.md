# PayoutPilot

Finance operations SaaS: marketing site plus a multi-tenant workspace for accounts payable, mass payouts, procurement, expenses and treasury. Next.js 16, React 19, TypeScript, Tailwind v4, Supabase, Google Gemini, Stripe.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev
```

Checks: `npm run typecheck`, `npm test`, `npm run build`.

Without Supabase variables the marketing site works and the workspace says it is not configured. Without a Gemini key the AI features say so; they never return canned answers.

## Supabase setup

1. Create a project and run `supabase/migrations/0001_init.sql` once in the SQL editor. It creates tables, row level security, workflow functions and the private `documents` storage bucket.
2. Authentication > URL Configuration: set the Site URL and add `<site>/auth/callback` to the redirect URLs.
3. Copy the project URL, anon key and service role key into the environment. The service role key is server only.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL, no trailing slash |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth and data |
| `SUPABASE_SERVICE_ROLE_KEY` | Webhook, supplier portal, payout API, admin (server only) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | AI features (server only) |
| `NEXT_PUBLIC_STRIPE_LINK_STARTER` / `_GROWTH` / `_SCALE` | Payment links |
| `STRIPE_WEBHOOK_SECRET` | Verifies webhook signatures |
| `PLATFORM_ADMIN_EMAILS` | Who may open `/admin` |

## Billing

| Plan | Price / month | Users | Bills / month | Entities | AI actions / month |
| --- | --- | --- | --- | --- | --- |
| Trial (14 days) | free | 3 | 25 | 1 | 20 |
| Starter | $47 | 3 | 100 | 1 | 50 |
| Growth | $57 | 10 | 500 | 3 | 250 |
| Scale | $97 | 50 | 5,000 | 20 | 1,000 |

The three supplied links map to Starter $47, Growth $57 and Scale $97 (confirmed by the owner). **Confirm before launch:** the plan limits are proposed defaults. Limits live in `src/lib/plans.ts` and in `plan_limits` in the migration; change both.

The bundled links are Stripe **test mode**. A redirect back from Stripe never activates a plan. Add a webhook to `<site>/api/stripe/webhook` with the events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `invoice.paid`, `invoice.payment_failed` and `customer.subscription.deleted`, then set `STRIPE_WEBHOOK_SECRET`. Platform admins can also activate a plan manually at `/admin`.

## Deploy to Vercel

Import the GitHub repository (framework preset: Next.js), add the variables above, deploy, then set `NEXT_PUBLIC_SITE_URL` to the final domain and redeploy. Update the Supabase redirect URLs and Stripe webhook to match.

## What the product does not do

- It does not move money, issue cards, file taxes or connect to banks. Payment batches export as files; bank statements are imported as CSV.
- Accounting "integrations" are CSV layouts, not certified connectors.
- Invitation links are shown to the inviter; no invitation email is sent.
- Legal pages are drafts that need review by counsel. Customer stories are labelled illustrative scenarios, not real customers.

See [docs/checklist.md](docs/checklist.md) for build status and known gaps.

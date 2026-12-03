# Build checklist

Reference for structure and visual language: tipalti.com. Brand, logo, artwork and copy are PayoutPilot's own.

## Done

- [x] Design tokens, header with mega menus and search, mobile menu, footer
- [x] Home, pricing, ROI calculator and about 80 content routes (products, solutions, industries, integrations, resources, company, blog, contact, legal)
- [x] Auth: sign-up, login, logout, password recovery, protected routes, onboarding, invites
- [x] Workspace: dashboard, bills, approvals, payments, mass payments, procurement, expenses, cards, treasury, FX, reconciliation, reports, integrations, assistant, audit, notifications, team, settings, billing
- [x] Supplier portal, payout API, admin page
- [x] Database with row level security, plan limits, separation of duties
- [x] Gemini features with validated structured output and usage limits
- [x] Stripe webhook with signature verification

## Verified

- Typecheck, production build, 21 automated tests (migration run in PGlite with a Supabase shim, plus finance, CSV and signature logic)
- Local crawl of 83 pages without errors; protected routes redirect to login
- Layout checks at mobile, tablet and desktop widths; screenshots compared on key pages (not every page)

## Not verified (needs credentials)

- [ ] Live Supabase auth, database and storage
- [ ] Live Gemini calls
- [ ] Stripe checkout to webhook, end to end

## Gaps against the reference

- [ ] Fewer customer stories (6 illustrative), blog and learning articles, and shorter FAQs on many pages
- [ ] No regional locale sites
- [ ] CSS/SVG artwork instead of photography
- [ ] Some carousels and scroll animations are simpler
- [ ] No leadership, office or careers listings (nothing real to publish)

## Needed from the owner

- [ ] Supabase URL and keys, Gemini key, Stripe webhook secret, domain
- [ ] Confirm plan limits (price-to-link order is confirmed)
- [ ] Legal review

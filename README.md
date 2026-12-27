# Wayfarer

A standalone AI trip planner extracted from Mindrop. Mindrop keeps its existing trip-planning feature. This app contains only planning, itinerary editing and saved trips; it has no dependency on Mindrop drops, categories, contacts or capture providers.

## Run locally

Requires Node 22.15+ (Node 24 recommended).

1. Run `npm ci`.
2. Copy `.env.example` to `.env.local` and fill the four variables.
3. Create a separate Supabase project and execute `supabase/migrations/0001_trips.sql` in its SQL editor. Do not run this migration against Mindrop.
4. Enable Google under Supabase Auth providers. Configure the Google OAuth client with the callback URL displayed by Supabase. Add `http://localhost:3000/auth/callback` to Supabase’s allowed redirect URLs, then add the deployed equivalent when publishing. Set the Supabase Site URL to your app origin.
5. Run `npm run dev` and open http://localhost:3000.

Google login, generation and saved trips require credentials; no secrets or existing user records are bundled. The public homepage and Jibhi & Shoja sample work without credentials. The sample opens a preloaded itinerary in the same result view and editor as live trips. Sample costs are illustrative and guest edits stay in the browser. Sign in to generate a new itinerary, revise it with AI, or save it to your account. Groq generates structured itineraries; Tavily provides travel research. These requests can consume provider credits. Research is cached for 24 hours, including reuse on refinement unless refresh is requested.

## Validation

- `npm test`: offline budget, validation and research-cache tests, with provider boundaries mocked (no credits consumed).
- `npm run typecheck`
- `npm run lint`
- `npm run build`

## Architecture

Next.js App Router + React + TypeScript + Tailwind CSS. Server Actions verify identity, validate preferences and generated plans, and enforce group-budget limits before saving. Supabase stores each itinerary and preferences atomically in a row protected by owner-based row-level security. UUID draft IDs make save retries idempotent. Google sign-in uses Supabase OAuth; proxy refreshes the session, and actions/pages independently verify identity.

Planning supports fixed or flexible dates, mixed transport, per-person or whole-group budgets, accommodation preferences, interest chips and custom interests. Results include daily arrival windows, visits, ticket estimates, stay guidance and sources. Users can refine with AI or edit days and overview in keyboard-aware mobile dialogs.

## Portfolio description

Built an AI travel planner with budget-constrained structured itineraries, source-linked travel research, editable daily plans and authenticated persistence. Added research caching and idempotent saves to reduce duplicate requests and safely retry interrupted writes.

Do not claim booking capability, verified live fares or measured production improvements: those are not implemented or measured here. Travel costs remain estimates. Add rate limits and spending caps before opening AI generation to unrestricted public traffic.

## Deploy

Import this directory as its own repository/project. Configure the four environment variables, apply its migration to its separate database and configure production OAuth redirects. Server Actions that generate plans use a 120-second maximum duration; ensure the hosting plan supports it. No deployment has been created automatically.

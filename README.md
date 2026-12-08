# Skill Swap
Teach what you know. Learn what you love.

Prepared: **2026-12-08**. Original project materials whose ownership is established are attributed to **Gunabala Kandhan**; exclusions and rights limitations appear in COPYRIGHT.md, LICENSE and IP_PROVENANCE.md. No government copyright registration is claimed.

## Deployment status
**Not ready for unrestricted public deployment.** GitHub is the source-code destination; this repository is not hosted as a public website. Real two-account tests and environment-specific database migration application remain owner tasks. Video calling is unavailable, not a functioning peer-to-peer service.

## Setup and environment
React 18, TypeScript, Vite, Tailwind and shadcn/Radix; Supabase/Lovable Cloud provides authentication, PostgreSQL and message updates.
1. Install Bun and run `bun install`.
2. Supply local `.env` values for `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`. These frontend values are public connection identifiers, not private credentials. Never put service keys or private tokens in VITE variables.
3. Run `bun run dev`. Run `bun test`, `bun run lint` and `bun run build`.
4. Apply every SQL migration in `drizzle/migrations` to the intended Supabase project in order (0000, 0001, then 0002). GitHub sync does not apply database migrations or deploy functions.

## Features
- Email sign-up/sign-in and email-based password recovery with a reset-password screen.
- Editable profile, separate teach/learn skills, skill matching and discovery. Profile avatars can be uploaded as JPG, PNG or WebP (up to 5 MB) to an owner-scoped storage folder; avatar images are public by design.
- Consent-gated connection requests with a dedicated inbox to accept or decline received requests, view outgoing requests and see accepted contacts. Accepted contacts can start chat directly from the inbox.
- Chat is restricted to accepted connections and sender consent. Messages are stored in the database over encrypted transport, **not end-to-end encrypted**; no automatic retention/deletion is configured.
- Discovery returns first-name display identity and skill tags, 24 people per page. Matching requires complementary skills in both directions; exact tags score 1, curated related tags score 0.8. Exact matches are ranked first while related two-way matches remain visible.
- Messaging is limited to 2,000 characters and 30 messages per minute. Database authorization is independent of frontend buttons.

## Verified fixes
- Sign-up selects the correct auth tab.
- Password recovery sends a Supabase recovery email and updates the password through the authenticated recovery session.
- Profile saving is transactional and retains edits on failure.
- Public skill reads and anonymous unrestricted discovery are removed.
- New signup profile creation trigger is installed; existing user rows are not modified.
- Chat sender sees their sent message after successful persistence; realtime subscriptions and receipt updates are scoped.
- Fake community statistics removed; profile photo uses HTTPS URL rather than pretending to upload.
- Video UI truthfully reports unavailable and does not request camera access or create call records.
- Mobile navigation, accessible labels, loading/error states and low-contrast button text improved.
- Connection inbox is available, with direct chat entry for accepted contacts, communication-consent checks, and a confirmed block action from chat. Migration 0001 lets only participants in a pending request identify each other.
- Match results retain both exact and curated related two-way exchanges, with exact matches ranked first.

## Remaining blockers
- The connected Supabase database already contains the 0000 schema/security changes. Apply 0001 and 0002 to enable pending-request profile visibility and profile-avatar storage. GitHub commits do not apply database changes.
- Confirm Supabase Auth redirect allow-list includes the exact app URL and `/reset-password`, and test email delivery and recovery links.
- No WebRTC signaling, TURN service, remote peer connectivity, recording, adaptive bitrate or reconnection implementation. Video remains unavailable.
- No typing indicators, push notifications, end-to-end encryption, scheduled message expiry, automated moderation, moderator interface or suspension workflow. Reports store data for owner review only.
- Profile avatar upload uses the public `profile-avatars` bucket; do not upload sensitive images. Existing external HTTPS photo URLs remain supported.
- Discovery is capped at offset 2,400; scalable server-side matching, rate-limited discovery and cursor pagination remain work.
- Legacy match-skills function is no longer called by the app; remove or protect its public endpoint before publication.
- Run a fresh security scan and complete real two-account authorization, request, chat and mobile tests before public launch.

## Test checklist
- [ ] Verify migration 0000 is present; apply migrations 0001 and 0002 to the intended Supabase environment if not already applied.
- [ ] Register two dedicated test accounts; confirm email and profile creation.
- [ ] Test password recovery email, redirect, and password update.
- [ ] Test request → inbox → accept/decline using two separate browsers.
- [ ] Verify requester cannot self-accept and unrelated users cannot view pending-request profiles.
- [ ] Verify accepted chat can be opened from Connections in both directions and read receipts work.
- [ ] Verify unmatch/block and ensure closed connections cannot message.
- [ ] Verify profile editing, search, matching, mobile navigation and accessibility.
- [ ] Confirm auth mail delivery and redirect URLs; run a fresh security scan.
- [ ] Do not advertise video calls until WebRTC signaling and TURN are implemented and tested.

## Security and history
`.env` is ignored and removed from the current branch. Historical revisions may still contain previously tracked public connection values; no history rewrite was performed. Rotate any private credential discovered in historical commits. Never commit a service-role key.

## GitHub
This project is delivered as source code and CI in GitHub only. No website hosting or Render deployment is configured.

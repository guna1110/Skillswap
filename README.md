# Skill Swap
Teach what you know. Learn what you love.

## Visual product sample

![SkillSwap conceptual product preview](docs/assets/skillswap-showcase.svg)

The graphic above is an illustrative product concept (not a live screenshot or evidence of a completed user flow). It shows the intended journey: add teach/learn skills → discover complementary two-way matches → send a connection request → connect and learn. The repository remains the source-code and project portfolio; it is not a hosted public website.


Prepared: **2026-12-08**. Original project materials whose ownership is established are attributed to **Gunabala Kandhan**; exclusions and rights limitations appear in COPYRIGHT.md, LICENSE and IP_PROVENANCE.md. No government copyright registration is claimed.

### User journey diagram

![SkillSwap user journey](docs/assets/skillswap-journey.svg)

## Deployment status
**Not ready for unrestricted public deployment.** GitHub is the source-code destination; this repository is not hosted as a public website. Real two-account tests and environment-specific database migration application remain owner tasks. Video calling is unavailable, not a functioning peer-to-peer service.

## Setup and environment
React 18, TypeScript, Vite, Tailwind and shadcn/Radix; Supabase/Lovable Cloud provides authentication, PostgreSQL and message updates.
1. Install Bun and run `bun install`.
2. Copy `.env.example` to `.env`; it is prefilled with this SkillSwap Supabase project's URL, publishable key and project ID. These frontend values are public connection identifiers, not private credentials. Never put service keys or private tokens in VITE variables.
3. Run `bun run dev`. Run `bun test`, `bun run lint` and `bun run build`.
4. The foundational schema is recorded in `supabase/migrations/20261208000000_skillswap_baseline.sql`; the feature/security migrations are in `drizzle/migrations` (0000, 0001, 0002). These have been applied to the SkillSwap Supabase project `zwlxzdhretfgppjmqrmk`. For a fresh project, apply the baseline first, then the three Drizzle migrations in order. GitHub sync does not deploy functions.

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
- Supabase baseline plus migrations 0000, 0001 and 0002 are applied and verified in project `zwlxzdhretfgppjmqrmk`. Auth redirect allow-list and real email delivery still require configuration and live testing.
- Confirm Supabase Auth redirect allow-list includes the exact app URL and `/reset-password`, and test email delivery and recovery links.
- No WebRTC signaling, TURN service, remote peer connectivity, recording, adaptive bitrate or reconnection implementation. Video remains unavailable.
- No typing indicators, push notifications, end-to-end encryption, scheduled message expiry, automated moderation, moderator interface or suspension workflow. Reports store data for owner review only.
- Profile avatar upload uses the public `profile-avatars` bucket; do not upload sensitive images. Existing external HTTPS photo URLs remain supported.
- Discovery is capped at offset 2,400; scalable server-side matching, rate-limited discovery and cursor pagination remain work.
- Legacy match-skills function is no longer called by the app; remove or protect its public endpoint before publication.
- Run a fresh security scan and complete real two-account authorization, request, chat and mobile tests before public launch.

## Test checklist
- [x] Apply and verify the baseline schema and migrations 0000, 0001 and 0002 in the SkillSwap Supabase project.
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

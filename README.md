# Skill Swap
Teach what you know. Learn what you love.

Prepared: **2026-12-08**. Original project materials whose ownership is established are attributed to **Gunabala Kandhan**; exclusions and rights limitations appear in COPYRIGHT.md, LICENSE and IP_PROVENANCE.md. No government copyright registration is claimed.

## Deployment status
**Not ready for unrestricted public deployment.** Safe code/database fixes have been applied, but real two-account tests were explicitly deferred by the owner. Video calling is unavailable, not a functioning peer-to-peer service.

## Setup and environment
React 18, TypeScript, Vite, Tailwind and shadcn/Radix; Lovable Cloud provides authentication, PostgreSQL and message updates.
1. Install Bun and run `bun install`.
2. Supply local `.env` values for `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID` from the project's environment settings. These frontend values are public connection identifiers, not private credentials. Never put service keys or private tokens in VITE variables.
3. Run `bun run dev`. Run `bun test` for deterministic matching tests. Use `bun run build` for deployment outside Lovable (Lovable builds automatically).
4. Cloud schema changes are recorded in drizzle/migrations; Git sync alone does not apply migrations or deploy functions.

`.env` is ignored and removed from version control by this audit. Historical revisions may still contain previously tracked public connection values; no history rewrite was performed. Rotate any private credential if the owner discovers one in historical commits.

## Architecture and authorization
Routes: home, profile, matches and skill search. AuthProvider owns the session. Profile edits use transactional save_profile; teach and learn lists are independent. Discovery returns first-name display identity and tags, 24 people per page, not bios or photo URLs. Matches require complementary skills in both directions; curated related tags score 0.8 (threshold 0.7), exact tags score 1. No AI/embedding claim is made.

Tables: profiles, user_skills, connections, messages, terms_acceptance, session_reports and historical call_sessions. Direct skills belong to their owner. Full profiles are visible only to their owner and accepted contacts. A request requires mutual skills; only its recipient can accept. Messaging requires accepted connections and sender consent. Only recipients can update read receipts. Text is limited to 2,000 characters and 30 messages per minute. Database authorization is independent of frontend buttons.

Messages subscribe to filtered inserts/read updates; 15-second refresh recovers missed events. The latest 100 messages are displayed. Messages are stored as plaintext in the database over encrypted transport, **not end-to-end encrypted**, and no automatic retention/deletion is configured.

## Verified defects and fixes
- Sign Up incorrectly opened the Sign In tab; navigation now selects the correct tab.
- Profile saving previously deleted/reinserted skills outside a transaction and closed editing on failure; it is atomic and retains edits on failure.
- Public skill reads and anonymous unrestricted discovery are removed.
- Future signup profile creation trigger was missing and is installed; existing user rows were not modified.
- Sending chat did not append the sender's message; sent messages now appear after successful persistence.
- Invalid multi-column realtime filtering is replaced with scoped events; receipt updates are observed.
- Fake community statistics were removed. Nonfunctional photo upload is replaced by a labeled HTTPS photo URL field.
- The previous video UI opened media and marked calls active without offer/answer/ICE signaling; it now truthfully reports unavailable and does not open media or create records.
- Mobile matches/search navigation, button targets, skill removal labels, search/message labels, consent cancellation and low-contrast button text improved.

## Known limitations / owner configuration
- **Connection inbox is not yet implemented**: requests persist, but recipients cannot accept them through a dedicated inbox yet. Chat requires acceptance; do not market this as a complete communication flow.
- No WebRTC signaling, TURN service, remote peer connectivity, recording, adaptive bitrate or reconnection implementation. Video remains unavailable.
- No typing indicators, push notifications, end-to-end encryption, scheduled message expiry, automated moderation, moderator interface or suspension workflow. Reports store data for owner review only.
- No file upload; HTTPS photo URLs only. External photo hosts may track viewers; use an approved host.
- Matching and selected-tag search operate on the displayed bounded page; related suggestions can precede exact matches on later pages. Discovery is capped at offset 2,400; scalable server-side matching, rate-limited discovery and cursor pagination remain work.
- Existing foreign keys to managed auth users remain from the original project. No destructive migration or existing-record backfill was performed.
- Email sign-in was already enabled. Leaked-password protection was enabled during this audit; email confirmation remains enabled. Owner must verify mail delivery and allowed site/redirect URLs for the final domain in More → Users → Auth settings. No Google/Lovable provider changes were made.
- The legacy match-skills function is no longer called by the app; its public endpoint should be removed or protected before publication. This audit did not deploy or delete functions.
- There is no password recovery page yet. Owner must resolve account recovery before broad deployment.
- Security tool results covered database access and supply chain; no recent deep code-security scan was supplied. Run a fresh scan in Security before publishing.

## Test checklist
Static/unit checks do not substitute for real-user verification. **Owner-created dedicated test accounts required**; the audit created none and changed no user records.
- [ ] Register two accounts; confirm email and verify each profile is created without exposing email as a display name.
- [ ] Sign in/out and refresh; ensure no session/data leak across accounts.
- [ ] Save name, bio, photo URL, teach/learn skills; reload and check persistence and independence.
- [ ] Invalid name/skill/photo values fail without losing previous skills or drafts.
- [ ] Anonymous direct profile/skill/discovery reads fail; one account cannot edit another's records.
- [ ] Exact mutual skills match; one-way skills do not; related tags satisfy both directions.
- [ ] Search teach/learn filters and page navigation work on mobile.
- [ ] After implementing inbox: recipient accepts, requester cannot self-accept, and declined/blocked connections cannot send chat.
- [ ] Accept communication consent; send both ways; verify timestamps, realtime delivery and read receipts across browsers.
- [ ] Confirm only is_read may be edited by the receiver; content/participant edits fail.
- [ ] Report, unmatch and block; unauthorized reads/sends fail; assess retention requirements.
- [ ] Video entry clearly reports unavailable without camera permission or new call session.
- [ ] Complete real two-party video tests after signaling/TURN are implemented.
- [ ] Keyboard navigation, mobile tap targets, screen-reader labels and error/loading states.
- [ ] Fresh security scan, owner review of asset rights and production mail/redirect settings.

## Deployment and GitHub
1. Complete the above blockers/tests and confirm rights to the hero image and excluded materials.
2. Apply migrations to the intended environment; verify auth redirect URLs and email delivery.
3. Publish through Lovable only after review. For external hosting, build and serve `dist` with SPA fallback to index.html and the correct public environment configuration.
4. **GitHub action required:** open Project settings → Git → GitHub, authorize the correct GitHub account/organization in the interactive OAuth screen, then select the intended project connection. Lovable Git sync creates a new private repository; it cannot attach to an existing repository. If this project is already connected, inspect its status and do not reconnect to create another repository. The agent cannot inspect the connection, authorize OAuth or select a repository on your behalf. No repository/project was created or overwritten by this audit.

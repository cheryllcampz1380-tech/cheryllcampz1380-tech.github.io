# World Country Battle — integration branch

This branch assembles the approved app shell and games for review before any
merge to `main` / live deployment.

## Included
- `index.html` — Welcome Back / Dashboard / Games / Community / Leaderboards /
  Wallet shell, with Play buttons linking to all 10 games below.
- `games/` — Arena Brawl, Dragon Wings, Block Craft, Bubble Epic, Jam Bus
  Sandfall, Math & Algebra, Match-3 Candy Kingdom, Country Legends MOBA,
  Hero Rescue, Snake Arena.io (with FM Radio).
- `wcb-config.js` — the existing public Supabase config and the existing
  Monetag/CPAgrip endpoints preserved from the current repo, consolidated in
  one place (duplicated scripts removed). Verify each zone in the Monetag
  dashboard before merge; do not print/share full ad URLs in chat.
- `wcb-ads.js` — passive, frequency-capped Monetag (max 6/hour, 5-minute
  cooldown), never mid-gameplay, no points/rewards for Monetag views/clicks.
  CPAgrip Bonus Offers open only on user tap. AD PREVIEW placeholder signs are
  removed/hidden in this live integration.
- `wcb-supabase.js` — Supabase client using the existing public publishable
  key, with a read-only health check. No database changes are applied here.
- `supabase/migrations/20261215_secure_foundation.sql` — proposed secure
  schema/RLS for review. **Do not apply without backup + project-admin
  access + owner approval.**
- `docs/MIGRATION-AND-BLOCKERS.md` — account/binary preservation and blockers.

## Not yet done (blockers)
1. Supabase project-admin access: verify existing `users`/`players`/
   `game_scores` data, back up, then apply Auth/RLS/ledger migration.
2. Secure auth is not complete: the shell's login/register must be wired to
   Supabase Auth (hashed passwords, no plaintext/reveal), 1 user/name/device
   controls, server check-in/points, admin role + secret-code hash server-side.
3. Monetag dashboard zone verification and CPAgrip completion/postback
   verification by the owner (secure login, never in chat).
4. Pi Developer Portal registration/SDK verification remains last.
5. Merge to `main` only after owner phone test of this branch/PR preview.

Existing accounts cheroy13 (head), bryllv (cheroy13 Left), anne09 (bryllv
Left) must be preserved; nobody re-registers. cheroy13 stays referral default
and Pi username/code even if the public link later goes neutral.

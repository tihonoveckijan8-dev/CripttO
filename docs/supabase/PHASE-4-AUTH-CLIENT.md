# AURUM Phase 4 — Supabase Auth client integration

Date: 2026-12-18  
Supabase project: `cqvjdspcahblvpiqugcv`  
Repository: `tihonoveckijan8-dev/CripttO`

## Implemented

- Loaded the Supabase JS v2 browser client from jsDelivr before the application script.
- Added `cloud-auth.js`, initialized with the project URL and the Supabase publishable key (`sb_publishable_...`). No service-role key or secret is present in the browser.
- Added email/password sign-up and sign-in controls to Account → Security and saves.
- Added cloud sign-out and refresh actions.
- On authenticated sessions, the client reads the current user's AURUM username and wallet using RLS-protected SELECT queries against `aurum_profiles` and `aurum_wallets`.
- Sign-up passes the local profile handle as Auth user metadata `username`; the Auth trigger provisions the AURUM profile, $25,000 wallet, and empty cloud save.
- The existing local account/PIN system remains available.

## Security and data boundaries

- The client never writes to `aurum_wallets`.
- The client never uploads the local game state to `aurum_game_saves`.
- Local balance, portfolio, properties, education, and progression remain local and untrusted.
- The server wallet is displayed separately and is explicitly labelled as not synchronized with the local game balance.
- The publishable key is expected to be public. RLS and server-side authorization remain the security boundary.
- Passwords are passed directly to Supabase Auth and are not stored by the game in localStorage.

## Static validation

- JavaScript syntax compilation passed for `script.js`.
- JavaScript syntax compilation passed for `cloud-auth.js`.
- HTML script order verified: Supabase JS → `cloud-auth.js` → `script.js`.

## Not yet verified

A live sign-up/sign-in round trip has not been run with a real email address. Email confirmation requirements depend on the Supabase Auth project settings and may require the user to confirm their email before a session is created.

## Remaining work

1. Perform a real registration/sign-in test with a user-controlled email address.
2. Add a server-backed game-save contract that excludes authoritative economic state.
3. Map the existing game catalogs and implement atomic server-side purchases.
4. Migrate the game's economic operations from local JavaScript to trusted RPCs.
5. Add account linking/recovery UX and clear distinction between local guest accounts and cloud identities.
6. Add end-to-end tests for session persistence, sign-out, account isolation, and RLS enforcement.

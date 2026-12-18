# AURUM Phase 5 — Revisioned cloud profile and preferences

Date: 2026-12-18  
Supabase project: `cqvjdspcahblvpiqugcv`  
Repository: `tihonoveckijan8-dev/CripttO`

## Implemented

The game now has a separate, versioned cloud-state contract in `public.aurum_game_saves`:

- `cloud_state` — allowlisted profile and chart preferences;
- `cloud_revision` — optimistic concurrency revision;
- `cloud_saved_at` — server timestamp of the last accepted cloud-state change.

The existing `save_data` JSONB column was deliberately left untouched. Inspection found that it contains legacy data from a different client/schema, including large and anomalous economic values. It is not imported, normalized, overwritten, or treated as an AURUM browser-game save.

## Cloud payload v1

Only these fields are synchronized:

- Profile: display name, handle, bio, avatar color, specialization, gender.
- Preferences: chart mode, chart range, selected ticker.
- Save timestamp and schema version.

The following are explicitly excluded: cash/balance, XP/level, coins/market prices, trades, portfolio/holdings, orders, real estate, movable property, education, companies, employees, investors, family, taxes, achievements, buffs, and all purchase/economic entitlements.

Cloud data is applied only to the allowlisted profile and preference fields. It never replaces the local state object.

## Conflict handling

Writes use compare-and-swap semantics:

1. Client reads the current `cloud_revision`.
2. Client updates only when the stored revision still matches.
3. A database trigger increments the revision and sets the server timestamp.
4. If another tab/device has written first, the update affects zero rows; the client reports a conflict and stops background writes until the user explicitly loads the latest cloud copy.

Background saves are debounced/throttled. Manual save and explicit cloud-load actions are available in Account → Security and saves.

## Database validation and access

Migrations `20261218075911_aurum_cloud_state_revisioned` and `20261218080238_harden_aurum_cloud_state_validation` add the columns and harden validation/revision control. The trigger rejects unsupported top-level and nested keys, validates JSON field types and enum values, limits payload size to 8 KiB, and validates the schema version. It runs on every row update so clients cannot forge the revision or server timestamp.

Existing RLS on `aurum_game_saves` remains enabled:
- authenticated users can SELECT only their own row;
- authenticated users can UPDATE only their own row;
- anonymous users cannot SELECT the table.

No service-role key is used in the browser.

## Verification performed

- Migration applied successfully to Supabase.
- Three existing save rows have valid initialized `cloud_state` envelopes.
- A transactional trigger test confirmed revision increments and server timestamp behavior; rollback left no test data behind.
- Attempts to add a forbidden `balance` field and omit the schema version were rejected by the database.
- RLS remains enabled; authenticated SELECT/UPDATE grants exist; anonymous SELECT is false.
- JavaScript syntax compilation passed for `script.js` and `cloud-auth.js`.

## Not yet verified

A live browser round-trip using a real signed-in user and two separate browser sessions/devices has not yet been performed. Therefore, network-level save/load, real-world conflict behavior, and browser rendering still need end-to-end validation.

## Remaining work

1. Run a live sign-in → cloud load → profile/preference edit → cloud save → reload test.
2. Test two-tab conflict handling and account isolation with two test accounts.
3. Add broader server-authoritative progression/economy tables and RPCs. Do not extend this untrusted cloud JSON with economic entitlements.
4. Decide separately whether legacy `save_data` rows should be archived, migrated, or retained for their original client.

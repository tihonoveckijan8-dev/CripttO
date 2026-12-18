# AURUM Phase 6 — Asset lifecycle RPCs

**Date:** 2026-12-18  
**Supabase project:** `cqvjdspcahblvpiqugcv`  
**Migration:** `20261218115150_aurum_asset_lifecycle`

## Delivered

Added four authenticated RPCs:

- `aurum_get_economy_state()` — returns the caller's server wallet, progression, owned assets, active catalog and server timestamp.
- `aurum_sell_asset(asset_type, asset_id, request_id)` — sells an asset owned by the authenticated player, credits the server wallet and writes an idempotent ledger receipt.
- `aurum_renovate_asset(asset_id, request_id)` — renovates owned real estate, charges the server wallet, increments renovation level and XP, and writes an idempotent ledger receipt.
- `aurum_set_residence(asset_id)` — selects only an owned residential real-estate catalog item; null clears the current residence.

All mutation RPCs derive identity from `auth.uid()`, lock the player's progression row to serialize lifecycle transitions, lock wallet/ownership rows, and never accept a client-provided price or user ID. Public/anon EXECUTE was revoked; authenticated EXECUTE was granted.

## Server rules

### Real-estate sale

`round(base_price * (1 + renovation_level * 0.22) * 0.94, 2)`

This preserves the client-side 22% value increase per renovation level and 6% sale haircut, but uses a fixed server catalog base price.

### Real-estate renovation

`round(base_price * 0.45 * 1.75 ^ current_renovation_level, 2)`

Maximum level: 5. XP reward: `120 + next_level * 60`. Renovation spend is added to acquisition basis.

### Property sale

`round(base_price * catalog_data.resaleBase * value_multiplier, 2)`

The multiplier is read from the server-owned ownership row, not supplied by the client.

## Known parity gaps

- The browser's real-estate market index (0.78–2.25) is still local-only. Server purchase and sale currently use the static catalog base price. A server-controlled market index/tick must be designed before exact price parity.
- Client-side appreciation ticks for selected collectible property are not ported. Server sale uses the stored `value_multiplier`, initially 1.
- Tax accrual on realized asset profit, family harmony effects, prestige totals, rental income and upkeep are not yet server-authoritative.
- No legacy local ownership, balances, or progression were imported.
- Authenticated browser sessions now load wallet/progression/owned assets through `aurum_get_economy_state()` and route real-estate/property purchase, sale, renovation and residence selection through the RPCs. Offline/local accounts retain the legacy local behavior.
- Other economic systems (upgrades, companies, employees, education, investors, taxes, rewards, passive income, etc.) are still local-only; this integration is a limited asset vertical slice, not a fully server-authoritative game.

## Verification

Executed transaction-scoped tests and rolled the transaction back:

- property sale proceeds calculation;
- repeated sale request returns the stored receipt and does not double-credit;
- renovation cost, level and XP;
- repeated renovation request is idempotent;
- residence selection only accepts an owned residential object;
- economy-state payload includes wallet, progression, owned assets and catalog;
- anon cannot execute sale/renovation; authenticated can.

The test transaction was rolled back. Existing player balances and assets were not changed by verification.

## Browser integration update

Updated `cloud-auth.js` with authenticated RPC wrappers and request UUID generation. Updated `script.js` to hydrate the visible asset state from the server after session initialization, sign-in, and cloud refresh. Asset lifecycle actions in authenticated sessions now call server RPCs and then rehydrate the wallet and owned-asset state. The UI displays a warning that sale-tax accounting is not yet server-backed. Server-hydrated wallet/progression/asset fields are kept out of localStorage snapshots; the pre-cloud local state is restored on cloud sign-out.

JavaScript syntax validation passed for both `script.js` and `cloud-auth.js` after the integration.

Not yet verified: live browser end-to-end behavior with a real authenticated session, multiple tabs/devices, and network interruption/retry. A browser smoke test is still required before treating the UI integration as production-ready.

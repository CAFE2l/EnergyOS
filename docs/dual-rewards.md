# Dual rewards: XP and coins

EnergyOS keeps progress and spending separate in local IndexedDB.

- **XP** is permanently derived from `xp_days`: five XP per completed task plus ten XP for a day at or above 80% completion. It is never deducted by store operations. Lifetime XP drives the Bronze, Silver, Gold, and Diamond level.
- **Coins** live in `settings.coins`. At the close of a leaderboard week, first, second, and third receive 100, 50, and 35 coins respectively.
- **Purchases** are written to the `store` table in the same Dexie transaction that deducts coins. Non-consumable unlocks use a unique entitlement key, so they cannot be bought twice. Consumables (streak insurance and double-XP day) may be bought multiple times.
- **Weekly coin awards** are written to `coin_awards`, uniquely keyed by ISO week. Refreshing the app or retrying while offline cannot issue the same award twice.

## Offline and anti-cheat behavior

Screenshot proofs are SHA-256 hashed on-device. The unique screenshot hash table rejects reuse before a task can be verified. Image bytes remain local.

The app can settle a previous week's **cached** standings while offline, which preserves the offline-first experience. For a shared production leaderboard, the server must calculate verified final standings and issue the coin award; a client-controlled IndexedDB wallet cannot be an authority against a user who edits local browser data. Sync the resulting award id/week key to devices and retain the unique-week check on both sides.

## Maintainer extension points

`src/services/coinService.ts` contains the catalog, all prices, wallet operations, and weekly reward mapping. Applying a purchased power-up is intentionally a separate feature from purchasing it: when adding that behavior, consume the relevant `store` purchase in the same transaction as its effect. This keeps a purchase receipt and prevents accidental double use.

`src/services/leaderboardService.ts` provides `getWeeklyCoinReward` for podium UI and `finalizeCachedPreviousWeekRewards` for the local settlement flow. The leaderboard stays ordered by weekly XP, then lifetime XP, then name.

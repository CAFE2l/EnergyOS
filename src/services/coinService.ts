/**
 * Offline-first coin wallet and store.
 *
 * XP is deliberately absent from every write in this module. The two ledgers
 * are separate: xp_days derives permanent progress while settings.coins is a
 * spendable balance. Dexie transactions make a deduction/grant and its
 * idempotency record atomic on one device.
 */
import { db, getSettings } from '@/database/index';
import type { LeaderboardEntry, StoreItemId, StorePurchase, WeeklyCoinAward } from '@/types/index';

export interface StoreItem {
  id: StoreItemId;
  name: string;
  description: string;
  price: number;
  /** Entitlements may be bought once; consumables may be bought repeatedly. */
  consumable: boolean;
}

export const STORE_ITEMS: readonly StoreItem[] = [
  { id: 'streak-insurance', name: 'Streak insurance', description: 'Protect one missed streak day.', price: 40, consumable: true },
  { id: 'double-xp-day', name: 'Double XP day', description: 'Apply a multiplier to one future qualifying day.', price: 60, consumable: true },
  { id: 'advanced-analytics', name: 'Advanced analytics', description: 'Unlock deeper reports and trends.', price: 150, consumable: false },
  { id: 'exclusive-badge', name: 'Exclusive achievement badge', description: 'Add a collectible profile badge.', price: 90, consumable: false },
] as const;

export const WEEKLY_COIN_REWARDS: Record<1 | 2 | 3, number> = { 1: 100, 2: 50, 3: 35 };

export class StorePurchaseError extends Error {}

export async function getStorePurchases(): Promise<StorePurchase[]> {
  return db.store.orderBy('purchasedAt').reverse().toArray();
}

export async function purchaseStoreItem(itemId: StoreItemId): Promise<StorePurchase> {
  const item = STORE_ITEMS.find((candidate) => candidate.id === itemId);
  if (!item) throw new StorePurchaseError('Unknown store item.');

  return db.transaction('rw', db.settings, db.store, async () => {
    const settings = await getSettings();
    if (!item.consumable) {
      const owned = await db.store.where('entitlementKey').equals(item.id).first();
      if (owned) throw new StorePurchaseError('You already own this item.');
    }
    const balance = settings.coins ?? 0;
    if (balance < item.price) throw new StorePurchaseError('Not enough coins for this item.');

    const purchase: StorePurchase = {
      id: crypto.randomUUID(),
      itemId: item.id,
      price: item.price,
      purchasedAt: new Date(),
      ...(item.consumable ? {} : { entitlementKey: item.id }),
    };
    await db.settings.update('default', { coins: balance - item.price });
    await db.store.add(purchase);
    return purchase;
  });
}

/**
 * Award the local user once for a completed week. The unique weekKey prevents
 * duplicate claims after refreshes, retries, and offline restarts.
 */
export async function distributeWeeklyCoins(
  weekKey: string,
  entries: LeaderboardEntry[],
): Promise<WeeklyCoinAward | null> {
  const self = entries.find((entry) => entry.isSelf);
  if (!self || self.rank < 1 || self.rank > 3) return null;
  const rank = self.rank as 1 | 2 | 3;

  return db.transaction('rw', db.settings, db.coin_awards, async () => {
    const existing = await db.coin_awards.where('weekKey').equals(weekKey).first();
    if (existing) return existing;

    const settings = await getSettings();
    const award: WeeklyCoinAward = {
      id: crypto.randomUUID(),
      weekKey,
      rank,
      coins: WEEKLY_COIN_REWARDS[rank],
      awardedAt: new Date(),
    };
    await db.settings.update('default', { coins: (settings.coins ?? 0) + award.coins });
    await db.coin_awards.add(award);
    return award;
  });
}

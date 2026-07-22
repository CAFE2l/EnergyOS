import { useState } from 'react';
import { ArrowLeft, Check, Coins, LockKeyhole, ShoppingBag } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { MainLayout } from '@/layouts/MainLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { db } from '@/database/index';
import { purchaseStoreItem, STORE_ITEMS, StorePurchaseError } from '@/services/coinService';

export function StorePage() {
  const settings = useLiveQuery(() => db.settings.get('default'), []);
  const purchases = useLiveQuery(() => db.store.toArray(), []) ?? [];
  const [message, setMessage] = useState<string | null>(null);
  const [buying, setBuying] = useState<string | null>(null);
  const coins = settings?.coins ?? 0;

  const purchase = async (itemId: typeof STORE_ITEMS[number]['id']) => {
    setBuying(itemId);
    setMessage(null);
    try {
      await purchaseStoreItem(itemId);
      setMessage('Purchase complete. Your XP was not changed.');
    } catch (error) {
      setMessage(error instanceof StorePurchaseError ? error.message : 'Purchase could not be completed.');
    } finally {
      setBuying(null);
    }
  };

  return (
    <MainLayout>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <NavLink to="/profile" className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-gray-200">
              <ArrowLeft className="w-5 h-5" />
            </NavLink>
            <div>
              <h1 className="text-3xl font-bold text-gray-100">Reward store</h1>
              <p className="text-sm text-gray-400">Spend coins, never XP.</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-400/20 px-4 py-2 text-amber-200">
            <Coins className="w-5 h-5" />
            <span className="font-bold tabular-nums">{coins}</span>
          </div>
        </div>

        {message && <p className="text-sm rounded-lg bg-gray-800 p-3 text-gray-300">{message}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          {STORE_ITEMS.map((item) => {
            const owned = !item.consumable && purchases.some((purchase) => purchase.itemId === item.id);
            return (
              <Card key={item.id} className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-gray-100">{item.name}</h2>
                    <p className="text-sm text-gray-400 mt-1">{item.description}</p>
                  </div>
                  {item.consumable ? <ShoppingBag className="w-5 h-5 text-blue-400" /> : <LockKeyhole className="w-5 h-5 text-purple-400" />}
                </div>
                <div className="mt-auto flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-300"><Coins className="w-4 h-4" />{item.price}</span>
                  {owned ? (
                    <span className="inline-flex items-center gap-1 text-sm text-green-400"><Check className="w-4 h-4" />Owned</span>
                  ) : (
                    <Button size="sm" onClick={() => purchase(item.id)} loading={buying === item.id} disabled={coins < item.price}>Buy</Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </motion.div>
    </MainLayout>
  );
}

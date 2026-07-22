import { clearLocalDexieData } from '@/database/index';
import { isDevOrPreview } from '@/lib/env';
import { seedTestData } from '@/utils/seedData';

export interface EnergyOSDevTools {
  clearLocalData: () => Promise<void>;
  seedTestData: () => Promise<void>;
}

declare global {
  interface Window {
    __energyOS_dev?: EnergyOSDevTools;
  }
}

async function clearLocalData(): Promise<void> {
  if (!isDevOrPreview()) {
    throw new Error('__energyOS_dev.clearLocalData() is only available in dev/preview');
  }
  await clearLocalDexieData();
  console.info('[dev] Local Dexie data cleared');
}

async function runSeedTestData(): Promise<void> {
  if (!isDevOrPreview()) {
    throw new Error('__energyOS_dev.seedTestData() is only available in dev/preview');
  }
  await seedTestData();
  console.info('[dev] seedTestData() finished');
}

export function registerDevTools(): void {
  if (!isDevOrPreview()) return;

  window.__energyOS_dev = {
    clearLocalData,
    seedTestData: runSeedTestData,
  };

  console.info(
    '[dev] EnergyOS dev tools: window.__energyOS_dev.clearLocalData() | .seedTestData()'
  );
}

export { clearLocalData };

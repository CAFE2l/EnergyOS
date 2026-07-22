import { db } from '@/database/index';
import type { DailyDebrief } from '@/types/index';
import { isDevOrPreview } from '@/lib/env';
import { getLocalDateString, subtractLocalDays } from '@/lib/dates';

export async function seedTestData(): Promise<void> {
  if (!isDevOrPreview()) return;

  const existingDebriefs = await db.daily_debrief.count();
  if (existingDebriefs >= 7) return;

  const debriefs: DailyDebrief[] = [];
  const today = getLocalDateString();

  for (let i = 29; i >= 0; i--) {
    const dateStr = subtractLocalDays(today, i);

    const obstacles = [
      'poor_sleep',
      'phone',
      'social_media',
      'work',
      'low_motivation',
      'poor_planning',
      'health',
    ];

    const debrief: DailyDebrief = {
      id: crypto.randomUUID(),
      date: dateStr,
      rating: Math.floor(Math.random() * 5) + 6,
      missionStatus: Math.random() > 0.3 ? 'yes' : Math.random() > 0.5 ? 'partial' : 'no',
      sleepHours: Math.round((Math.random() * 3 + 6) * 10) / 10,
      energy: Math.floor(Math.random() * 5) + 5,
      focus: Math.floor(Math.random() * 5) + 5,
      stress: Math.floor(Math.random() * 6) + 2,
      obstacle: obstacles[Math.floor(Math.random() * obstacles.length)] as DailyDebrief['obstacle'],
      obstacleDescription: 'Working on this.',
      reflection: 'Good day overall. Need to improve focus tomorrow.',
      createdAt: new Date(dateStr),
    };

    debriefs.push(debrief);
  }

  await db.daily_debrief.bulkAdd(debriefs);
  console.info('[dev] Test debrief data seeded (30 days)');
}

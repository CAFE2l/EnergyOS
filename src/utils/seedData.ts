import { db } from '@/database/index';
import type { DailyDebrief } from '@/types/index';

export async function seedTestData() {
  // Check if data already exists
  const existingDebriefs = await db.daily_debrief.count();
  if (existingDebriefs >= 7) return; // Already seeded

  const debriefs: DailyDebrief[] = [];
  const today = new Date();

  // Generate 30 days of test data
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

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
      rating: Math.floor(Math.random() * 5) + 6, // 6-10
      missionStatus: Math.random() > 0.3 ? 'yes' : Math.random() > 0.5 ? 'partial' : 'no',
      sleepHours: Math.round((Math.random() * 3 + 6) * 10) / 10, // 6-9 hours
      energy: Math.floor(Math.random() * 5) + 5, // 5-10
      focus: Math.floor(Math.random() * 5) + 5, // 5-10
      stress: Math.floor(Math.random() * 6) + 2, // 2-8
      obstacle: obstacles[Math.floor(Math.random() * obstacles.length)] as any,
      obstacleDescription: 'Working on this.',
      reflection: 'Good day overall. Need to improve focus tomorrow.',
      createdAt: new Date(dateStr),
    };

    debriefs.push(debrief);
  }

  // Bulk insert
  await db.daily_debrief.bulkAdd(debriefs);
  console.log('✓ Test data seeded');
}

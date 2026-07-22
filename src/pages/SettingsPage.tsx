import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Bell, Flame, Globe, Moon, Sun, Target, User, Trash2 } from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { useSettings } from '@/hooks/useSettings';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { STREAK_TASK_THRESHOLD } from '@/lib/streak';
import { getDefaultTimezone, getTimezoneOptions } from '@/lib/timezone';
import { COUNTRY_OPTIONS, countryCodeToFlag } from '@/lib/flags';
import { clearLocalDexieData } from '@/database/index';
import { cn } from '@/lib/utils';

export function SettingsPage() {
  const { settings, loading, updateSettings } = useSettings();
  const [clearing, setClearing] = useState(false);

  const timezoneOptions = getTimezoneOptions();

  if (loading || !settings) {
    return (
      <MainLayout>
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="h-10 bg-gray-800 rounded-lg animate-pulse" />
          <div className="h-48 bg-gray-800 rounded-lg animate-pulse" />
          <div className="h-48 bg-gray-800 rounded-lg animate-pulse" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto space-y-6"
      >
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-gray-100">Settings</h1>
          <p className="text-gray-400 text-sm">App preferences and configuration</p>
        </div>

        <NavLink to="/profile">
          <Card className="cursor-pointer hover:border-gray-600 group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <User className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-200 group-hover:text-blue-300 transition-colors">
                    Profile
                  </h3>
                  <p className="text-xs text-gray-500">
                    Photo, name, password, achievements
                  </p>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-gray-600 rotate-180 group-hover:text-blue-400 transition-colors" />
            </div>
          </Card>
        </NavLink>

        <Card>
          <div className="flex items-center gap-2 mb-1">
            <Moon className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-semibold text-gray-100">Appearance</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">Choose your preferred color theme.</p>
          <div className="flex gap-3">
            {(['dark', 'light'] as const).map((theme) => (
              <button
                key={theme}
                onClick={() => updateSettings({ theme })}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border text-sm font-medium transition-colors',
                  settings.theme === theme
                    ? 'border-blue-500 bg-blue-500/10 text-blue-300'
                    : 'border-gray-700 bg-gray-800/50 text-gray-400 hover:border-gray-600'
                )}
              >
                {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                {theme === 'dark' ? 'Dark' : 'Light'}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1">
            <Flame className="w-5 h-5 text-orange-400" />
            <h2 className="text-lg font-semibold text-gray-100">Streak Criteria</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Minimum task completion rate required to count a day toward your streak.
            Days without any missions do not count. XP is awarded separately at ≥80% completion.
          </p>
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-300">
              Task completion threshold: {settings.streakTaskThreshold ?? STREAK_TASK_THRESHOLD}%
            </label>
            <input
              type="range"
              min={50}
              max={100}
              step={5}
              value={settings.streakTaskThreshold ?? STREAK_TASK_THRESHOLD}
              onChange={(e) =>
                updateSettings({ streakTaskThreshold: Number(e.target.value) })
              }
              className="w-full accent-orange-500"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1">
            <Globe className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-semibold text-gray-100">Timezone & Country</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Timezone drives day boundaries and streaks. Country is shown as a flag on the leaderboard.
          </p>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Timezone</label>
              <p className="text-xs text-gray-500 mb-2">
                Detected: <span className="text-gray-400">{getDefaultTimezone()}</span>
              </p>
              <select
                value={settings.timezone ?? getDefaultTimezone()}
                onChange={(e) => updateSettings({ timezone: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {timezoneOptions.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Country {settings.country ? countryCodeToFlag(settings.country) : ''}
              </label>
              <select
                value={settings.country ?? ''}
                onChange={(e) => updateSettings({ country: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {COUNTRY_OPTIONS.map((c) => (
                  <option key={c.code || 'none'} value={c.code}>
                    {c.code ? `${countryCodeToFlag(c.code)} ${c.name}` : c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-1">
            <Target className="w-5 h-5 text-green-400" />
            <h2 className="text-lg font-semibold text-gray-100">Daily Goal</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Target number of missions to complete per day.
          </p>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Input
                type="number"
                min={1}
                max={20}
                value={settings.dailyGoal}
                onChange={(e) => {
                  const value = Math.min(20, Math.max(1, Number(e.target.value) || 1));
                  updateSettings({ dailyGoal: value });
                }}
              />
            </div>
            <span className="text-sm text-gray-500 pb-2.5">missions / day</span>
          </div>
        </Card>

        <Card className="opacity-60">
          <div className="flex items-center gap-2 mb-1">
            <Bell className="w-5 h-5 text-gray-500" />
            <h2 className="text-lg font-semibold text-gray-100">Notifications</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Daily reminders and debrief prompts — coming soon.
          </p>
          <Button variant="secondary" size="sm" disabled>
            Enable notifications
          </Button>
        </Card>

        <Card className="border-red-500/20">
          <div className="flex items-center gap-2 mb-1">
            <Trash2 className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-semibold text-gray-100">Reset Local Data</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Clear all local tasks, history, debriefs, and settings. This does not affect your Neon cloud data.
          </p>
          <Button
            variant="secondary"
            size="sm"
            loading={clearing}
            onClick={async () => {
              if (!window.confirm('This will delete ALL local data (tasks, history, debriefs, settings). Continue?')) return;
              setClearing(true);
              try {
                await clearLocalDexieData();
                window.location.reload();
              } finally {
                setClearing(false);
              }
            }}
          >
            Clear All Local Data
          </Button>
        </Card>
      </motion.div>
    </MainLayout>
  );
}

import { useState, useEffect } from 'react';
import type { Settings } from '@/types/index';
import { getSettings, updateSettings } from '@/database/index';

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await getSettings();
      setSettings(data);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateUserSettings = async (updates: Partial<Settings>) => {
    try {
      await updateSettings(updates);
      const updated = await getSettings();
      setSettings(updated);
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  };

  return {
    settings,
    loading,
    updateSettings: updateUserSettings,
  };
}

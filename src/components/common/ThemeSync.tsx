import { useEffect } from 'react';
import { useSettings } from '@/hooks/useSettings';

export function ThemeSync() {
  const { settings } = useSettings();

  useEffect(() => {
    const theme = settings?.theme ?? 'dark';
    document.documentElement.setAttribute('data-theme', theme);
  }, [settings?.theme]);

  return null;
}

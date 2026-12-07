import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const query = '(prefers-color-scheme: dark)';
const systemTheme = (): Theme => (window.matchMedia(query).matches ? 'dark' : 'light');

export function useTheme() {
  const [system, setSystem] = useState<Theme>(systemTheme);
  const [override, setOverride] = useState<Theme | null>(null);
  const theme = override ?? system;

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setSystem(systemTheme());
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return { theme, toggle: () => setOverride(theme === 'dark' ? 'light' : 'dark') };
}

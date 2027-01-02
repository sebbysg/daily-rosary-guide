import { useState, useCallback } from 'react';

export interface Settings {
  readAloud: boolean;
  waitForFinish: boolean;
  voiceURI: string;
  speechRate: number;
}

const DEFAULTS: Settings = {
  readAloud: false,
  waitForFinish: false,
  voiceURI: '',
  speechRate: 0.85,
};

function load(): Settings {
  try {
    const raw = localStorage.getItem('rosary-settings');
    if (!raw) return DEFAULTS;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return DEFAULTS;
    const candidate = parsed as Partial<Record<keyof Settings, unknown>>;
    return {
      readAloud:
        typeof candidate.readAloud === 'boolean' ? candidate.readAloud : DEFAULTS.readAloud,
      waitForFinish:
        typeof candidate.waitForFinish === 'boolean'
          ? candidate.waitForFinish
          : DEFAULTS.waitForFinish,
      voiceURI: typeof candidate.voiceURI === 'string' ? candidate.voiceURI : DEFAULTS.voiceURI,
      speechRate:
        typeof candidate.speechRate === 'number' && Number.isFinite(candidate.speechRate)
          ? candidate.speechRate
          : DEFAULTS.speechRate,
    };
  } catch {
    // Private browsing, quota errors, or corrupt JSON should fall back to defaults.
    return DEFAULTS;
  }
}

function save(s: Settings) {
  localStorage.setItem('rosary-settings', JSON.stringify(s));
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(load);

  const update = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings(prev => {
      const next = { ...prev, [key]: value };
      if (key === 'readAloud' && !value) {
        next.waitForFinish = false;
      }
      save(next);
      return next;
    });
  }, []);

  return { settings, update };
}

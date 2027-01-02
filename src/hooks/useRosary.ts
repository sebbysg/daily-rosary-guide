import { useState, useCallback } from 'react';
import { buildPrayerSequence, PrayerStep } from '../data/prayers';
import { getTodaysMysterySet, mysteryGroups, MysterySet } from '../data/mysteries';

export type AppScreen = 'home' | 'praying' | 'complete';

export interface StreakData {
  count: number;
  lastDate: string;
}

function getTodayKey(): string {
  return new Date().toISOString().split('T')[0];
}

const EMPTY_STREAK: StreakData = { count: 0, lastDate: '' };

function isStreakData(value: unknown): value is StreakData {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.count === 'number' &&
    Number.isFinite(candidate.count) &&
    typeof candidate.lastDate === 'string'
  );
}

function loadStreak(): StreakData {
  try {
    const raw = localStorage.getItem('rosary-streak');
    if (!raw) return EMPTY_STREAK;
    const parsed: unknown = JSON.parse(raw);
    if (isStreakData(parsed)) {
      return { count: parsed.count, lastDate: parsed.lastDate };
    }
  } catch {
    // Private browsing, quota errors, or corrupt JSON should not block prayer.
    return EMPTY_STREAK;
  }
  return EMPTY_STREAK;
}

function saveStreak(data: StreakData) {
  localStorage.setItem('rosary-streak', JSON.stringify(data));
}

function computeNewStreak(current: StreakData): StreakData {
  const today = getTodayKey();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (current.lastDate === today) return current;
  if (current.lastDate === yesterday) {
    return { count: current.count + 1, lastDate: today };
  }
  return { count: 1, lastDate: today };
}

export function useRosary() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [intention, setIntention] = useState('');
  const [stepIndex, setStepIndex] = useState(0);
  const [streak, setStreak] = useState<StreakData>(loadStreak);
  const [fade, setFade] = useState(true);

  const mysterySet: MysterySet = getTodaysMysterySet();
  const group = mysteryGroups[mysterySet];
  const steps: PrayerStep[] = buildPrayerSequence();

  const startPraying = useCallback(() => {
    setStepIndex(0);
    setFade(true);
    setScreen('praying');
  }, []);

  const advance = useCallback(() => {
    if (stepIndex < steps.length - 1) {
      setFade(false);
      setTimeout(() => {
        setStepIndex(i => i + 1);
        setFade(true);
      }, 180);
    } else {
      const newStreak = computeNewStreak(streak);
      saveStreak(newStreak);
      setStreak(newStreak);
      setScreen('complete');
    }
  }, [stepIndex, steps.length, streak]);

  const goBack = useCallback(() => {
    if (stepIndex > 0) {
      setFade(false);
      setTimeout(() => {
        setStepIndex(i => i - 1);
        setFade(true);
      }, 180);
    }
  }, [stepIndex]);

  const restart = useCallback(() => {
    setIntention('');
    setStepIndex(0);
    setScreen('home');
  }, []);

  const currentStep = steps[stepIndex];
  const progress = steps.length > 0 ? (stepIndex + 1) / steps.length : 0;

  const hmBeadsForCurrentDecade = (): { total: number; done: number } => {
    const step = currentStep;
    if (!step) return { total: 10, done: 0 };
    if (step.type === 'hail-mary' && step.mysteryIndex !== undefined && step.hmIndex !== undefined) {
      return { total: 10, done: step.hmIndex };
    }
    return { total: 10, done: 0 };
  };

  return {
    screen,
    intention,
    setIntention,
    stepIndex,
    steps,
    currentStep,
    mysterySet,
    group,
    startPraying,
    advance,
    goBack,
    restart,
    progress,
    streak,
    fade,
    hmBeadsForCurrentDecade,
  };
}

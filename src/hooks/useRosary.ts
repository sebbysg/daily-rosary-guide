import { useState, useCallback, useRef } from 'react';
import { buildPrayerSequence, PrayerStep } from '../data/prayers';
import { getTodaysMysterySet, mysteryGroups, MysterySet } from '../data/mysteries';
import { StepChange } from '../lib/stepChange';
import { EMPTY_STREAK, activeCount, completeDay, parseStreak, type StreakData } from '../lib/streak';

export type AppScreen = 'home' | 'praying' | 'complete';

export type { StreakData };

const FADE_MS = 180;

function loadStreak(): StreakData {
  try {
    return parseStreak(localStorage.getItem('rosary-streak'));
  } catch {
    // Private browsing can refuse storage. That should not block prayer.
    return EMPTY_STREAK;
  }
}

function saveStreak(data: StreakData) {
  try {
    localStorage.setItem('rosary-streak', JSON.stringify(data));
  } catch {
    // As above: finishing the Rosary matters more than saving the streak.
  }
}

export function useRosary() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [intention, setIntention] = useState('');
  const [stepIndex, setStepIndex] = useState(0);
  const [streak, setStreak] = useState<StreakData>(loadStreak);
  const [fade, setFade] = useState(true);
  const stepChange = useRef(new StepChange(FADE_MS)).current;

  const mysterySet: MysterySet = getTodaysMysterySet();
  const group = mysteryGroups[mysterySet];
  const steps: PrayerStep[] = buildPrayerSequence();

  const startPraying = useCallback(() => {
    stepChange.cancel();
    setStepIndex(0);
    setFade(true);
    setScreen('praying');
  }, [stepChange]);

  const goToStep = useCallback((target: number) => {
    const started = stepChange.start(target, steps.length, index => {
      setStepIndex(index);
      setFade(true);
    });
    if (started) setFade(false);
  }, [stepChange, steps.length]);

  const advance = useCallback(() => {
    if (stepChange.pending) return;
    if (stepIndex < steps.length - 1) {
      goToStep(stepIndex + 1);
    } else {
      const newStreak = completeDay(streak, new Date());
      saveStreak(newStreak);
      setStreak(newStreak);
      setScreen('complete');
    }
  }, [stepChange, goToStep, stepIndex, steps.length, streak]);

  const goBack = useCallback(() => {
    goToStep(stepIndex - 1);
  }, [goToStep, stepIndex]);

  const restart = useCallback(() => {
    stepChange.cancel();
    setIntention('');
    setStepIndex(0);
    setScreen('home');
  }, [stepChange]);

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
    streak: { ...streak, count: activeCount(streak, new Date()) },
    fade,
    hmBeadsForCurrentDecade,
  };
}

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, X } from 'lucide-react';
import { PrayerStep } from '../data/prayers';
import { MysteryGroup } from '../data/mysteries';
import BeadTracker from './BeadTracker';
import MysteryCard from './MysteryCard';

interface PrayerScreenProps {
  steps: PrayerStep[];
  stepIndex: number;
  currentStep: PrayerStep;
  group: MysteryGroup;
  intention: string;
  fade: boolean;
  progress: number;
  dark: boolean;
  onNext: () => void;
  onBack: () => void;
  onExit: () => void;
  readAloud: boolean;
  waitForFinish: boolean;
  isPlaying: boolean;
  onSpeak: (text: string) => void;
  onCancel: () => void;
}

function getPrayerTitle(step: PrayerStep, group: MysteryGroup): string {
  if (step.type === 'mystery-announcement') {
    const mystery = group.mysteries[step.mysteryIndex ?? 0];
    return `Mystery ${(step.mysteryIndex ?? 0) + 1}: ${mystery?.name ?? ''}`;
  }
  return step.label;
}

function getPrayerSubtitle(step: PrayerStep): string | null {
  return step.subLabel ?? null;
}

function getSpeechText(step: PrayerStep, group: MysteryGroup): string | null {
  if (step.type === 'mystery-announcement') {
    const mystery = group.mysteries[step.mysteryIndex ?? 0];
    if (!mystery) return null;
    return `Mystery ${(step.mysteryIndex ?? 0) + 1}: ${mystery.name}. ${mystery.reflection}`;
  }
  return step.text ?? null;
}

const stepBgColors: Record<string, string> = {
  'sign-of-the-cross': '#3d2800',
  'apostles-creed': '#3b0764',
  'our-father': '#1e3a5f',
  'hail-mary': '#4a1060',
  'glory-be': '#064e3b',
  'fatima': '#451a03',
  'mystery-announcement': '#312e81',
  'hail-holy-queen': '#4a1042',
};

const stepBgColorsLight: Record<string, string> = {
  'sign-of-the-cross': '#fdf8ee',
  'apostles-creed': '#f5edfa',
  'our-father': '#e8f4fd',
  'hail-mary': '#fdf0f8',
  'glory-be': '#ecfdf5',
  'fatima': '#fff7ed',
  'mystery-announcement': '#f0f0ff',
  'hail-holy-queen': '#fdf0f8',
};

export default function PrayerScreen({
  steps,
  stepIndex,
  currentStep,
  group,
  intention,
  fade,
  progress,
  dark,
  onNext,
  onBack,
  onExit,
  readAloud,
  waitForFinish,
  isPlaying,
  onSpeak,
  onCancel,
}: PrayerScreenProps) {
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const isMystery = currentStep.type === 'mystery-announcement';
  const mystery = isMystery ? group.mysteries[currentStep.mysteryIndex ?? 0] : null;
  const isLastStep = stepIndex === steps.length - 1;

  const cardBg = dark
    ? stepBgColors[currentStep.type] ?? '#1a1040'
    : stepBgColorsLight[currentStep.type] ?? '#fdf6e3';

  const readAloudRef = useRef(readAloud);
  readAloudRef.current = readAloud;

  const onSpeakRef = useRef(onSpeak);
  onSpeakRef.current = onSpeak;

  const groupRef = useRef(group);
  groupRef.current = group;

  const currentStepRef = useRef(currentStep);
  currentStepRef.current = currentStep;

  useEffect(() => {
    const text = getSpeechText(currentStepRef.current, groupRef.current);
    if (readAloudRef.current && text) {
      onSpeakRef.current(text);
    }
  }, [currentStep.id]);

  useEffect(() => {
    if (!readAloud) {
      onCancel();
    }
  }, [readAloud, onCancel]);

  useEffect(() => {
    return () => {
      onCancel();
    };
  }, [onCancel]);

  const speechText = getSpeechText(currentStep, group);

  function handleNext() {
    onCancel();
    onNext();
  }

  function handleBack() {
    onCancel();
    onBack();
  }

  function handleReplay() {
    if (speechText) onSpeak(speechText);
  }

  const nextHidden = readAloud && waitForFinish && isPlaying;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: dark ? '#1a1040' : '#fdf6e3' }}
    >
      <div className="flex items-center justify-between px-5 pt-5 pb-2">
        <button
          onClick={handleBack}
          disabled={stepIndex === 0}
          className="w-11 h-11 rounded-full flex items-center justify-center transition-all active:scale-90"
          style={{
            backgroundColor: dark ? '#2d1f5e' : '#f0e8cc',
            color: stepIndex === 0 ? (dark ? '#4c3898' : '#c9b8a0') : dark ? '#c4b5fd' : '#7c3aed',
          }}
          aria-label="Previous prayer"
        >
          <ChevronLeft size={22} />
        </button>

        <div className="text-center flex-1 mx-3">
          <div className="flex items-center justify-center gap-1 mb-1">
            {Array.from({ length: 5 }).map((_, i) => {
              const decadeIdx = currentStep.mysteryIndex ?? -1;
              const done = decadeIdx > i;
              const active = decadeIdx === i;
              return (
                <div
                  key={i}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: active ? 20 : 10,
                    height: 10,
                    backgroundColor: done
                      ? group.color
                      : active
                      ? group.color
                      : dark
                      ? '#2d1f5e'
                      : '#e0d4c0',
                    opacity: done ? 1 : active ? 1 : 0.4,
                  }}
                />
              );
            })}
          </div>
          <p className="text-xs font-medium" style={{ color: dark ? '#9ca3af' : '#6b7280' }}>
            Step {stepIndex + 1} of {steps.length}
          </p>
        </div>

        <button
          onClick={() => setShowExitConfirm(true)}
          className="w-11 h-11 rounded-full flex items-center justify-center transition-all active:scale-90"
          style={{
            backgroundColor: dark ? '#2d1f5e' : '#f0e8cc',
            color: dark ? '#c4b5fd' : '#7c3aed',
          }}
          aria-label="Exit prayer"
        >
          <X size={20} />
        </button>
      </div>

      {showExitConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-6"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
        >
          <div
            className="w-full max-w-xs rounded-3xl p-7 flex flex-col items-center gap-5"
            style={{
              backgroundColor: dark ? '#1e1450' : '#fdf6e3',
              boxShadow: '0 8px 40px rgba(0,0,0,0.35)',
              border: `1.5px solid ${dark ? '#4c3898' : '#e4d4a0'}`,
            }}
          >
            <p
              className="text-xl font-bold text-center"
              style={{ color: dark ? '#f5f0e8' : '#2d1a4a' }}
            >
              Leave the Rosary?
            </p>
            <p
              className="text-base text-center"
              style={{ color: dark ? '#9ca3af' : '#6b7280' }}
            >
              Your progress will not be saved.
            </p>
            <div className="flex gap-3 w-full">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 rounded-2xl font-semibold py-3 transition-all active:scale-95"
                style={{
                  backgroundColor: dark ? '#2d1f5e' : '#f0e8cc',
                  color: dark ? '#c4b5fd' : '#7c3aed',
                }}
              >
                Continue
              </button>
              <button
                onClick={() => { onCancel(); onExit(); }}
                className="flex-1 rounded-2xl font-semibold py-3 text-white transition-all active:scale-95"
                style={{
                  background: 'linear-gradient(135deg, #7F77DD, #a855f7)',
                }}
              >
                Exit
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className="w-full h-1.5 mx-0"
        style={{ backgroundColor: dark ? '#2d1f5e' : '#e8dcc4' }}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${progress * 100}%`,
            background: 'linear-gradient(90deg, #7F77DD, #a855f7)',
          }}
        />
      </div>

      <div className="px-4 py-3">
        <BeadTracker steps={steps} currentIndex={stepIndex} dark={dark} />
      </div>

      <div className="flex-1 flex flex-col px-5 pb-6 gap-5 overflow-y-auto">
        {intention && (
          <div
            className="rounded-xl px-4 py-2.5 text-center"
            style={{
              backgroundColor: dark ? '#2d1f5e50' : '#f5edce',
              border: `1px solid ${dark ? '#4c389840' : '#e4d4a060'}`,
            }}
          >
            <p className="text-sm" style={{ color: dark ? '#9ca3af' : '#6b7280' }}>
              Praying for:{' '}
              <span className="font-semibold italic" style={{ color: dark ? '#c4b5fd' : '#7c3aed' }}>
                {intention}
              </span>
            </p>
          </div>
        )}

        <div
          className="flex-1 rounded-3xl p-6 transition-opacity duration-200 relative"
          style={{
            backgroundColor: cardBg,
            opacity: fade ? 1 : 0,
            border: `1px solid ${dark ? '#ffffff10' : '#00000008'}`,
            minHeight: 260,
          }}
        >
          {readAloud && speechText && (
            <button
              onClick={handleReplay}
              className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-90"
              style={{
                backgroundColor: isPlaying
                  ? dark ? '#3d2a7a' : '#e8d8f8'
                  : dark ? '#2d1f5e' : '#f0e8f8',
                color: dark ? '#c4b5fd' : '#7c3aed',
                border: `1.5px solid ${dark ? '#4c389860' : '#c4b5fd60'}`,
              }}
              aria-label="Replay prayer"
            >
              <Volume2
                size={16}
                className={isPlaying ? 'animate-pulse' : ''}
              />
            </button>
          )}

          {isMystery && mystery ? (
            <MysteryCard
              mystery={mystery}
              group={group}
              mysteryNumber={(currentStep.mysteryIndex ?? 0) + 1}
              dark={dark}
            />
          ) : (
            <div className="h-full flex flex-col">
              <div className="mb-4" style={{ paddingRight: readAloud && speechText ? 40 : 0 }}>
                <h2
                  className="text-2xl font-bold leading-tight"
                  style={{
                    color: dark ? '#f5f0e8' : '#2d1a4a',
                    }}
                >
                  {getPrayerTitle(currentStep, group)}
                </h2>
                {getPrayerSubtitle(currentStep) && (
                  <p
                    className="text-sm mt-0.5 font-medium"
                    style={{ color: dark ? '#9ca3af' : '#6b7280' }}
                  >
                    {getPrayerSubtitle(currentStep)}
                  </p>
                )}
              </div>

              {currentStep.type === 'hail-mary' && currentStep.hmIndex && currentStep.mysteryIndex !== undefined && (
                <div className="flex gap-1.5 mb-4 flex-wrap">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-full transition-all duration-200"
                      style={{
                        width: 14,
                        height: 14,
                        backgroundColor:
                          i < (currentStep.hmIndex ?? 0)
                            ? dark ? '#a78bfa' : '#7c3aed'
                            : i === (currentStep.hmIndex ?? 0) - 1
                            ? dark ? '#fbbf24' : '#d97706'
                            : dark ? '#2d1f5e' : '#e0d4c0',
                      }}
                    />
                  ))}
                </div>
              )}

              {currentStep.text && (
                <p
                  className="text-xl leading-relaxed flex-1"
                  style={{
                    color: dark ? '#e8ddf8' : '#2d1a4a',
                    fontSize: 20,
                    lineHeight: 1.7,
                    whiteSpace: 'pre-line',
                  }}
                >
                  {currentStep.text}
                </p>
              )}
            </div>
          )}
        </div>

        {nextHidden ? (
          <div
            className="w-full rounded-2xl flex items-center justify-center gap-2"
            style={{ minHeight: 60 }}
          >
            <Volume2
              size={18}
              className="animate-pulse"
              style={{ color: dark ? '#a78bfa' : '#7c3aed' }}
            />
            <span
              className="text-base font-medium"
              style={{ color: dark ? '#9ca3af' : '#6b7280' }}
            >
              Reading prayer…
            </span>
          </div>
        ) : (
          <button
            onClick={handleNext}
            className="w-full rounded-2xl font-bold text-xl text-white transition-all active:scale-95 flex items-center justify-center gap-2"
            style={{
              minHeight: 60,
              background: 'linear-gradient(135deg, #7F77DD 0%, #a855f7 100%)',
              boxShadow: '0 4px 20px #7F77DD50',
            }}
          >
            {isLastStep ? 'Complete the Rosary' : (
              <>
                {isMystery ? 'Begin Decade' : 'Next Prayer'}
                <ChevronRight size={22} />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

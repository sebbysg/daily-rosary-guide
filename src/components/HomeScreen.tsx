import { useState } from 'react';
import { Flame, Settings } from 'lucide-react';
import { MysteryGroup } from '../data/mysteries';
import { StreakData } from '../hooks/useRosary';

interface HomeScreenProps {
  group: MysteryGroup;
  intention: string;
  setIntention: (val: string) => void;
  onStart: () => void;
  dark: boolean;
  streak: StreakData;
  onOpenSettings: () => void;
}

export default function HomeScreen({
  group,
  intention,
  setIntention,
  onStart,
  dark,
  streak,
  onOpenSettings,
}: HomeScreenProps) {
  const [touched, setTouched] = useState(false);

  const todayLabel = new Date().toLocaleDateString('en-SG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: dark ? '#1a1040' : '#fdf6e3' }}>
      <div className="flex items-center justify-between px-5 pt-6 pb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #7F77DD, #a855f7)' }}
          >
            <span className="text-white text-lg font-bold">✞</span>
          </div>
          <span
            className="font-bold text-xl tracking-tight"
            style={{ color: dark ? '#e8d5f5' : '#2d1a4a' }}
          >
            Our Rosary
          </span>
        </div>
        <button
          onClick={onOpenSettings}
          className="w-11 h-11 rounded-full flex items-center justify-center transition-colors"
          style={{
            backgroundColor: dark ? '#2d1f5e' : '#f0e8cc',
            color: dark ? '#c4b5fd' : '#7c3aed',
          }}
          aria-label="Open settings"
        >
          <Settings size={20} />
        </button>
      </div>

      <div className="flex-1 flex flex-col px-5 pt-4 pb-8 gap-6">
        <div className="text-center pt-2">
          <p className="text-sm font-medium mb-1" style={{ color: dark ? '#a78bfa' : '#9333ea' }}>
            {todayLabel}
          </p>
          <h1
            className="text-4xl font-bold leading-tight mb-2"
            style={{ color: dark ? '#f5f0e8' : '#2d1a4a' }}
          >
            Daily Rosary
          </h1>
          <div
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold"
            style={{
              backgroundColor: `${group.color}25`,
              color: group.color,
              border: `1.5px solid ${group.color}60`,
            }}
          >
            {group.title}
          </div>
        </div>

        {streak.count > 0 && (
          <div
            className="flex items-center gap-3 rounded-2xl px-5 py-4"
            style={{
              backgroundColor: dark ? '#2d1f5e' : '#fff8e8',
              border: `1.5px solid ${dark ? '#4c3898' : '#f0c040'}`,
            }}
          >
            <div className="flex items-center justify-center w-10 h-10 rounded-full" style={{ backgroundColor: '#f0c04020' }}>
              <Flame size={22} color="#f0c040" />
            </div>
            <div>
              <p className="font-bold text-lg" style={{ color: dark ? '#fcd34d' : '#b45309' }}>
                {streak.count} {streak.count === 1 ? 'Day' : 'Days'} in a Row!
              </p>
              <p className="text-sm" style={{ color: dark ? '#9ca3af' : '#6b7280' }}>
                Keep up the beautiful habit
              </p>
            </div>
          </div>
        )}

        <div>
          <label
            className="block text-base font-semibold mb-2"
            style={{ color: dark ? '#c4b5fd' : '#5b21b6' }}
          >
            Who are we praying for today?
          </label>
          <textarea
            className="w-full rounded-2xl px-4 py-3 text-lg resize-none outline-none transition-all"
            rows={3}
            placeholder="Our family, the sick, the lonely..."
            value={intention}
            onChange={e => setIntention(e.target.value)}
            onBlur={() => setTouched(true)}
            style={{
              backgroundColor: dark ? '#2d1f5e' : '#fff8e8',
              color: dark ? '#f5f0e8' : '#2d1a4a',
              border: `2px solid ${touched && !intention ? '#ef4444' : dark ? '#4c3898' : '#d4b896'}`,
              fontSize: 18,
            }}
          />
          {touched && !intention && (
            <p className="text-sm mt-1" style={{ color: '#ef4444' }}>
              Please enter an intention to begin.
            </p>
          )}
        </div>

        <div
          className="rounded-2xl p-5"
          style={{
            backgroundColor: dark ? '#2d1f5e' : '#f5edce',
            border: `1px solid ${dark ? '#3d2a7a' : '#e4d4a0'}`,
          }}
        >
          <p
            className="font-semibold mb-2 text-base"
            style={{ color: dark ? '#a78bfa' : '#7c3aed' }}
          >
            Today's Mysteries
          </p>
          <div className="space-y-1">
            {group.mysteries.map((m, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ backgroundColor: group.color }}
                >
                  {i + 1}
                </div>
                <p
                  className="text-base"
                  style={{ color: dark ? '#d4c8f0' : '#3d1f6e' }}
                >
                  {m.name}
                </p>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => {
            setTouched(true);
            if (intention.trim()) onStart();
          }}
          className="w-full rounded-2xl font-bold text-xl text-white transition-all active:scale-95"
          style={{
            minHeight: 60,
            background: intention.trim()
              ? 'linear-gradient(135deg, #7F77DD 0%, #a855f7 100%)'
              : dark
              ? '#2d1f5e'
              : '#d1c8e0',
            color: intention.trim() ? 'white' : dark ? '#6b5a90' : '#a09ab8',
            cursor: intention.trim() ? 'pointer' : 'not-allowed',
            boxShadow: intention.trim() ? '0 4px 20px #7F77DD60' : 'none',
          }}
        >
          Begin the Rosary
        </button>
      </div>
    </div>
  );
}

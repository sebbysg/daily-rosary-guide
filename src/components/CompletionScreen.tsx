import { Star, RefreshCw } from 'lucide-react';
import { MysteryGroup } from '../data/mysteries';
import { StreakData } from '../hooks/useRosary';

interface CompletionScreenProps {
  group: MysteryGroup;
  intention: string;
  streak: StreakData;
  dark: boolean;
  onRestart: () => void;
}

export default function CompletionScreen({
  group,
  intention,
  streak,
  dark,
  onRestart,
}: CompletionScreenProps) {
  const todayLabel = new Date().toLocaleDateString('en-SG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: dark ? '#1a1040' : '#fdf6e3' }}
    >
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
      </div>

      <div className="flex-1 flex flex-col items-center px-5 pt-6 pb-10 gap-6">
        <div className="relative flex items-center justify-center">
          <div
            className="w-28 h-28 rounded-full flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #7F77DD, #a855f7)',
              boxShadow: '0 0 40px #7F77DD60',
            }}
          >
            <span className="text-5xl text-white">✞</span>
          </div>
          <div className="absolute -top-2 -right-2">
            <Star size={22} fill="#fbbf24" color="#fbbf24" />
          </div>
          <div className="absolute -bottom-1 -left-3">
            <Star size={16} fill="#fbbf24" color="#fbbf24" />
          </div>
          <div className="absolute top-1 -left-4">
            <Star size={12} fill="#c4b5fd" color="#c4b5fd" />
          </div>
        </div>

        <div className="text-center">
          <h1
            className="text-4xl font-bold mb-2"
            style={{ color: dark ? '#f5f0e8' : '#2d1a4a' }}
          >
            Rosary Complete
          </h1>
          <p
            className="text-lg"
            style={{ color: dark ? '#c4b5fd' : '#7c3aed' }}
          >
            May Our Lady intercede for you
          </p>
        </div>

        <div
          className="w-full rounded-3xl p-6 space-y-4"
          style={{
            backgroundColor: dark ? '#2d1f5e' : '#f5edce',
            border: `1.5px solid ${dark ? '#4c3898' : '#e4d4a0'}`,
          }}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: dark ? '#9ca3af' : '#6b7280' }}>
              Date
            </p>
            <p className="text-base font-medium" style={{ color: dark ? '#e8ddf8' : '#2d1a4a' }}>
              {todayLabel}
            </p>
          </div>

          <div
            className="h-px rounded"
            style={{ backgroundColor: dark ? '#3d2a7a' : '#e4d4a0' }}
          />

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: dark ? '#9ca3af' : '#6b7280' }}>
              Mysteries Prayed
            </p>
            <p className="text-base font-medium" style={{ color: dark ? '#e8ddf8' : '#2d1a4a' }}>
              {group.title}
            </p>
          </div>

          {intention && (
            <>
              <div
                className="h-px rounded"
                style={{ backgroundColor: dark ? '#3d2a7a' : '#e4d4a0' }}
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: dark ? '#9ca3af' : '#6b7280' }}>
                  Today's Intention
                </p>
                <p
                  className="text-base italic font-medium"
                  style={{ color: dark ? '#c4b5fd' : '#7c3aed' }}
                >
                  "{intention}"
                </p>
              </div>
            </>
          )}
        </div>

        {streak.count > 0 && (
          <div
            className="w-full rounded-2xl px-5 py-4 flex items-center gap-4"
            style={{
              background: `linear-gradient(135deg, ${dark ? '#2d1f5e' : '#fff8e8'}, ${dark ? '#1e1450' : '#fff0c8'})`,
              border: `1.5px solid ${dark ? '#fbbf2440' : '#f0c04060'}`,
            }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shrink-0"
              style={{ backgroundColor: '#f0c04020' }}
            >
              🔥
            </div>
            <div>
              <p className="font-bold text-lg" style={{ color: dark ? '#fcd34d' : '#b45309' }}>
                {streak.count} {streak.count === 1 ? 'Day' : 'Days'} Streak!
              </p>
              <p className="text-sm" style={{ color: dark ? '#9ca3af' : '#6b7280' }}>
                {streak.count === 1
                  ? 'First day — every journey begins here.'
                  : streak.count < 7
                  ? 'You\'re building a beautiful habit!'
                  : streak.count < 30
                  ? 'Our Lady smiles upon your faithfulness!'
                  : 'A true devotion — God bless you!'}
              </p>
            </div>
          </div>
        )}

        <div
          className="w-full rounded-3xl p-5 text-center"
          style={{
            background: dark
              ? 'linear-gradient(135deg, #2d1f5e, #1e1450)'
              : 'linear-gradient(135deg, #f5edfa, #e8dff8)',
            border: `1.5px solid ${dark ? '#7F77DD40' : '#a855f730'}`,
          }}
        >
          <p
            className="text-base leading-relaxed italic"
            style={{
              color: dark ? '#c4b5fd' : '#5b21b6',
              fontSize: 17,
              lineHeight: 1.7,
            }}
          >
            "The Rosary is the most beautiful and the most rich in graces of all prayers; it is the prayer that touches most the Heart of the Mother of God."
          </p>
          <p
            className="text-sm mt-3 font-medium"
            style={{ color: dark ? '#9ca3af' : '#6b7280' }}
          >
            — Pope Pius IX
          </p>
        </div>

        <button
          onClick={onRestart}
          className="w-full rounded-2xl font-semibold text-lg transition-all active:scale-95 flex items-center justify-center gap-2"
          style={{
            minHeight: 56,
            backgroundColor: dark ? '#2d1f5e' : '#f0e8f8',
            color: dark ? '#c4b5fd' : '#7c3aed',
            border: `2px solid ${dark ? '#4c3898' : '#d8c8f0'}`,
          }}
        >
          <RefreshCw size={18} />
          Pray Again Tomorrow
        </button>
      </div>
    </div>
  );
}

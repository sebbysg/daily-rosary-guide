import React from 'react';
import { PrayerStep } from '../data/prayers';

interface BeadTrackerProps {
  steps: PrayerStep[];
  currentIndex: number;
  dark: boolean;
}

interface BeadInfo {
  id: string;
  isLarge: boolean;
  state: 'done' | 'active' | 'upcoming';
}

function buildBeads(steps: PrayerStep[], currentIndex: number): BeadInfo[] {
  const beads: BeadInfo[] = [];
  const seen = new Set<number>();

  steps.forEach((step, idx) => {
    if (step.type === 'mystery-announcement' || step.type === 'intention') return;
    if (seen.has(step.beadIndex)) return;
    seen.add(step.beadIndex);

    const state: BeadInfo['state'] =
      idx < currentIndex ? 'done' : idx === currentIndex ? 'active' : 'upcoming';

    beads.push({
      id: step.id,
      isLarge: !!step.isLargeBead,
      state,
    });
  });

  return beads;
}

export default function BeadTracker({ steps, currentIndex, dark }: BeadTrackerProps) {
  const beads = buildBeads(steps, currentIndex);

  const colors = {
    done: dark ? '#a78bfa' : '#7c3aed',
    active: dark ? '#fbbf24' : '#d97706',
    upcoming: dark ? '#334155' : '#d1d5db',
    largeDone: dark ? '#c4b5fd' : '#6d28d9',
    largeActive: dark ? '#fcd34d' : '#b45309',
    largeUpcoming: dark ? '#1e293b' : '#e5e7eb',
  };

  return (
    <div className="w-full overflow-x-auto py-2">
      <div className="flex items-center gap-1.5 min-w-max px-2 mx-auto w-fit">
        {beads.map((bead, i) => {
          const size = bead.isLarge ? 20 : 14;
          const bg =
            bead.isLarge
              ? bead.state === 'done'
                ? colors.largeDone
                : bead.state === 'active'
                ? colors.largeActive
                : colors.largeUpcoming
              : bead.state === 'done'
              ? colors.done
              : bead.state === 'active'
              ? colors.active
              : colors.upcoming;

          return (
            <React.Fragment key={bead.id}>
              {i > 0 && (
                <div
                  className="shrink-0"
                  style={{
                    width: 4,
                    height: 2,
                    borderRadius: 1,
                    backgroundColor: dark ? '#334155' : '#d1d5db',
                  }}
                />
              )}
              <div
                className="shrink-0 rounded-full transition-all duration-300"
                style={{
                  width: size,
                  height: size,
                  backgroundColor: bg,
                  boxShadow: bead.state === 'active' ? `0 0 8px ${bg}` : 'none',
                }}
              />
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

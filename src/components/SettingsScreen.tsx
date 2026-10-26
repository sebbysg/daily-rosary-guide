import { ChevronLeft } from 'lucide-react';
import { Settings } from '../hooks/useSettings';

interface SettingsScreenProps {
  settings: Settings;
  onUpdate: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  speechSupported: boolean;
  voices: SpeechSynthesisVoice[];
  dark: boolean;
  toggleDark: () => void;
  onBack: () => void;
}

interface ToggleProps {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
  dark: boolean;
}

function Toggle({ id, label, description, checked, onChange, disabled = false, dark }: ToggleProps) {
  return (
    <button
      id={id}
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex items-start gap-4 py-4 w-full text-left focus:outline-none"
      style={{ opacity: disabled ? 0.45 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
    >
      <div className="flex-1 min-w-0">
        <span
          className="block font-semibold text-base select-none"
          style={{ color: dark ? '#e8ddf8' : '#2d1a4a' }}
        >
          {label}
        </span>
        {description && (
          <span className="block text-sm mt-0.5" style={{ color: dark ? '#9ca3af' : '#6b7280' }}>
            {description}
          </span>
        )}
      </div>
      <div
        className="relative shrink-0 mt-0.5 rounded-full transition-all duration-200"
        style={{
          width: 52,
          height: 30,
          backgroundColor: checked ? '#7F77DD' : dark ? '#3d2a7a' : '#d1c8e0',
          border: `2px solid ${checked ? '#7F77DD' : dark ? '#4c3898' : '#c4b8d8'}`,
        }}
      >
        <span
          className="absolute rounded-full bg-white shadow-sm"
          style={{
            width: 22,
            height: 22,
            top: 2,
            left: checked ? 26 : 2,
            transition: 'left 0.2s ease',
          }}
        />
      </div>
    </button>
  );
}

const SPEED_STEPS = [0.5, 0.65, 0.75, 0.85, 1.0, 1.15, 1.3, 1.5, 1.75, 2.0];
const SPEED_LABELS: Record<number, string> = {
  0.5: 'Very Slow',
  0.65: 'Slow',
  0.75: 'Slower',
  0.85: 'Normal',
  1.0: 'Slightly Fast',
  1.15: 'Fast',
  1.3: 'Faster',
  1.5: 'Very Fast',
  1.75: 'Extra Fast',
  2.0: 'Maximum',
};

function closestSpeedIndex(rate: number): number {
  let closest = 0;
  let minDiff = Infinity;
  SPEED_STEPS.forEach((s, i) => {
    const diff = Math.abs(s - rate);
    if (diff < minDiff) { minDiff = diff; closest = i; }
  });
  return closest;
}

export default function SettingsScreen({
  settings,
  onUpdate,
  speechSupported,
  voices,
  dark,
  toggleDark,
  onBack,
}: SettingsScreenProps) {
  const enVoices = voices.filter(v => v.lang.startsWith('en'));
  const speedIdx = closestSpeedIndex(settings.speechRate);
  const currentVoice = enVoices.find(v => v.voiceURI === settings.voiceURI);
  const currentVoiceName = currentVoice ? currentVoice.name : (enVoices[0]?.name ?? 'Default');

  const sectionBg = dark ? '#2d1f5e' : '#f5edce';
  const sectionBorder = `1.5px solid ${dark ? '#3d2a7a' : '#e4d4a0'}`;
  const labelColor = dark ? '#e8ddf8' : '#2d1a4a';
  const subColor = dark ? '#9ca3af' : '#6b7280';
  const dividerColor = dark ? '#3d2a7a' : '#e4d4a0';

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: dark ? '#1a1040' : '#fdf6e3' }}
    >
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 font-semibold transition-all active:scale-95"
          style={{ color: dark ? '#c4b5fd' : '#7c3aed' }}
          aria-label="Back to home"
        >
          <ChevronLeft size={22} />
          <span className="text-base">Home</span>
        </button>
        <h1
          className="text-xl font-bold"
          style={{ color: dark ? '#f5f0e8' : '#2d1a4a' }}
        >
          Settings
        </h1>
        <div className="w-16" />
      </div>

      <div
        className="h-px mx-5"
        style={{ backgroundColor: dark ? '#2d1f5e' : '#e8dcc4' }}
      />

      <div className="flex-1 px-5 pt-2 pb-8 overflow-y-auto">
        <div className="pt-4 pb-2">
          <p
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: dark ? '#7c6ab0' : '#9ca3af' }}
          >
            Audio
          </p>
        </div>

        <div
          className="rounded-2xl px-5"
          style={{ backgroundColor: sectionBg, border: sectionBorder }}
        >
          {!speechSupported ? (
            <div className="py-5">
              <p className="text-sm text-center" style={{ color: subColor }}>
                Audio not supported on this device
              </p>
            </div>
          ) : (
            <>
              <Toggle
                id="read-aloud"
                label="Read prayers aloud"
                description="Each prayer is automatically read aloud as it appears."
                checked={settings.readAloud}
                onChange={val => onUpdate('readAloud', val)}
                dark={dark}
              />

              {settings.readAloud && (
                <>
                  <div className="h-px" style={{ backgroundColor: dividerColor }} />
                  <Toggle
                    id="wait-for-finish"
                    label="Wait for prayer to finish"
                    description='Hides the "Next" button until the prayer has been read completely.'
                    checked={settings.waitForFinish}
                    onChange={val => onUpdate('waitForFinish', val)}
                    dark={dark}
                  />
                </>
              )}

              <div className="h-px" style={{ backgroundColor: dividerColor }} />

              <div className="py-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="block font-semibold text-base" style={{ color: labelColor }}>
                      Speaking speed
                    </span>
                    <span className="block text-sm mt-0.5" style={{ color: subColor }}>
                      {SPEED_LABELS[SPEED_STEPS[speedIdx]]}
                    </span>
                  </div>
                  <span
                    className="text-sm font-bold px-2 py-0.5 rounded-lg"
                    style={{
                      backgroundColor: dark ? '#1a1040' : '#e8dcc4',
                      color: dark ? '#c4b5fd' : '#7c3aed',
                    }}
                  >
                    {SPEED_STEPS[speedIdx]}x
                  </span>
                </div>
                <div className="relative pt-1">
                  <input
                    type="range"
                    min={0}
                    max={SPEED_STEPS.length - 1}
                    step={1}
                    value={speedIdx}
                    onChange={e => onUpdate('speechRate', SPEED_STEPS[Number(e.target.value)])}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, #7F77DD ${(speedIdx / (SPEED_STEPS.length - 1)) * 100}%, ${dark ? '#1a1040' : '#e8dcc4'} ${(speedIdx / (SPEED_STEPS.length - 1)) * 100}%)`,
                      accentColor: '#7F77DD',
                    }}
                  />
                  <div className="flex justify-between mt-1.5">
                    <span className="text-xs" style={{ color: subColor }}>Slow</span>
                    <span className="text-xs" style={{ color: subColor }}>Fast</span>
                  </div>
                </div>
              </div>

              {enVoices.length > 1 && (
                <>
                  <div className="h-px" style={{ backgroundColor: dividerColor }} />
                  <div className="py-4">
                    <span className="block font-semibold text-base mb-1" style={{ color: labelColor }}>
                      Voice
                    </span>
                    <span className="block text-sm mb-3" style={{ color: subColor }}>
                      Choose the voice used to read prayers.
                    </span>
                    <div className="relative">
                      <select
                        value={settings.voiceURI}
                        onChange={e => onUpdate('voiceURI', e.target.value)}
                        className="w-full rounded-xl px-4 py-3 text-base font-medium appearance-none focus:outline-none cursor-pointer pr-10"
                        style={{
                          backgroundColor: dark ? '#1a1040' : '#fdf6e3',
                          color: labelColor,
                          border: `1.5px solid ${dark ? '#4c3898' : '#d4c4a0'}`,
                        }}
                      >
                        {enVoices.map(v => (
                          <option key={v.voiceURI} value={v.voiceURI}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                      <div
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                        style={{ color: dark ? '#c4b5fd' : '#7c3aed' }}
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    </div>
                    <p className="text-xs mt-2" style={{ color: subColor }}>
                      Currently: {currentVoiceName}
                    </p>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        <div className="pt-8 pb-2">
          <p
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: dark ? '#7c6ab0' : '#9ca3af' }}
          >
            Appearance
          </p>
        </div>

        <div
          className="rounded-2xl px-5"
          style={{ backgroundColor: sectionBg, border: sectionBorder }}
        >
          <button
            onClick={toggleDark}
            className="flex items-center gap-4 py-4 w-full text-left focus:outline-none"
            style={{ cursor: 'pointer' }}
          >
            <div className="flex-1">
              <span className="block font-semibold text-base" style={{ color: labelColor }}>
                Dark mode
              </span>
              <span className="block text-sm mt-0.5" style={{ color: subColor }}>
                Easier on the eyes for evening prayer.
              </span>
            </div>
            <div
              className="relative shrink-0 mt-0.5 rounded-full transition-all duration-200"
              style={{
                width: 52,
                height: 30,
                backgroundColor: dark ? '#7F77DD' : '#d1c8e0',
                border: `2px solid ${dark ? '#7F77DD' : '#c4b8d8'}`,
              }}
            >
              <span
                className="absolute rounded-full bg-white shadow-sm"
                style={{
                  width: 22,
                  height: 22,
                  top: 2,
                  left: dark ? 26 : 2,
                  transition: 'left 0.2s ease',
                }}
              />
            </div>
          </button>
        </div>

        <div
          className="mt-10 rounded-2xl p-5 text-center"
          style={{
            backgroundColor: dark ? '#1e1450' : '#f0ebfa',
            border: `1px solid ${dark ? '#3d2a7a' : '#ddd0f0'}`,
          }}
        >
          <p
            className="text-sm italic leading-relaxed"
            style={{ color: dark ? '#9ca3af' : '#6b7280' }}
          >
            "Where the Rosary is recited, there Our Lady is present."
          </p>
          <p className="text-xs mt-2" style={{ color: dark ? '#6b5a90' : '#a09ab8' }}>
            — St. Louis de Montfort
          </p>
        </div>
      </div>
    </div>
  );
}

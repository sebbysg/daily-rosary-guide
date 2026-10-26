import { useState } from 'react';
import { useTheme } from './hooks/useTheme';
import { useRosary } from './hooks/useRosary';
import { useSettings } from './hooks/useSettings';
import { useSpeech } from './hooks/useSpeech';
import HomeScreen from './components/HomeScreen';
import PrayerScreen from './components/PrayerScreen';
import CompletionScreen from './components/CompletionScreen';
import SettingsScreen from './components/SettingsScreen';

export default function App() {
  const { dark, toggle: toggleDark } = useTheme();
  const { settings, update: updateSetting } = useSettings();
  const { isSupported: speechSupported, isPlaying, speak, cancel, voices } = useSpeech(
    settings.voiceURI,
    settings.speechRate,
  );
  const [showSettings, setShowSettings] = useState(false);

  const {
    screen,
    intention,
    setIntention,
    stepIndex,
    steps,
    currentStep,
    group,
    startPraying,
    advance,
    goBack,
    restart,
    progress,
    streak,
    fade,
  } = useRosary();

  function handleOpenSettings() {
    cancel();
    setShowSettings(true);
  }

  function handleCloseSettings() {
    setShowSettings(false);
  }

  function handleRestart() {
    cancel();
    restart();
  }

  if (showSettings) {
    return (
      <div
        className="max-w-md mx-auto min-h-screen"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif', fontSize: 18 }}
      >
        <SettingsScreen
          settings={settings}
          onUpdate={updateSetting}
          speechSupported={speechSupported}
          voices={voices}
          dark={dark}
          toggleDark={toggleDark}
          onBack={handleCloseSettings}
        />
      </div>
    );
  }

  return (
    <div
      className="max-w-md mx-auto min-h-screen"
      style={{ fontFamily: 'system-ui, -apple-system, sans-serif', fontSize: 18 }}
    >
      {screen === 'home' && (
        <HomeScreen
          group={group}
          intention={intention}
          setIntention={setIntention}
          onStart={startPraying}
          dark={dark}
          streak={streak}
          onOpenSettings={handleOpenSettings}
        />
      )}
      {screen === 'praying' && currentStep && (
        <PrayerScreen
          steps={steps}
          stepIndex={stepIndex}
          currentStep={currentStep}
          group={group}
          intention={intention}
          fade={fade}
          progress={progress}
          dark={dark}
          onNext={advance}
          onBack={goBack}
          onExit={handleRestart}
          readAloud={settings.readAloud && speechSupported}
          waitForFinish={settings.waitForFinish}
          isPlaying={isPlaying}
          onSpeak={speak}
          onCancel={cancel}
        />
      )}
      {screen === 'complete' && (
        <CompletionScreen
          group={group}
          intention={intention}
          streak={streak}
          dark={dark}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}

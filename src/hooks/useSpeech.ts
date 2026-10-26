import { useState, useCallback, useRef, useEffect } from 'react';

export function useSpeech(voiceURI: string, speechRate: number) {
  const isSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [isPlaying, setIsPlaying] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const onEndRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!isSupported) return;

    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, [isSupported]);

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  const cancel = useCallback(() => {
    if (!isSupported) return;
    onEndRef.current = null;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, onEnd?: () => void) => {
      if (!isSupported) return;

      window.speechSynthesis.cancel();
      setIsPlaying(false);
      onEndRef.current = onEnd ?? null;

      let voice: SpeechSynthesisVoice | undefined;

      if (voiceURI) {
        voice = voices.find(v => v.voiceURI === voiceURI);
      }

      if (!voice) {
        const preferNatural = (v: SpeechSynthesisVoice) =>
          /natural|premium|enhanced/i.test(v.name);
        const preferLocal = (v: SpeechSynthesisVoice) => v.localService;
        const enVoices = voices.filter(v => v.lang.startsWith('en'));
        voice =
          enVoices.find(v => preferNatural(v) && preferLocal(v)) ||
          enVoices.find(v => preferNatural(v)) ||
          enVoices.find(v => preferLocal(v)) ||
          enVoices[0] ||
          voices[0];
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechRate;
      utterance.pitch = 1.0;
      if (voice) utterance.voice = voice;

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => {
        setIsPlaying(false);
        onEndRef.current?.();
        onEndRef.current = null;
      };
      utterance.onerror = (e) => {
        if (e.error === 'interrupted' || e.error === 'canceled') return;
        setIsPlaying(false);
        onEndRef.current = null;
      };

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, voices, voiceURI, speechRate]
  );

  return { isSupported, isPlaying, speak, cancel, voices };
}

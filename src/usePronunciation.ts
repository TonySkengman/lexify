import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from './content';

export function selectPronunciationVoice(voices: SpeechSynthesisVoice[], language: Language) {
  if (language === 'en') {
    return voices.find(voice => voice.name.toLowerCase() === 'google uk english male'
      && voice.lang.toLowerCase().replaceAll('_', '-') === 'en-gb');
  }
  const swedish = voices.filter(voice => /^sv(?:[-_]|$)/i.test(voice.lang));
  return swedish.find(voice => voice.default) ?? swedish[0];
}

export function usePronunciation() {
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const supported = typeof window !== 'undefined' && Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);

  const stopSpeaking = useCallback(() => {
    if (!active.current) return;
    active.current.onstart = null;
    active.current.onend = null;
    active.current.onerror = null;
    active.current = null;
    window.speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    if (supported) window.speechSynthesis.getVoices();
    return stopSpeaking;
  }, [stopSpeaking, supported]);

  function stop() {
    stopSpeaking();
    setSpeaking(false);
    setUnavailable(false);
  }

  function pronounce(word: string, language: Language) {
    if (!supported) return;
    stop();

    try {
      const speech = window.speechSynthesis;
      const voices = speech.getVoices();
      const voice = selectPronunciationVoice(voices, language);
      if (!voice && (language === 'en' || voices.length > 0)) {
        setUnavailable(true);
        return;
      }

      const utterance = new window.SpeechSynthesisUtterance(word);
      utterance.lang = voice?.lang.replaceAll('_', '-') ?? 'sv-SE';
      if (voice) utterance.voice = voice;
      utterance.onstart = () => {
        if (active.current === utterance) setSpeaking(true);
      };
      function finish(failed: boolean) {
        if (active.current !== utterance) return;
        active.current = null;
        setSpeaking(false);
        setUnavailable(failed);
      }
      utterance.onend = () => finish(false);
      utterance.onerror = () => finish(true);
      active.current = utterance;
      speech.speak(utterance);
    } catch {
      stop();
      setUnavailable(true);
    }
  }

  return { pronounce, stop, supported, speaking, unavailable };
}

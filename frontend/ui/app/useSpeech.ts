import { useCallback, useEffect, useRef, useState } from 'react';

// Malo počasnejši govor je za učence lažje razumljiv
const SPEECH_RATE = 0.9;
const DEFAULT_LANGUAGE = 'en-GB';
// Če se govor do takrat ne začne, ga brskalnik verjetno ne zna predvajati
const START_TIMEOUT_MS = 5_000;

export type SpeechStatus = 'idle' | 'loading' | 'speaking' | 'unavailable';

const getSynthesis = (): SpeechSynthesis | null =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
    ? window.speechSynthesis
    : null;

// Nekateri brskalniki jezik zapišejo s podčrtajem (en_GB)
const languageOf = (voice: SpeechSynthesisVoice) => voice.lang.replace('_', '-').toLowerCase();

const findEnglishVoice = (voices: SpeechSynthesisVoice[]) =>
  voices.find((voice) => languageOf(voice) === 'en-gb') ??
  voices.find((voice) => languageOf(voice) === 'en-us') ??
  voices.find((voice) => /^en(-|$)/.test(languageOf(voice)));

// Predvajanje angleškega besedila z Web Speech API, naenkrat se predvaja samo en posnetek
export function useSpeech(text: string) {
  const [status, setStatus] = useState<SpeechStatus>(() => (getSynthesis() ? 'idle' : 'unavailable'));
  const [hasPlayed, setHasPlayed] = useState(false);
  // Dogodke prejšnjih, že prekinjenih predvajanj prezremo
  const currentUtterance = useRef<SpeechSynthesisUtterance | null>(null);
  const startTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const cancel = useCallback(() => {
    clearTimeout(startTimeout.current);
    if (!currentUtterance.current) return;
    currentUtterance.current = null;
    getSynthesis()?.cancel();
  }, []);

  const stop = useCallback(() => {
    cancel();
    setStatus((current) => (current === 'unavailable' ? current : 'idle'));
  }, [cancel]);

  const play = useCallback(() => {
    cancel();
    const synthesis = getSynthesis();
    const voices = synthesis?.getVoices() ?? [];
    const voice = findEnglishVoice(voices);
    // Prazen seznam pomeni, da se glasovi še nalagajo, takrat glas izbere brskalnik po jeziku
    if (!synthesis || (voices.length > 0 && !voice)) {
      setStatus('unavailable');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang ?? DEFAULT_LANGUAGE;
    utterance.voice = voice ?? null;
    utterance.rate = SPEECH_RATE;

    const isCurrent = () => currentUtterance.current === utterance;
    const finish = (nextStatus: SpeechStatus) => {
      if (!isCurrent()) return;
      clearTimeout(startTimeout.current);
      currentUtterance.current = null;
      setStatus(nextStatus);
    };
    utterance.onstart = () => {
      if (!isCurrent()) return;
      clearTimeout(startTimeout.current);
      setHasPlayed(true);
      setStatus('speaking');
    };
    utterance.onend = () => finish('idle');
    utterance.onerror = ({ error }) =>
      finish(error === 'canceled' || error === 'interrupted' ? 'idle' : 'unavailable');

    currentUtterance.current = utterance;
    setStatus('loading');
    startTimeout.current = setTimeout(() => {
      if (!isCurrent()) return;
      cancel();
      setStatus('unavailable');
    }, START_TIMEOUT_MS);
    synthesis.speak(utterance);
  }, [cancel, text]);

  useEffect(() => {
    // Prvi klic sproži nalaganje glasov, da so ob kliku že na voljo
    getSynthesis()?.getVoices();
    // Govor se v nekaterih brskalnikih nadaljuje tudi po zapustitvi strani
    window.addEventListener('pagehide', stop);
    return () => {
      window.removeEventListener('pagehide', stop);
      cancel();
    };
  }, [cancel, stop]);

  return { status, hasPlayed, play, stop };
}

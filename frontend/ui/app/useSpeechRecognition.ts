import { useCallback, useEffect, useRef, useState } from 'react';

const RECOGNITION_LANGUAGE = 'en-GB';
const MAX_ALTERNATIVES = 5;
// Če brskalnik po ustavitvi ne javi konca, prepoznavanje prekinemo sami
const STOP_TIMEOUT_MS = 5_000;

// TypeScript teh vmesnikov nima v knjižnici dom, zato opišemo samo dele, ki jih uporabljamo
interface RecognitionResultEvent extends Event {
  readonly results: SpeechRecognitionResultList;
}

interface RecognitionErrorEvent extends Event {
  readonly error: string;
}

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type RecognitionConstructor = new () => Recognition;

declare global {
  interface Window {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  }
}

// starting: čakamo na dovoljenje in mikrofon; processing: posnetek je končan, čakamo na besedilo
export type RecognitionStatus = 'idle' | 'starting' | 'listening' | 'processing';
export type RecognitionError = 'noSpeech' | 'notAllowed' | 'noMicrophone' | 'network' | 'unavailable' | 'failed';

const getRecognition = (): RecognitionConstructor | undefined =>
  typeof window === 'undefined' ? undefined : (window.SpeechRecognition ?? window.webkitSpeechRecognition);

export const isSpeechRecognitionSupported = () => getRecognition() !== undefined;

const errorFor = (code: string): RecognitionError => {
  switch (code) {
    case 'no-speech':
      return 'noSpeech';
    case 'not-allowed':
      return 'notAllowed';
    case 'audio-capture':
      return 'noMicrophone';
    case 'network':
      return 'network';
    case 'service-not-allowed':
    case 'language-not-supported':
      return 'unavailable';
    default:
      return 'failed';
  }
};

// Prepoznavanje angleškega govora z Web Speech API, naenkrat teče samo eno.
// onResult dobi možne zapise izgovorjenega besedila, najverjetnejši je prvi.
export function useSpeechRecognition(onResult: (transcripts: string[]) => void) {
  const [status, setStatus] = useState<RecognitionStatus>('idle');
  const [error, setError] = useState<RecognitionError | null>(null);
  // Dogodke prejšnjih, že prekinjenih prepoznavanj prezremo
  const current = useRef<Recognition | null>(null);
  const stopTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const abort = useCallback(() => {
    clearTimeout(stopTimeout.current);
    const recognition = current.current;
    current.current = null;
    recognition?.abort();
  }, []);

  const cancel = useCallback(() => {
    abort();
    setStatus('idle');
  }, [abort]);

  const start = () => {
    if (current.current) return;
    const RecognitionApi = getRecognition();
    if (!RecognitionApi) {
      setError('unavailable');
      return;
    }

    const recognition = new RecognitionApi();
    recognition.lang = RECOGNITION_LANGUAGE;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = MAX_ALTERNATIVES;

    const finish = (nextError: RecognitionError | null) => {
      if (current.current !== recognition) return;
      abort();
      setStatus('idle');
      setError(nextError);
    };
    recognition.onstart = () => {
      if (current.current === recognition) setStatus('listening');
    };
    recognition.onresult = ({ results }) => {
      if (current.current !== recognition) return;
      const transcripts = Array.from(results[0] ?? [], ({ transcript }) => transcript.trim()).filter(Boolean);
      finish(transcripts.length > 0 ? null : 'noSpeech');
      if (transcripts.length > 0) onResult(transcripts);
    };
    recognition.onerror = (event) => finish(errorFor(event.error));
    // Konec brez rezultata in brez napake pomeni, da govor ni bil prepoznan
    recognition.onend = () => finish('noSpeech');

    current.current = recognition;
    setError(null);
    setStatus('starting');
    try {
      recognition.start();
    } catch {
      finish('failed');
    }
  };

  // Konča snemanje in počaka na besedilo; dokler se mikrofon še pripravlja, samo prekliče
  const stop = () => {
    const recognition = current.current;
    if (!recognition) return;
    if (status !== 'listening') {
      cancel();
      return;
    }
    setStatus('processing');
    stopTimeout.current = setTimeout(() => {
      if (current.current !== recognition) return;
      cancel();
      setError('failed');
    }, STOP_TIMEOUT_MS);
    recognition.stop();
  };

  useEffect(() => {
    window.addEventListener('pagehide', cancel);
    return () => {
      window.removeEventListener('pagehide', cancel);
      abort();
    };
  }, [abort, cancel]);

  return { status, error, start, stop, cancel };
}

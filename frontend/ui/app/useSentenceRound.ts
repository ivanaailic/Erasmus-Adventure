import { useCallback, useState } from 'react';
import type { BuildSentenceFeedback } from '@/api/types';
import { matchingSentence } from './sentenceWords';

// idle: ponovni poskus še ni začet; building in wrong: vaja v teku; correct in revealed: rešitev je prikazana
export type SentenceRetryStatus = 'idle' | 'building' | 'wrong' | 'correct' | 'revealed';

// Stanje trenutne povedi v igri Sestavi poved. Točke določi samo prvi poskus na strežniku,
// ponovni poskusi se preverijo lokalno s pravilnimi povedmi iz odgovora strežnika.
export function useSentenceRound() {
  const [order, setOrder] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<BuildSentenceFeedback | null>(null);
  const [retryOrder, setRetryOrder] = useState<number[]>([]);
  const [retryStatus, setRetryStatus] = useState<SentenceRetryStatus>('idle');
  const [retryMatch, setRetryMatch] = useState<string | null>(null);

  const reset = useCallback(() => {
    setOrder([]);
    setFeedback(null);
    setRetryOrder([]);
    setRetryStatus('idle');
    setRetryMatch(null);
  }, []);

  const startRetry = () => {
    setRetryOrder([]);
    setRetryMatch(null);
    setRetryStatus('building');
  };

  const changeRetryOrder = (nextOrder: number[]) => {
    setRetryOrder(nextOrder);
    setRetryStatus('building');
  };

  const checkRetry = (words: string[]) => {
    if (!feedback || retryOrder.length !== words.length) return;
    const match = matchingSentence(
      feedback.acceptedSentences,
      retryOrder.map((index) => words[index]),
    );
    setRetryMatch(match ?? null);
    setRetryStatus(match ? 'correct' : 'wrong');
  };

  const reveal = () => setRetryStatus('revealed');

  return {
    order,
    setOrder,
    feedback,
    setFeedback,
    retryOrder,
    retryStatus,
    retryMatch,
    reset,
    startRetry,
    changeRetryOrder,
    checkRetry,
    reveal,
  };
}

export type SentenceRound = ReturnType<typeof useSentenceRound>;

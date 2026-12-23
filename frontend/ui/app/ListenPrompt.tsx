import { useEffect } from 'react';
import { gameText } from './gameText';
import { useSpeech } from './useSpeech';
import styles from './ListenPrompt.module.css';

type ListenPromptProps = {
  description: string;
  isChecking: boolean;
  // Ocena odgovora z razdaljo, prisotna šele po oddanem odgovoru
  result?: string;
};

// QuestionPanel vsebino prikaže znotraj odstavka, zato so tu samo vrstični elementi
const ListenPrompt = ({ description, isChecking, result }: ListenPromptProps) => {
  const { status, hasPlayed, play, stop } = useSpeech(description);
  const isUnavailable = status === 'unavailable';
  const isAnswered = result !== undefined;

  // Ob oddaji odgovora ustavimo predvajanje
  useEffect(() => {
    if (isChecking) return;
    return stop;
  }, [isChecking, stop]);

  return (
    <span className={styles.prompt}>
      {isAnswered && (
        <strong className={styles.result} role="status">
          {result}
        </strong>
      )}
      <button
        type="button"
        className={`${styles.listenButton} ${status === 'speaking' ? styles.speaking : ''}`}
        disabled={isChecking}
        onClick={play}
      >
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" />
          <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" />
        </svg>
        {hasPlayed ? gameText.listenAndFind.replayLabel : gameText.listenAndFind.playLabel}
      </button>
      <span className={styles.status} role="status">
        {isUnavailable
          ? gameText.listenAndFind.unavailable
          : status === 'loading'
            ? gameText.listenAndFind.loading
            : status === 'speaking'
              ? gameText.listenAndFind.speaking
              : ''}
      </span>
      {/* Besedilo pred oddajo pokažemo samo, če ga ni mogoče poslušati */}
      {(isAnswered || isUnavailable) && (
        <span className={styles.transcript} lang="en">
          {description}
        </span>
      )}
    </span>
  );
};

export default ListenPrompt;

import type { ReactNode } from 'react';
import { gameText } from './gameText';
import type { SentenceRound } from './useSentenceRound';
import styles from './SentencePrompt.module.css';

const text = gameText.buildSentence;

type WordBuilderProps = {
  words: string[];
  // Indeksi izbranih besed; ponovljene besede imajo različne indekse
  order: number[];
  onChange: (order: number[]) => void;
  disabled: boolean;
  actions?: ReactNode;
};

const WordBuilder = ({ words, order, onChange, disabled, actions }: WordBuilderProps) => (
  <>
    <span className={styles.answer} role="group" aria-label={text.answerLabel} lang="en">
      {order.length === 0 ? (
        <span className={styles.placeholder} lang="sl">
          {text.emptyAnswer}
        </span>
      ) : (
        order.map((wordIndex, position) => (
          <button
            key={wordIndex}
            type="button"
            className={`${styles.word} ${styles.placedWord}`}
            disabled={disabled}
            aria-label={text.removeWord(words[wordIndex])}
            onClick={() => onChange(order.filter((_, other) => other !== position))}
          >
            {words[wordIndex]}
          </button>
        ))
      )}
    </span>
    <span className={styles.pool} role="group" aria-label={text.wordsLabel} lang="en">
      {words.map((word, wordIndex) => {
        const isUsed = order.includes(wordIndex);
        return (
          <button
            key={wordIndex}
            type="button"
            className={`${styles.word} ${isUsed ? styles.usedWord : ''}`}
            disabled={disabled || isUsed}
            aria-label={text.addWord(word)}
            onClick={() => onChange([...order, wordIndex])}
          >
            {word}
          </button>
        );
      })}
    </span>
    <span className={styles.actions}>
      <button
        type="button"
        className={styles.action}
        disabled={disabled || order.length === 0}
        onClick={() => onChange([])}
      >
        {text.clearLabel}
      </button>
      {actions}
    </span>
  </>
);

const Solution = ({ first, sentences }: { first: string; sentences: string[] }) => {
  const others = sentences.filter((sentence) => sentence !== first);
  return (
    <span className={styles.solution}>
      <span className={styles.solutionLabel}>{text.solutionLabel}</span>
      <span className={styles.sentence} lang="en">
        {first}
      </span>
      {others.length > 0 && (
        <>
          <span className={styles.solutionLabel}>{text.alternativesLabel}</span>
          {others.map((sentence) => (
            <span key={sentence} className={styles.alternative} lang="en">
              {sentence}
            </span>
          ))}
        </>
      )}
    </span>
  );
};

type SentencePromptProps = {
  words: string[];
  round: SentenceRound;
  isChecking: boolean;
};

// QuestionPanel vsebino prikaže znotraj odstavka, zato so tu samo vrstični elementi
const SentencePrompt = ({ words, round, isChecking }: SentencePromptProps) => {
  const { feedback, retryStatus } = round;

  if (!feedback) {
    return (
      <span className={styles.prompt}>
        <WordBuilder words={words} order={round.order} onChange={round.setOrder} disabled={isChecking} />
        <span className={styles.note}>{text.scoringRule}</span>
      </span>
    );
  }

  if (feedback.isCorrect) {
    return (
      <span className={styles.prompt}>
        <strong className={`${styles.result} ${styles.resultCorrect}`} role="status">
          {text.correct(feedback.points)}
        </strong>
        <Solution first={feedback.correctSentence} sentences={feedback.acceptedSentences} />
      </span>
    );
  }

  const isPracticing = retryStatus === 'building' || retryStatus === 'wrong';
  const isSolved = retryStatus === 'correct' || retryStatus === 'revealed';

  return (
    <span className={styles.prompt}>
      <strong className={`${styles.result} ${styles.resultIncorrect}`} role="status">
        {text.incorrect(feedback.points)}
      </strong>
      {retryStatus === 'idle' && (
        <span className={styles.submitted}>
          {text.submittedLabel}{' '}
          <span lang="en">{feedback.submittedWords.join(' ')}</span>
        </span>
      )}
      <span className={styles.note}>{text.retryNote}</span>
      {isPracticing && (
        <WordBuilder
          words={words}
          order={round.retryOrder}
          onChange={round.changeRetryOrder}
          disabled={false}
          actions={
            <>
              <button
                type="button"
                className={`${styles.action} ${styles.primaryAction}`}
                disabled={round.retryOrder.length !== words.length}
                onClick={() => round.checkRetry(words)}
              >
                {text.submitLabel}
              </button>
              <button type="button" className={styles.action} onClick={round.reveal}>
                {text.revealLabel}
              </button>
            </>
          }
        />
      )}
      {retryStatus === 'wrong' && (
        <span className={styles.retryWrong} role="status">
          {text.retryWrong}
        </span>
      )}
      {retryStatus === 'correct' && (
        <strong className={`${styles.result} ${styles.resultCorrect}`} role="status">
          {text.retryCorrect}
        </strong>
      )}
      {isSolved && (
        <Solution first={round.retryMatch ?? feedback.correctSentence} sentences={feedback.acceptedSentences} />
      )}
      {retryStatus === 'idle' && (
        <span className={styles.actions}>
          <button type="button" className={`${styles.action} ${styles.primaryAction}`} onClick={round.startRetry}>
            {text.retryLabel}
          </button>
          <button type="button" className={styles.action} onClick={round.reveal}>
            {text.revealLabel}
          </button>
        </span>
      )}
    </span>
  );
};

export default SentencePrompt;

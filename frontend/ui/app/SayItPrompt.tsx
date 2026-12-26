import { useState } from 'react';
import { QuestionPanel, type QuestionFeedback } from '@meridiani/components';
import type { SayItQuestion } from '@/api/types';
import { gameText } from './gameText';
import { evaluateAttempt, type SayItAttempt } from './sayItAnswer';
import { useSpeech } from './useSpeech';
import { isSpeechRecognitionSupported, useSpeechRecognition } from './useSpeechRecognition';
import styles from './SayItPrompt.module.css';

const text = gameText.sayIt;

type SayItPromptProps = {
  question: SayItQuestion;
  questionLabel: string;
  isLastQuestion: boolean;
  // Ocena in prepoznano besedilo prvega oddanega odgovora, prisotna šele po oddaji
  feedback?: QuestionFeedback;
  submittedAnswer?: string;
  onSubmit: (attempt: SayItAttempt) => void;
  onSkip: () => void;
  onNext: () => void;
  // Vaja poslušanja v brskalnikih brez prepoznavanja govora, brez točk
  onPracticeNext: () => void;
};

const SayItPrompt = ({
  question,
  questionLabel,
  isLastQuestion,
  feedback,
  submittedAnswer,
  onSubmit,
  onSkip,
  onNext,
  onPracticeNext,
}: SayItPromptProps) => {
  const [canRecognize] = useState(isSpeechRecognitionSupported);
  // Pred oddajo je to odgovor igralca, po njej ponovni poskus za vajo
  const [attempt, setAttempt] = useState<SayItAttempt | null>(null);
  const speech = useSpeech(question.english);
  const recognition = useSpeechRecognition((transcripts) => setAttempt(evaluateAttempt(question, transcripts)));
  const isAnswered = feedback !== undefined;
  const isSkipped = submittedAnswer === text.skippedAnswer;
  const isRecording = recognition.status !== 'idle';

  const toggleRecording = () => {
    if (isRecording) {
      recognition.stop();
      return;
    }
    // Mikrofon ne sme posneti predvajanega posnetka
    speech.stop();
    setAttempt(null);
    recognition.start();
  };

  const submit = () => {
    if (!attempt || isRecording) return;
    speech.stop();
    onSubmit(attempt);
    setAttempt(null);
  };

  const skip = () => {
    speech.stop();
    recognition.cancel();
    setAttempt(null);
    onSkip();
  };

  const microphoneLabel =
    recognition.status === 'starting'
      ? text.cancelLabel
      : isRecording
        ? text.stopLabel
        : isAnswered || attempt
          ? text.retryLabel
          : text.speakLabel;

  const speechMessage =
    speech.status === 'unavailable'
      ? text.playbackUnavailable
      : speech.status === 'loading'
        ? text.loading
        : speech.status === 'speaking'
          ? text.speaking
          : '';
  const recognitionMessage =
    recognition.status === 'idle'
      ? recognition.error
        ? text.recognitionErrors[recognition.error]
        : ''
      : text.recognitionStatus[recognition.status];

  // QuestionPanel vsebino prikaže znotraj odstavka, zato so tu samo vrstični elementi
  const hint = (
    <span className={styles.prompt}>
      {question.slovenian && <span className={styles.translation}>{question.slovenian}</span>}
      {isAnswered && (
        <span className={styles.answer} role="status">
          <strong className={feedback === 'correct' ? styles.correct : styles.incorrect}>
            {feedback === 'correct' ? text.correct : isSkipped ? text.skipped : text.incorrect}
          </strong>
          {!isSkipped && <span>{submittedAnswer}</span>}
          <span>
            {text.expectedLabel} <span lang="en">{question.english}</span>
          </span>
        </span>
      )}
      <span className={styles.actions}>
        <button
          type="button"
          className={`${styles.button} ${speech.status === 'speaking' ? styles.active : ''}`}
          disabled={isRecording}
          onClick={speech.play}
        >
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">
            <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" />
            <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" />
          </svg>
          {speech.hasPlayed ? text.replayLabel : text.playLabel}
        </button>
        {canRecognize && (
          <button
            type="button"
            className={`${styles.button} ${recognition.status === 'listening' ? styles.recording : ''}`}
            disabled={recognition.status === 'processing'}
            onClick={toggleRecording}
          >
            <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
            </svg>
            {microphoneLabel}
          </button>
        )}
      </span>
      <span className={styles.status} role="status">
        {speechMessage}
      </span>
      {canRecognize ? (
        <span
          className={`${styles.status} ${recognition.error ? styles.error : ''} ${isRecording ? styles.live : ''}`}
          role="status"
        >
          {recognitionMessage}
        </span>
      ) : (
        <span className={`${styles.status} ${styles.error}`}>{text.recognitionUnsupported}</span>
      )}
      {attempt && (
        <span className={styles.answer} role="status">
          <span>
            {text.recognizedLabel} <strong lang="en">{attempt.transcript}</strong>
          </span>
          {isAnswered && (
            <strong className={attempt.isCorrect ? styles.correct : styles.incorrect}>
              {attempt.isCorrect ? text.retryCorrect : text.retryIncorrect}
            </strong>
          )}
        </span>
      )}
      {canRecognize && !isAnswered && (
        <button type="button" className={styles.skip} onClick={skip}>
          {text.skipLabel}
        </button>
      )}
      {canRecognize && <span className={styles.note}>{isAnswered ? text.retryNote : text.recognitionNote}</span>}
    </span>
  );

  return (
    <QuestionPanel
      question={{ prompt: <span lang="en">{question.english}</span>, hint }}
      questionLabel={questionLabel}
      selectedAnswer={canRecognize ? (isRecording ? undefined : attempt?.transcript) : question.english}
      onSubmit={canRecognize ? submit : onPracticeNext}
      submitLabel={canRecognize ? text.submitLabel : isLastQuestion ? text.finishPracticeLabel : text.nextLabel}
      feedback={feedback}
      onNext={onNext}
      nextLabel={text.nextLabel}
    />
  );
};

export default SayItPrompt;

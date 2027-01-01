'use client';

import { useEffect, useRef, useState } from 'react';
import type {
  EuropeMapClickEvent,
  EuropeMapDisplay,
  EuropeMapRefHandle,
  QuestionFeedback,
} from '@meridiani/components';
import {
  Card,
  CardsModal,
  CountryGuessPanel,
  EuropeMap,
  FloatingPanel,
  GameButton,
  GameplayInstructions,
  Leaderboards,
  LoadingSpinner,
  Overlay,
  PlayerScore,
  QuestionPanel,
  ResultSummary,
} from '@meridiani/components';
import type {
  LeaderboardContent,
  LeaderboardEntry as ComponentLeaderboardEntry,
  ResultSummaryContent,
} from '@meridiani/components';
import { getBundledMapGeoData } from '@/api/apiGeoService';
import {
  checkCountryGuess,
  createCountryGuessGame,
  finishCountryGuessGame,
  pauseCountryGuessGame,
  resumeCountryGuessGame,
  skipCountry,
} from '@/service/countryGuessService';
import { getMapGeoData } from '@/service/geoService';
import {
  checkListenAndFindAnswer,
  finishListenAndFindGame,
  getListenAndFindQuestions,
} from '@/service/listenAndFindService';
import {
  checkReadAndLocateAnswer,
  finishReadAndLocateGame,
  getReadAndLocateQuestions,
} from '@/service/readAndLocateService';
import {
  checkBuildSentenceAnswer,
  finishBuildSentenceGame,
  getBuildSentenceGame,
} from '@/service/buildSentenceService';
import { saveGameResult } from '@/service/resultsService';
import { getSayItQuestions } from '@/service/sayItService';
import { ApiError } from '@/api/api';
import type {
  BuildSentenceQuestion,
  CountryGuessQuestion,
  Difficulty,
  GameResultData,
  LeaderboardPeriod,
  ListenAndFindQuestion,
  Question,
  ReadAndLocateQuestion,
  SayItCategory,
  SayItQuestion,
  TimedChallengeState,
} from '@/api/types';
import { checkQuestionAnswer, getLeaderboard, getQuestionsForType } from '@/service/questionsService';
import { formatCoordinates, formatPlaceName, formatTime, gameText } from './gameText';
import { GAME_MODES, type GameMode, type GamePhase, type QuestionResult, useGame } from './useGame';
import { useAuth } from './useAuth';
import { useTimedChallenge } from './useTimedChallenge';
import TimedChallengeTimer from './TimedChallengeTimer';
import AccountControls from './AccountControls';
import UserProfile from './UserProfile';
import AppLoadingSpinner from './AppLoadingSpinner';
import AuthDialog from './AuthDialog';
import ListenPrompt from './ListenPrompt';
import ModeIcon, { type ModeIconName } from './ModeIcon';
import PointsAward from './PointsAward';
import ReadPrompt from './ReadPrompt';
import SayItPrompt from './SayItPrompt';
import sayItStyles from './SayItPrompt.module.css';
import type { SayItAttempt } from './sayItAnswer';
import SentencePrompt from './SentencePrompt';
import sentenceStyles from './SentencePrompt.module.css';
import { useSentenceRound } from './useSentenceRound';
import styles from './page.module.css';

import { LngLat as MapLngLat, Marker, setWorkerUrl } from 'maplibre-gl';
setWorkerUrl('maplibre-gl-worker.mjs');

const LEADERBOARD_CONTENT: LeaderboardContent = {
  ...gameText.leaderboard,
};
const COUNTRY_GUESS_LEADERBOARD_CONTENT: LeaderboardContent = {
  ...LEADERBOARD_CONTENT,
  ...gameText.countryGuess.leaderboard,
};

const RESULT_SUMMARY_CONTENT: ResultSummaryContent = {
  ...gameText.results,
  correctAnswerLabel: (answer) => gameText.results.correctAnswerLabel(String(answer)),
};
const COUNTRY_GUESS_SUMMARY_CONTENT: ResultSummaryContent = {
  ...RESULT_SUMMARY_CONTENT,
  ...gameText.countryGuess.results,
};
const BUILD_SENTENCE_SUMMARY_CONTENT: ResultSummaryContent = {
  ...RESULT_SUMMARY_CONTENT,
  ...gameText.buildSentence.results,
  correctAnswerLabel: (answer) => gameText.buildSentence.results.correctAnswerLabel(String(answer)),
};
const SAY_IT_SUMMARY_CONTENT: ResultSummaryContent = {
  ...RESULT_SUMMARY_CONTENT,
  ...gameText.sayIt.results,
  correctAnswerLabel: (answer) => gameText.sayIt.results.correctAnswerLabel(String(answer)),
};
const SAY_IT_MODE = GAME_MODES.find((mode) => mode.kind === 'sayIt');
const SAY_IT_CATEGORIES = [
  { id: 'places', icon: 'countries' },
  { id: 'phrases', icon: 'sentence' },
  { id: 'mixed', icon: 'microphone' },
] as const satisfies readonly { id: SayItCategory; icon: ModeIconName }[];
const TIMED_CHALLENGE_SUMMARY_CONTENT: ResultSummaryContent = {
  ...RESULT_SUMMARY_CONTENT,
  ...gameText.timedChallenge.results,
  correctAnswerLabel: (answer) =>
    gameText.timedChallenge.results.correctAnswerLabel(String(answer)),
};
const TIMED_CHALLENGE_LEADERBOARD_CONTENT: LeaderboardContent = {
  ...LEADERBOARD_CONTENT,
  ...gameText.timedChallenge.leaderboard,
};
const TIMED_CHALLENGE_MODE = GAME_MODES.find((mode) => mode.kind === 'timedChallenge');
// Rezultat časovnega izziva strežnik vedno shrani s privzeto težavnostjo
const TIMED_CHALLENGE_DIFFICULTY: Difficulty = 'medium';
const isTimedChallengeMode = (modeId: number) => modeId === TIMED_CHALLENGE_MODE?.id;
// Vsak način igre ima svojo lestvico, Ugotovi državo šteje zadetke namesto točk
const LEADERBOARD_TABS = GAME_MODES.map(({ id, name }) => ({
  id: String(id),
  label: name,
}));
const LEADERBOARD_PERIODS: { id: LeaderboardPeriod; label: string }[] = [
  { id: 'weekly', label: gameText.leaderboard.periods.weekly },
  { id: 'all-time', label: gameText.leaderboard.periods.allTime },
];
const isLeaderboardPeriod = (value: string): value is LeaderboardPeriod =>
  LEADERBOARD_PERIODS.some((period) => period.id === value);
// Vsaka kombinacija načina igre in obdobja je svoja lestvica
const leaderboardKeyFor = (
  modeId: number,
  period: LeaderboardPeriod,
  difficulty: Difficulty,
) => `${modeId}:${period}:${difficulty}`;


const LEADERBOARD_DIFFICULTIES = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
];
const maxPointsPerQuestion = 1000;
const pointsPerCountryHit = 1;
const STOPWATCH_INTERVAL_MS = 100;
const DEFAULT_DISPLAY: EuropeMapDisplay = { country: true };

const formatDistance = (distanceKm: number) =>
  distanceKm < 1 ? `${Math.round(distanceKm * 1000)} m` : `${Math.round(distanceKm)} km`;

type GameQuestion = Question | CountryGuessQuestion | ListenAndFindQuestion | ReadAndLocateQuestion | BuildSentenceQuestion | SayItQuestion;

// Povedi imajo premešane besede namesto besedila vprašanja
const isSentenceQuestion = (question: GameQuestion): question is BuildSentenceQuestion =>
  'words' in question && Array.isArray(question.words);

// Izrazi za izgovarjavo imajo angleško besedilo namesto vprašanja
const isSayItQuestion = (question: GameQuestion): question is SayItQuestion => 'english' in question;

// Začasni identifikator (UUID) imajo vprašanja z angleškim opisom; način loči activeMode.kind
const isDescriptionQuestion = (
  question: GameQuestion,
): question is ListenAndFindQuestion | ReadAndLocateQuestion =>
  typeof question.id === 'string' && !isSentenceQuestion(question) && !isSayItQuestion(question);

// Samo vprašanja načina Ugotovi državo imajo seznam držav za označevanje na zemljevidu
const isCountryGuessQuestion = (question: Question): question is CountryGuessQuestion =>
  'mapCountries' in question && Array.isArray(question.mapCountries);

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : gameText.errors.unknown);

function Game() {
  const [game, dispatch] = useGame();
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const auth = useAuth();
  const currentPlayer = auth.user?.username ?? gameText.playerName;
  const mapRef = useRef<EuropeMapRefHandle>(null);
  const gameStateRef = useRef(game.phase);
  const selectedMarker = useRef<Marker | null>(null);
  const checkingAnswer = useRef(false);
  const [isCheckingAnswer, setIsCheckingAnswer] = useState(false);
  const sentenceRound = useSentenceRound();
  // Drugi korak izbire pri Say it: Europe in skupina, ki se nalaga
  const [isChoosingSayIt, setIsChoosingSayIt] = useState(false);
  const [loadingSayItCategory, setLoadingSayItCategory] = useState<SayItCategory | null>(null);
  const modeRequestId = useRef(0);
  const answerRequestId = useRef(0);
  // Prepreči, da bi se rezultat iste igre shranil večkrat
  const resultSaved = useRef(false);
  const [geojson, setGeojson] = useState(getBundledMapGeoData);
  const [mapDataVersion, setMapDataVersion] = useState(0);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState<{
    key: string;
    entries: ComponentLeaderboardEntry[];
  } | null>(null);
  const [leaderboardModeId, setLeaderboardModeId] = useState(GAME_MODES[0].id);
  const [leaderboardPeriod, setLeaderboardPeriod] = useState<LeaderboardPeriod>('weekly');
  const [leaderboardDifficulty, setLeaderboardDifficulty] =
    useState<Difficulty>('medium');

  const leaderboardKey = leaderboardKeyFor(
    leaderboardModeId,
    leaderboardPeriod,
    leaderboardDifficulty
  );
  const [loadingLeaderboardKey, setLoadingLeaderboardKey] = useState<string | null>(leaderboardKey);
  const leaderboardRequestId = useRef(0);
  // Povečamo ga po shranjenem rezultatu, da se lestvica ponovno naloži
  const [leaderboardVersion, setLeaderboardVersion] = useState(0);
  const [mapError, setMapError] = useState<string | null>(null);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const gameState = game.phase;
  const display = game.activeMode?.display ?? DEFAULT_DISPLAY;
  const leaderboards =
    leaderboardData?.key === leaderboardKey
      ? leaderboardData.entries
      : [];
  const isLoadingLeaderboards =
    loadingLeaderboardKey === leaderboardKey;
  const activeLeaderboardError =
    loadingLeaderboardKey === null ? leaderboardError : null;
  const activeQuestion = game.questions[game.questionIndex];
  const isListenAndFind = game.activeMode?.kind === 'listenAndFind';
  const isReadAndLocate = game.activeMode?.kind === 'readAndLocate';
  const descriptionQuestion = activeQuestion && isDescriptionQuestion(activeQuestion) ? activeQuestion : undefined;
  const listenQuestion = isListenAndFind ? descriptionQuestion : undefined;
  const readQuestion = isReadAndLocate ? descriptionQuestion : undefined;
  const isBuildSentence = game.activeMode?.kind === 'buildSentence';
  const sentenceQuestion =
    isBuildSentence && activeQuestion && isSentenceQuestion(activeQuestion) ? activeQuestion : undefined;
  const isSayIt = game.activeMode?.kind === 'sayIt';
  const sayItQuestion = isSayIt && activeQuestion && isSayItQuestion(activeQuestion) ? activeQuestion : undefined;
  const currentQuestion =
    activeQuestion &&
    !isDescriptionQuestion(activeQuestion) &&
    !isSentenceQuestion(activeQuestion) &&
    !isSayItQuestion(activeQuestion)
      ? activeQuestion
      : undefined;
  const isAnswerSubmitted = game.questionResults[game.questionIndex] !== undefined;
  const feedback = game.answerFeedbacks[game.questionIndex];
  const isQuizComplete = game.phase === 'completed';
  const isPaused = game.phase === 'paused';
  const isModalOpen = game.phase === 'selecting' || isPaused;
  const isCountryGuess = game.activeMode?.kind === 'countryGuess';
  const isGameRunning = game.phase === 'started';
  const isCountryGuessRunning = isCountryGuess && isGameRunning;
  const isTimedChallenge = game.activeMode?.kind === 'timedChallenge';
  const isTimedLeaderboard = isTimedChallengeMode(leaderboardModeId);

  useEffect(() => {
    setRemainingAttempts(
      difficulty === 'easy' ? null : difficulty === 'medium' ? 3 : 1
    );
  }, [difficulty, game.questionIndex, game.countryGuessGameId]);

  const highlightedCountries =
    (isCountryGuessRunning || (isCountryGuess && isPaused)) && currentQuestion && isCountryGuessQuestion(currentQuestion)
      ? currentQuestion.mapCountries
      : null;
  const lastResult = game.questionResults[game.questionResults.length - 1];

  useEffect(() => {
    gameStateRef.current = game.phase;
  }, [game.phase]);

  const clearMap = () => {
    selectedMarker.current = null;
    mapRef.current?.clear();
  };

  const selectLeaderboardMode = (tabId: string) => {
    const modeId = Number(tabId);
    if (modeId === leaderboardModeId) return;
    setLeaderboardModeId(modeId);
    // Lestvica časovnega izziva obstaja samo za privzeto težavnost
    const difficultyForMode = isTimedChallengeMode(modeId) ? TIMED_CHALLENGE_DIFFICULTY : leaderboardDifficulty;
    setLeaderboardDifficulty(difficultyForMode);
    setLoadingLeaderboardKey(
     leaderboardKeyFor(modeId, leaderboardPeriod, difficultyForMode));
    setLeaderboardError(null);
  };

  const selectLeaderboardDifficulty = (value: Difficulty) => {
   if (value === leaderboardDifficulty) return;

    setLeaderboardDifficulty(value);

    setLoadingLeaderboardKey(
      leaderboardKeyFor(
        leaderboardModeId,
        leaderboardPeriod,
        value
      )
    );

    setLeaderboardError(null);
  };

  const timed = useTimedChallenge((state: TimedChallengeState) => {
    // Rezultat je že shranil strežnik, tukaj samo prikažemo konec in osvežimo lestvico
    clearMap();
    dispatch({ type: 'phase', phase: 'completed' });
    if (TIMED_CHALLENGE_MODE) selectLeaderboardMode(String(TIMED_CHALLENGE_MODE.id));
    selectLeaderboardDifficulty(TIMED_CHALLENGE_DIFFICULTY);
    if (state.result) setLeaderboardVersion((version) => version + 1);
  });
  const timedQuestion = timed.phase === 'playing' ? timed.game?.currentQuestion ?? undefined : undefined;
  const notices = [mapError, activeLeaderboardError, game.error, isTimedChallenge ? timed.error : null].filter(
    (notice): notice is string => notice !== null,
  );

  const resetGame = (phase: GamePhase) => {
    modeRequestId.current += 1;
    answerRequestId.current += 1;
    checkingAnswer.current = false;
    setIsCheckingAnswer(false);
    resultSaved.current = false;
    sentenceRound.reset();
    setIsChoosingSayIt(false);
    setLoadingSayItCategory(null);
    clearMap();
    timed.reset();
    dispatch({ type: 'reset', phase });
  };

  const start = () => {
    dispatch({ type: 'error', message: null });
    dispatch({ type: 'phase', phase: 'selecting' });
  };

  const back = () => resetGame('ready');
  const stop = () => {
    // Časovni izziv se konča na strežniku, ki shrani rezultat
    if (isTimedChallenge) {
      void timed.finish();
      return;
    }
    if (isCountryGuess) {
      void finishCountryGuess();
      return;
    }
    resetGame('ready');
  };
  const newGame = () => resetGame('selecting');
  const pause = async () => {
    dispatch({ type: 'phase', phase: 'paused' });
    if (!game.countryGuessGameId) return;
    try {
      await pauseCountryGuessGame(game.countryGuessGameId);
    } catch (error) {
      dispatch({ type: 'error', message: gameText.errors.updateGame(errorMessage(error)) });
    }
  };
  const resume = async () => {
    try {
      if (game.countryGuessGameId) {
        await resumeCountryGuessGame(game.countryGuessGameId);
      }
      dispatch({ type: 'error', message: null });
      dispatch({ type: 'phase', phase: 'started' });
    } catch (error) {
      dispatch({ type: 'error', message: gameText.errors.updateGame(errorMessage(error)) });
    }
  };

  const startTimedChallenge = async (mode: GameMode) => {
    resetGame('selecting');
    // Rezultat izziva shrani strežnik za prijavljenega igralca, zato je prijava obvezna
    if (!auth.user) {
      dispatch({ type: 'error', message: gameText.timedChallenge.loginRequired });
      setIsAuthOpen(true);
      return;
    }
    const requestId = ++modeRequestId.current;
    dispatch({ type: 'loading', modeId: mode.id });
    try {
      const started = await timed.start();
      if (!started || requestId !== modeRequestId.current) return;
      dispatch({ type: 'modeLoaded', mode, questions: [] });
    } catch (error) {
      if (requestId === modeRequestId.current) {
        dispatch({ type: 'error', message: gameText.timedChallenge.errors.start(errorMessage(error)) });
      }
    } finally {
      if (requestId === modeRequestId.current) {
        dispatch({ type: 'loading', modeId: null });
      }
    }
  };

  const startSayIt = async (category: SayItCategory) => {
    if (!SAY_IT_MODE) return;
    resetGame('selecting');
    setIsChoosingSayIt(true);
    setLoadingSayItCategory(category);
    const requestId = ++modeRequestId.current;
    dispatch({ type: 'loading', modeId: SAY_IT_MODE.id });
    try {
      const questions = await getSayItQuestions(category);
      if (requestId !== modeRequestId.current) return;
      if (questions.length === 0) {
        dispatch({ type: 'error', message: gameText.sayIt.errors.noContent });
        return;
      }
      dispatch({ type: 'modeLoaded', mode: SAY_IT_MODE, questions });
    } catch (error) {
      if (requestId === modeRequestId.current) {
        dispatch({ type: 'error', message: gameText.errors.loadQuestions(errorMessage(error)) });
      }
    } finally {
      if (requestId === modeRequestId.current) {
        setLoadingSayItCategory(null);
        dispatch({ type: 'loading', modeId: null });
      }
    }
  };

  const selectMode = async (mode: GameMode) => {
    if (mode.kind === 'sayIt') {
      resetGame('selecting');
      setIsChoosingSayIt(true);
      return;
    }
    if (mode.kind === 'timedChallenge') {
      await startTimedChallenge(mode);
      return;
    }
    resetGame('selecting');
    const requestId = ++modeRequestId.current;
    dispatch({ type: 'loading', modeId: mode.id });
    try {
      const countryGuessGame = mode.kind === 'countryGuess'
        ? await createCountryGuessGame(difficulty)
        : null;
      const descriptionGame =
        mode.kind === 'listenAndFind'
          ? await getListenAndFindQuestions(difficulty)
          : mode.kind === 'readAndLocate'
            ? await getReadAndLocateQuestions(difficulty)
            : null;
      const sentenceGame = mode.kind === 'buildSentence' ? await getBuildSentenceGame(difficulty) : null;
      const questions =
        mode.kind === 'countryGuess'
          ? (countryGuessGame?.questions ?? [])
          : mode.kind === 'listenAndFind' || mode.kind === 'readAndLocate'
            ? (descriptionGame?.questions ?? [])
            : mode.kind === 'buildSentence'
              ? (sentenceGame?.sentences ?? [])
              : await getQuestionsForType(mode.type);
      if (requestId !== modeRequestId.current) return;
      if (questions.length === 0) {
        dispatch({ type: 'error', message: gameText.errors.noQuestions });
        return;
      }
      dispatch({
        type: 'modeLoaded',
        mode,
        questions,
        countryGuessGameId: countryGuessGame?.id,
        descriptionGameId: descriptionGame?.gameId ?? sentenceGame?.gameId,
      });
    } catch (error) {
      if (requestId === modeRequestId.current) {
        // Strežnik vrne 503, dokler v bazi ni dovolj povedi
        const hasNoSentences = mode.kind === 'buildSentence' && error instanceof ApiError && error.status === 503;
        dispatch({
          type: 'error',
          message: hasNoSentences
            ? gameText.buildSentence.errors.noSentences
            : gameText.errors.loadQuestions(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === modeRequestId.current) {
        dispatch({ type: 'loading', modeId: null });
      }
    }
  };

  const selectMapLocation = (data: EuropeMapClickEvent) => {
    if (game.phase !== 'started' || isCountryGuess || isBuildSentence || isSayIt || isAnswerSubmitted || checkingAnswer.current) {
      return;
    }
    if (isTimedChallenge && (timed.phase !== 'playing' || timed.isSubmitting)) {
      return;
    }
    const coordinates = { lng: data.lngLat.lng, lat: data.lngLat.lat };
    const answer = formatPlaceName(data.city, data.country, coordinates);
    if (selectedMarker.current) {
      mapRef.current?.remove(selectedMarker.current);
    }
    selectedMarker.current = mapRef.current?.addMarker(data.lngLat) ?? null;
    dispatch({ type: 'selectAnswer', coordinates, answer });
  };

  const submitAnswer = async (answer: string) => {
    if (
      game.phase !== 'started' ||
      !activeQuestion ||
      isSentenceQuestion(activeQuestion) ||
      isSayItQuestion(activeQuestion) ||
      !game.selectedCoordinates ||
      !answer ||
      isAnswerSubmitted ||
      checkingAnswer.current
    ) {
      return;
    }

    checkingAnswer.current = true;
    setIsCheckingAnswer(true);
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      const submission = { answer: game.selectedCoordinates, difficulty };
      const result = !isDescriptionQuestion(activeQuestion)
        ? await checkQuestionAnswer({ questionId: activeQuestion.id, ...submission })
        : isReadAndLocate
          ? await checkReadAndLocateAnswer({ questionId: activeQuestion.id, ...submission })
          : await checkListenAndFindAnswer({ questionId: activeQuestion.id, ...submission });
    if (requestId !== answerRequestId.current) return;

  const correctLocation = new MapLngLat(
    result.correctAnswer.lng,
    result.correctAnswer.lat,
  );

  const guessedLocation = selectedMarker.current?.getLngLat();

  if (guessedLocation) {
    mapRef.current?.addDottedLine(guessedLocation, correctLocation);
  }

  mapRef.current?.showAnswerLocation(correctLocation);
  mapRef.current?.addAnswerMarker(correctLocation);

  const distance = result.distanceKm;

  const distanceLabel =
    distance < 1
      ? `${Math.round(distance * 1000)} m`
      : `${Math.round(distance)} km`;

  // Pri angleških opisih strežnik ne vrne imena kraja, zato v oblačku pokažemo opis
  const locationName = isDescriptionQuestion(activeQuestion)
    ? isReadAndLocate
      ? gameText.readAndLocate.correctLocation
      : gameText.listenAndFind.correctLocation
      : (activeQuestion.locationName ?? activeQuestion.prompt.replace(/^(Find|Poišči)\s+/i, '').trim());
  const fact = isDescriptionQuestion(activeQuestion) ? activeQuestion.prompt : activeQuestion.fact;

  mapRef.current?.addAnswerPopup(
    correctLocation,
    locationName,
    fact,
    distanceLabel,
    result.correctness === 'yes'
      ? 'good'
      : result.correctness === 'partially'
        ? 'medium'
        : 'far',
  );

      const answerFeedback: QuestionFeedback =
        result.correctness === 'yes' ? 'correct' : result.correctness === 'partially' ? 'close' : 'incorrect';
      const feedbackMessage =
        result.correctness === 'yes'
          ? gameText.feedback.correct
          : result.correctness === 'partially'
            ? gameText.feedback.partiallyCorrect
            : gameText.feedback.correctLocation(formatCoordinates(result.correctAnswer));

      const questionResult: QuestionResult = {
        prompt: activeQuestion.prompt,
        submittedAnswer: answer,
        correctAnswer: formatCoordinates(result.correctAnswer),
        isCorrect: result.correctness === 'yes',
        pointsEarned: result.points,
        quality:
          result.correctness === 'yes'
            ? 'good'
            : result.correctness === 'partially'
              ? 'medium'
              : 'bad',
        distanceKm: result.distanceKm,
      };
      dispatch({
        type: 'submitAnswer',
        feedback: answerFeedback,
        result: questionResult,
      });
    } catch (error) {
      if (requestId === answerRequestId.current) {
        // Poteklega ali že preverjenega vprašanja ni mogoče oddati še enkrat
        const isQuestionExpired =
          isDescriptionQuestion(activeQuestion) &&
          error instanceof ApiError &&
          (error.status === 404 || error.status === 409);
        dispatch({
          type: 'error',
          message: isQuestionExpired
            ? isReadAndLocate
              ? gameText.readAndLocate.errors.questionExpired
              : gameText.listenAndFind.errors.questionExpired
            : gameText.errors.checkAnswer(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
        setIsCheckingAnswer(false);
      }
    }
  };

  // Točke in pravilni odgovor določi samo prvi poskus; ponovni poskusi se preverijo lokalno v useSentenceRound
  const submitSentence = async () => {
    if (
      game.phase !== 'started' ||
      !sentenceQuestion ||
      isAnswerSubmitted ||
      checkingAnswer.current ||
      sentenceRound.order.length !== sentenceQuestion.words.length
    ) {
      return;
    }

    checkingAnswer.current = true;
    setIsCheckingAnswer(true);
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      const result = await checkBuildSentenceAnswer({
        sentenceId: sentenceQuestion.id,
        answer: sentenceRound.order,
        difficulty,
      });
      if (requestId !== answerRequestId.current) return;

      sentenceRound.setFeedback(result);
      dispatch({
        type: 'submitAnswer',
        feedback: result.isCorrect ? 'correct' : 'incorrect',
        result: {
          prompt: result.submittedWords.join(' '),
          submittedAnswer: result.isCorrect
            ? gameText.buildSentence.results.firstAttemptCorrect
            : gameText.buildSentence.results.firstAttemptIncorrect,
          correctAnswer: result.correctSentence,
          isCorrect: result.isCorrect,
          pointsEarned: result.points,
          quality: result.isCorrect ? 'good' : 'bad',
        },
      });
    } catch (error) {
      if (requestId === answerRequestId.current) {
        const status = error instanceof ApiError ? error.status : null;
        dispatch({
          type: 'error',
          message:
            status === 404 || status === 409
              ? gameText.buildSentence.errors.questionExpired
              : status === 403
                ? gameText.buildSentence.errors.otherPlayer
                : gameText.errors.checkAnswer(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
        setIsCheckingAnswer(false);
      }
    }
  };

  // Točke prinese samo prvi oddani odgovor, null pomeni preskočen izraz
  const submitSayIt = (attempt: SayItAttempt | null) => {
    if (game.phase !== 'started' || !sayItQuestion || isAnswerSubmitted) return;
    const isCorrect = attempt?.isCorrect ?? false;
    dispatch({
      type: 'submitAnswer',
      feedback: isCorrect ? 'correct' : 'incorrect',
      result: {
        prompt: sayItQuestion.english,
        submittedAnswer: attempt
          ? gameText.sayIt.recognizedAnswer(attempt.transcript)
          : gameText.sayIt.skippedAnswer,
        correctAnswer: sayItQuestion.english,
        isCorrect,
        pointsEarned: isCorrect ? maxPointsPerQuestion : 0,
        quality: isCorrect ? 'good' : 'bad',
      },
    });
  };

  // Brez prepoznavanja govora igralec samo posluša, zato na koncu ni rezultata
  const nextSayItPractice = () => {
    if (game.questionIndex === game.questions.length - 1) {
      newGame();
      return;
    }
    dispatch({ type: 'nextQuestion' });
  };

  // Po odgovoru strežnik takoj vrne naslednje vprašanje, zato gumba za naprej ni
  const submitTimedAnswer = async () => {
    if (!game.selectedCoordinates || !game.selectedAnswer) return;
    const advanced = await timed.submit(game.selectedCoordinates, game.selectedAnswer);
    if (advanced) {
      clearMap();
      dispatch({ type: 'nextQuestion' });
    }
  };

  // Rezultat končane igre shranimo samo za prijavljenega uporabnika, enkrat na igro
  const saveResult = (result: Omit<GameResultData, 'gameModeId'>) => {
    // Časovni izziv shrani strežnik, POST /api/results ga zavrne
    if (resultSaved.current || !auth.user || !game.activeMode || isTimedChallenge) return;
    resultSaved.current = true;
    const requestId = modeRequestId.current;
    const gameModeId = game.activeMode.id;
    // Po koncu igre izberemo lestvico odigranega načina
    selectLeaderboardMode(String(gameModeId));
    const resultDifficulty = difficulty;

  selectLeaderboardDifficulty(resultDifficulty);

  // Rezultat iger z angleškimi opisi izračuna in shrani strežnik, ponovljen zaključek vrne isti rezultat
  const descriptionGame = game.descriptionGameId
    ? { gameId: game.descriptionGameId, durationMs: result.durationMs }
    : null;
  const request = descriptionGame
    ? isBuildSentence
      ? finishBuildSentenceGame(descriptionGame)
      : isReadAndLocate
        ? finishReadAndLocateGame(descriptionGame)
        : finishListenAndFindGame(descriptionGame)
    : saveGameResult({
        gameModeId,
        ...result,
        difficulty: resultDifficulty,
      });

  request
      .then(() => setLeaderboardVersion((version) => version + 1))
      .catch((error: unknown) => {
        if (requestId === modeRequestId.current) {
          dispatch({ type: 'error', message: gameText.errors.saveResult(errorMessage(error)) });
        }
      });
  };

  const nextQuestion = () => {
    if (!isAnswerSubmitted || checkingAnswer.current) return;
    if (game.questionIndex === game.questions.length - 1) {
      dispatch({ type: 'phase', phase: 'completed' });
      // Igre brez prepoznanega govora (npr. brez mikrofona) ne štejemo na lestvico
      if (
        isSayIt &&
        game.questionResults.every(({ submittedAnswer }) => submittedAnswer === gameText.sayIt.skippedAnswer)
      ) {
        if (auth.user) dispatch({ type: 'error', message: gameText.sayIt.errors.nothingRecognized });
        return;
      }
      saveResult({
        score: game.points,
        correctAnswers: game.correctAnswers,
        durationMs: Math.round(game.elapsedMs),
      });
      return;
    }
    sentenceRound.reset();
    clearMap();
    dispatch({ type: 'nextQuestion' });
  };

  const showCountryGuessResult = async (gameId: string, requestId: number) => {
    const result = await finishCountryGuessGame(gameId);
    if (requestId !== answerRequestId.current) return;
    dispatch({
      type: 'countryGuessFinished',
      hits: result.hits,
      elapsedMs: result.elapsedMs,
      questionResults: result.rounds.map((round) => ({
        prompt: gameText.countryGuess.prompt,
        submittedAnswer: round.submittedAnswer
          ? gameText.countryGuess.submittedAnswer(round.submittedAnswer)
          : gameText.countryGuess.skippedAnswer,
        correctAnswer: round.correctAnswer,
        isCorrect: round.isCorrect,
        pointsEarned: round.isCorrect ? pointsPerCountryHit : 0,
        quality: round.isCorrect ? 'good' : 'bad',
      })),
    });
    saveResult({
      score: result.hits * pointsPerCountryHit,
      correctAnswers: result.hits,
      durationMs: Math.round(result.elapsedMs),
    });
  };

  // Brez odgovora je to preskok države
  const answerCountryGuess = async (answer?: string) => {
    const gameId = game.countryGuessGameId;
    if (!isCountryGuessRunning || !gameId || !currentQuestion || checkingAnswer.current) return;

    checkingAnswer.current = true;
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      const round = { gameId, questionId: currentQuestion.id };
      const result = answer ? await checkCountryGuess({ ...round, answer }) : await skipCountry(round);
      if (requestId !== answerRequestId.current) return;

      // Igralec lahko ponovno poskusi, dokler ima na voljo poskuse
      if (answer && !result.isCorrect && result.correctAnswer === null) {
        setRemainingAttempts(result.remainingAttempts ?? null);
        dispatch({ type: 'wrongGuess', answer });
        return;
      }

      dispatch({
        type: 'submitAnswer',
        feedback: result.isCorrect ? 'correct' : 'incorrect',
        result: {
          prompt: currentQuestion.prompt,
          submittedAnswer: answer ?? '',
          correctAnswer: result.correctAnswer ?? '',
          isCorrect: result.isCorrect,
          pointsEarned: result.isCorrect ? pointsPerCountryHit : 0,
          quality: result.isCorrect ? 'good' : 'bad',
        },
      });
      if (result.finished) {
        await showCountryGuessResult(gameId, requestId);
      } else {
        dispatch({ type: 'nextQuestion' });
      }
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.checkAnswer(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
      }
    }
  };

  const finishCountryGuess = async () => {
    const gameId = game.countryGuessGameId;
    if (!gameId || checkingAnswer.current) return;

    checkingAnswer.current = true;
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      await showCountryGuessResult(gameId, requestId);
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.updateGame(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
      }
    }
  };

  // Čas teče pri vseh načinih in se shrani z rezultatom, prikazan pa je samo pri Ugotovi državo
  useEffect(() => {
    if (!isGameRunning) return;
    let lastTick = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      dispatch({ type: 'tick', milliseconds: now - lastTick });
      lastTick = now;
    }, STOPWATCH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isGameRunning, dispatch]);

  useEffect(() => {
    mapRef.current?.highlightCountries(highlightedCountries);
  }, [highlightedCountries]);

  useEffect(() => {
    const controller = new AbortController();
    void getMapGeoData(controller.signal)
      .then((mapData) => {
        if (gameStateRef.current !== 'ready') {
          return;
        }
        setIsMapLoaded(false);
        setGeojson(mapData);
        setMapDataVersion((version) => version + 1);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setMapError(gameText.errors.mapApiFallback(errorMessage(error)));
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const requestId = ++leaderboardRequestId.current;
    const key = leaderboardKeyFor(leaderboardModeId,leaderboardPeriod,leaderboardDifficulty);

    setLoadingLeaderboardKey(key);
    setLeaderboardError(null);

    void getLeaderboard(leaderboardModeId,leaderboardPeriod,leaderboardDifficulty)
      .then((entries) => {
        if (requestId === leaderboardRequestId.current) {
          setLeaderboardData({ key, entries });
        }
      })
      .catch((error: unknown) => {
        if (requestId === leaderboardRequestId.current) {
          setLeaderboardError(
            gameText.errors.leaderboardUnavailable(errorMessage(error)),
          );
        }
      })
      .finally(() => {
        if (requestId === leaderboardRequestId.current) {
          setLoadingLeaderboardKey(null);
        }
      });

    return () => {
      if (requestId === leaderboardRequestId.current) {
        leaderboardRequestId.current += 1;
      }
    };
  }, [leaderboardModeId, leaderboardPeriod, leaderboardDifficulty, leaderboardVersion,]);

  const selectLeaderboardPeriod = (periodId: string) => {
    if (!isLeaderboardPeriod(periodId) || periodId === leaderboardPeriod) return;
    setLeaderboardPeriod(periodId);
    setLoadingLeaderboardKey(
      leaderboardKeyFor(leaderboardModeId, periodId, leaderboardDifficulty)
    );
    setLeaderboardError(null);
  };

  return (
    <main className={styles.shell}>
      <div className={styles.map}>
        <EuropeMap
          key={mapDataVersion}
          ref={mapRef}
          geojson={geojson}
          display={display}
          style={{ width: '100vw', height: '100vh' }}
          onClick={selectMapLocation}
          onLoaded={() => setIsMapLoaded(true)}
        />
      </div>
      {gameState !== 'started' && (
        <Overlay blur className={styles.mapBlurOverlay}>
          {gameState === 'ready' && !isHelpOpen && (
           <section className={styles.hero}>
              <span className={styles.heroBadge}>DISCOVER · EXPLORE · COMPETE</span>
              <h1 className={styles.heroTitle}>Erasmus Adventure</h1>
              <h2 className={styles.heroSubtitle}>How well do you know Europe?</h2>
              <p className={styles.heroDescription}>
                  Explore Europe, practise your English, improve your results
                  and compete with other players.
              </p>
              <div className={styles.startButton}>
              <GameButton
                type="start"
                label="Start Playing"
                disabled={!isMapLoaded}
                onClick={() => {
                  setIsHelpOpen(false);
                  start();
                }}
              />
              {!isMapLoaded && (
                <LoadingSpinner
                  className={styles.startSpinner}
                  role="status"
                  aria-label={gameText.map.loadingState}
                />
              )}
              </div>
           <div className={styles.heroFeatures}>
             <div className={styles.heroFeature}>
                <strong>{GAME_MODES.length}</strong>
                <span>Game modes</span>
            </div>
            <div className={styles.heroFeature}>
               <strong>3</strong>
               <span>Difficulty levels</span>
           </div>
           <div className={styles.heroFeature}>
               <strong>Challenge</strong>
                <span>Against the clock</span>
           </div>
          </div>
          </section>
          )}
          {isQuizComplete && isTimedChallenge && (
            <ResultSummary
              points={timed.game?.result?.score ?? timed.game?.score ?? 0}
              correctAnswers={timed.game?.result?.correctAnswers ?? timed.game?.correctAnswers ?? 0}
              totalQuestions={timed.game?.answeredQuestions ?? 0}
              maxPointsPerQuestion={maxPointsPerQuestion}
              questionResults={timed.results}
              onReplay={() => {
                if (TIMED_CHALLENGE_MODE) void selectMode(TIMED_CHALLENGE_MODE);
              }}
              content={TIMED_CHALLENGE_SUMMARY_CONTENT}
              stat={{
                label: gameText.timedChallenge.answeredLabel,
                value: `${timed.game?.answeredQuestions ?? 0} / ${timed.game?.totalQuestions ?? 0}`,
              }}
            />
          )}
          {isQuizComplete && !isTimedChallenge && (
            <ResultSummary
              points={game.points}
              correctAnswers={game.correctAnswers}
              totalQuestions={game.questions.length}
              maxPointsPerQuestion={isCountryGuess ? pointsPerCountryHit : maxPointsPerQuestion}
              questionResults={game.questionResults}
              onReplay={newGame}
              content={
                isCountryGuess
                  ? COUNTRY_GUESS_SUMMARY_CONTENT
                  : isBuildSentence
                    ? BUILD_SENTENCE_SUMMARY_CONTENT
                    : isSayIt
                      ? SAY_IT_SUMMARY_CONTENT
                      : RESULT_SUMMARY_CONTENT
              }
              stat={
                isCountryGuess
                  ? { label: gameText.countryGuess.timeLabel, value: formatTime(game.elapsedMs) }
                  : undefined
              }
            />
          )}
        </Overlay>
      )}
      <GameplayInstructions
        isOpen={gameState === 'ready' && isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        backLabel={gameText.instructions.backLabel}
        eyebrow={gameText.instructions.eyebrow}
        title={gameText.instructions.title}
        description={gameText.instructions.description}
        steps={[...gameText.instructions.steps]}
      />
      {notices.length > 0 && (
        <div className={styles.notices}>
          {notices.map((notice) => (
            <p key={notice}>{notice}</p>
          ))}
        </div>
      )}
      {gameState === 'ready' && !isHelpOpen && (
        <FloatingPanel position="top-left" priority="high" className={styles.readyControls}>
          <GameButton
            type="help"
            label={gameText.instructions.eyebrow}
            hover
            onClick={() => setIsHelpOpen(true)}
          />
          <AccountControls
            user={auth.user}
            onLogin={() => setIsAuthOpen(true)}
            onLogout={() => {
              setIsProfileOpen(false);
              auth.logout();
            }}
            onProfile={() => setIsProfileOpen(true)}
          />
        </FloatingPanel>
      )}
      {isQuizComplete && isTimedChallenge && (
        <FloatingPanel position="top-left" priority="high" className={styles.gameControls}>
          <GameButton type="back" label={gameText.timedChallenge.homeLabel} onClick={back} />
        </FloatingPanel>
      )}
      {gameState === 'started' && (
        <FloatingPanel position="top-left" priority="high" className={styles.gameControls}>
          <span className={styles.activeMode}>
            {game.activeMode?.name}
            {!isTimedChallenge && (
              <>
                {' · '}
                {difficulty === 'easy' ? 'Easy' : difficulty === 'medium' ? 'Medium' : 'Hard'}
              </>
            )}
          </span>
          {isTimedChallenge && <TimedChallengeTimer remainingMs={timed.remainingMs} />}
          {isTimedChallenge && timed.lastFeedback && (
            <span
              key={timed.lastFeedback.key}
              className={`${styles.timedFeedback} ${styles[`timedFeedback${timed.lastFeedback.correctness}`]}`}
              aria-live="polite"
            >
              {gameText.timedChallenge.feedbackDistance(
                gameText.timedChallenge.feedback[timed.lastFeedback.correctness],
                formatDistance(timed.lastFeedback.distanceKm),
              )}
            </span>
          )}
          {isCountryGuess && (
            <span className={styles.stopwatch} role="timer" aria-label={gameText.countryGuess.timeLabel}>
              {formatTime(game.elapsedMs)}
            </span>
          )}
          {/* Časovnega izziva ni mogoče ustaviti, ker čas teče na strežniku */}
          {!isTimedChallenge && (
            <GameButton type="pause" label={gameText.controls.pause} hover onClick={() => void pause()} />
          )}
          <GameButton type="stop" label={isTimedChallenge? gameText.timedChallenge.stopLabel: gameText.controls.stop} hover onClick={stop}/>
        </FloatingPanel>
      )}
      {game.activeMode && (
        <>
          {!isQuizComplete && (
            <PlayerScore
              name={currentPlayer}
              points={isTimedChallenge ? (timed.game?.score ?? 0) : game.points}
              pointsLabel={isTimedChallenge? 
                gameText.timedChallenge.playerPointsLabel : isCountryGuess ? gameText.countryGuess.hitsLabel: gameText.playerPointsLabel} />
          )}
          {isTimedChallenge && isGameRunning && timed.lastFeedback && (
            <PointsAward key={timed.lastFeedback.key} points={timed.lastFeedback.points} />
          )}
          {isTimedChallenge && isGameRunning && (
            <FloatingPanel position="left-center" mobilePosition="bottom-center">
              <QuestionPanel
                question={timedQuestion}
                selectedAnswer={timed.isSubmitting ? undefined : (game.selectedAnswer ?? undefined)}
                onSubmit={() => void submitTimedAnswer()}
                submitLabel={timed.isSubmitting? gameText.timedChallenge.checkingLabel: gameText.timedChallenge.submitLabel}
                questionLabel={
                  timed.phase === 'playing' && timedQuestion
                    ? gameText.timedChallenge.questionLabel(
                        (timed.game?.answeredQuestions ?? 0) + 1,
                        gameText.timedChallenge.categories[timedQuestion.type],
                      )
                    : gameText.timedChallenge.finishingLabel
                }
              />
            </FloatingPanel>
          )}
          {isAnswerSubmitted && !isCountryGuess && (
            <PointsAward points={game.questionResults[game.questionIndex].pointsEarned} />
          )}
          {isCountryGuessRunning && currentQuestion && (
            <FloatingPanel position="left-center" mobilePosition="bottom-center">
              <CountryGuessPanel
                key={currentQuestion.id}
                prompt={currentQuestion.prompt}
                questionLabel={
  <>
    {gameText.countryGuess.label(
      game.questionIndex + 1,
      game.questions.length
    )}
    {' · '}
    {remainingAttempts === null
      ? 'Unlimited attempts'
      : `Remaining attempts: ${remainingAttempts}`}
  </>
}
                inputLabel={gameText.countryGuess.inputLabel}
                placeholder={gameText.countryGuess.placeholder}
                skipLabel={gameText.countryGuess.skipLabel}
                wrongAnswer={game.selectedAnswer}
                wrongAnswerMessage={gameText.countryGuess.wrongAnswer}
                previousResult={
                  lastResult && {
                    isCorrect: lastResult.isCorrect,
                    message: lastResult.isCorrect
                      ? gameText.countryGuess.previousCorrect(String(lastResult.correctAnswer))
                      : gameText.countryGuess.previousSkipped(String(lastResult.correctAnswer)),
                  }
                }
                onSubmit={(answer) => void answerCountryGuess(answer)}
                onSkip={() => void answerCountryGuess()}
              />
            </FloatingPanel>
          )}
          {isGameRunning && listenQuestion && (
            <FloatingPanel position="left-center" mobilePosition="bottom-center">
              <QuestionPanel
                question={{
                  prompt: gameText.listenAndFind.prompt,
                  hint: (
                    <ListenPrompt
                      key={listenQuestion.id}
                      description={listenQuestion.prompt}
                      isChecking={isCheckingAnswer}
                      result={
                        feedback &&
                        gameText.listenAndFind.feedbackDistance(
                          gameText.listenAndFind.feedback[feedback],
                          formatDistance(game.questionResults[game.questionIndex]?.distanceKm ?? 0),
                        )
                      }
                    />
                  ),
                }}
                selectedAnswer={isCheckingAnswer ? undefined : (game.selectedAnswer ?? undefined)}
                onSubmit={submitAnswer}
                submitLabel={isCheckingAnswer ? gameText.listenAndFind.checkingLabel : undefined}
                feedback={feedback}
                onNext={nextQuestion}
                questionLabel={gameText.question.label(game.questionIndex + 1, game.questions.length)}
              />
            </FloatingPanel>
          )}
          {isGameRunning && readQuestion && (
            <FloatingPanel position="left-center" mobilePosition="bottom-center">
              <QuestionPanel
                question={{
                  prompt: gameText.readAndLocate.prompt,
                  hint: (
                    <ReadPrompt
                      key={readQuestion.id}
                      description={readQuestion.prompt}
                      result={
                        feedback &&
                        gameText.readAndLocate.feedbackDistance(
                          gameText.readAndLocate.feedback[feedback],
                          formatDistance(game.questionResults[game.questionIndex]?.distanceKm ?? 0),
                          game.questionResults[game.questionIndex]?.pointsEarned ?? 0,
                        )
                      }
                    />
                  ),
                }}
                selectedAnswer={isCheckingAnswer ? undefined : (game.selectedAnswer ?? undefined)}
                onSubmit={submitAnswer}
                submitLabel={isCheckingAnswer ? gameText.readAndLocate.checkingLabel : undefined}
                feedback={feedback}
                onNext={nextQuestion}
                questionLabel={gameText.question.label(game.questionIndex + 1, game.questions.length)}
              />
            </FloatingPanel>
          )}
          {isGameRunning && sentenceQuestion && (
            <FloatingPanel position="left-center" mobilePosition="bottom-center" className={sentenceStyles.panel}>
              <QuestionPanel
                question={{
                  prompt: gameText.buildSentence.prompt,
                  hint: (
                    <SentencePrompt
                      key={sentenceQuestion.id}
                      words={sentenceQuestion.words}
                      round={sentenceRound}
                      isChecking={isCheckingAnswer}
                    />
                  ),
                }}
                selectedAnswer={
                  !isCheckingAnswer && sentenceRound.order.length === sentenceQuestion.words.length
                    ? sentenceRound.order.join(',')
                    : undefined
                }
                onSubmit={() => void submitSentence()}
                submitLabel={
                  isCheckingAnswer ? gameText.buildSentence.checkingLabel : gameText.buildSentence.submitLabel
                }
                feedback={feedback}
                onNext={nextQuestion}
                nextLabel={gameText.buildSentence.nextLabel}
                questionLabel={gameText.buildSentence.label(game.questionIndex + 1, game.questions.length)}
              />
            </FloatingPanel>
          )}
          {isGameRunning && sayItQuestion && (
            <FloatingPanel position="left-center" mobilePosition="bottom-center" className={sayItStyles.panel}>
              <SayItPrompt
                key={sayItQuestion.id}
                question={sayItQuestion}
                questionLabel={gameText.sayIt.label(game.questionIndex + 1, game.questions.length)}
                isLastQuestion={game.questionIndex === game.questions.length - 1}
                feedback={feedback}
                submittedAnswer={game.questionResults[game.questionIndex]?.submittedAnswer}
                onSubmit={submitSayIt}
                onSkip={() => submitSayIt(null)}
                onNext={nextQuestion}
                onPracticeNext={nextSayItPractice}
              />
            </FloatingPanel>
          )}
          {gameState === 'started' && !isCountryGuess && !isTimedChallenge && !isListenAndFind && !isReadAndLocate && !isBuildSentence && !isSayIt && (
            <FloatingPanel position="left-center" mobilePosition="bottom-center">
              <QuestionPanel
                question={currentQuestion}
                selectedAnswer={game.selectedAnswer ?? undefined}
                onSubmit={submitAnswer}
                feedback={feedback}
                onNext={nextQuestion}
                questionLabel={gameText.question.label(game.questionIndex + 1, game.questions.length)}
              />
            </FloatingPanel>
          )}
        </>
      )}
      {(!game.activeMode || (isQuizComplete && !isCountryGuess)) && (
        <Leaderboards
          entries={leaderboards}
          currentPlayerName={currentPlayer}
          content={
            GAME_MODES.find((mode) => mode.id === leaderboardModeId)?.kind === 'countryGuess'
              ? COUNTRY_GUESS_LEADERBOARD_CONTENT
              : isTimedLeaderboard
                ? TIMED_CHALLENGE_LEADERBOARD_CONTENT
                : LEADERBOARD_CONTENT
          }
          tabs={LEADERBOARD_TABS}
          activeTabId={String(leaderboardModeId)}
          onTabChange={selectLeaderboardMode}
          periods={LEADERBOARD_PERIODS}
          activePeriodId={leaderboardPeriod}
          onPeriodChange={selectLeaderboardPeriod}
          difficulties={isTimedLeaderboard ? undefined : LEADERBOARD_DIFFICULTIES}
          activeDifficultyId={leaderboardDifficulty}
          onDifficultyChange={(value) => {
            if (value === 'easy' || value === 'medium' || value === 'hard') {
              selectLeaderboardDifficulty(value);
            }
          }}
          isLoading={isLoadingLeaderboards}
          loadingLabel={<AppLoadingSpinner label={gameText.leaderboard.loadingState} />}
        />
      )}
      <CardsModal
        isOpen={isModalOpen}
        backButton={
          gameState === 'selecting'
            ? {
                // Pri izbiri skupine se vrnemo na seznam načinov igre
                onClick: isChoosingSayIt ? newGame : back,
                label: gameText.controls.back,
              }
            : undefined
        }
        eyebrow={isPaused ? gameText.controls.pausedEyebrow : gameText.controls.readyEyebrow}
        title={
          isPaused
            ? gameText.controls.pausedTitle
            : isChoosingSayIt
              ? gameText.sayIt.chooseCategoryTitle
              : gameText.controls.chooseModeTitle
        }
        description={
          isPaused
            ? gameText.controls.pausedDescription
            : isChoosingSayIt
              ? gameText.sayIt.chooseCategoryDescription
              : gameText.controls.chooseModeDescription
        }
        footer={
          game.activeMode && (
            <div className={styles.pauseActions}>
              <GameButton type="resume" label={gameText.controls.resume} onClick={() => void resume()} />
              <GameButton type="new-game" label={gameText.controls.newGame} onClick={newGame} />
            </div>
          )
        }
        >{!game.activeMode && (
          <div className={styles.difficultySelector}>
            <span>Choose difficulty</span>

            <div className={styles.difficultyOptions}>
              {([
                ['easy', 'Easy'],
                ['medium', 'Medium'],
                ['hard', 'Hard'],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  disabled={game.loadingModeId !== null}
                  aria-pressed={difficulty === value}
                  className={`${styles.difficultyButton} ${
                    difficulty === value ? styles.difficultyActive : ''
                  }` }
                  onClick={() => setDifficulty(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        {!game.activeMode &&
          isChoosingSayIt &&
          SAY_IT_CATEGORIES.map(({ id, icon }) => (
            <Card key={id} disabled={loadingSayItCategory !== null} onClick={() => void startSayIt(id)}>
              <span className={styles.cardIcon}>
                <ModeIcon name={icon} />
              </span>
              <span className={styles.cardTitle}>{gameText.sayIt.categories[id].name}</span>
              <span className={styles.cardDescription}>{gameText.sayIt.categories[id].description}</span>
              <span className={styles.cardAction}>
                {loadingSayItCategory === id ? gameText.modes.loadingAction : gameText.modes.startAction}
                {loadingSayItCategory !== id && <span> {gameText.modes.actionArrow}</span>}
              </span>
            </Card>
          ))}
        {!game.activeMode &&
          !isChoosingSayIt &&
          GAME_MODES.map((mode) => (
            <Card key={mode.name} onClick={() => void selectMode(mode)}>
              <span className={styles.cardIcon}>
                <ModeIcon name={mode.icon} />
              </span>
              <span className={styles.cardTitle}>{mode.name}</span>
              <span className={styles.cardDescription}>{mode.description}</span>
              <span className={styles.cardAction}>
                {game.loadingModeId === mode.id ? gameText.modes.loadingAction : gameText.modes.startAction}
                {game.loadingModeId !== mode.id && <span> {gameText.modes.actionArrow}</span>}
              </span>
            </Card>
          ))}
      </CardsModal>
      {isAuthOpen && (
        <AuthDialog onClose={() => setIsAuthOpen(false)} onLogin={auth.login} onRegister={auth.register} />
      )}
      {isProfileOpen && auth.user && (
        <UserProfile onClose={() => setIsProfileOpen(false)} />
      )}
      <footer className={styles.projectFooter}>
        <strong>{gameText.footer.name}</strong>
        <span>{gameText.footer.description}</span>
      </footer>
    </main>
  );
}

export default Game;

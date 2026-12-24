import { requestJson } from './api';
import type {
  CheckReadAndLocateAnswer,
  DescriptionGameResult,
  Difficulty,
  FinishDescriptionGame,
  LngLat,
  QuestionAnswerFeedback,
  ReadAndLocateGame,
  ReadAndLocateQuestion,
} from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

const isLngLat = (value: unknown): value is LngLat => isRecord(value) && isNumber(value.lng) && isNumber(value.lat);

const isCorrectness = (value: unknown): value is QuestionAnswerFeedback['correctness'] =>
  value === 'yes' || value === 'no' || value === 'partially';

const isDifficulty = (value: unknown): value is Difficulty =>
  value === 'easy' || value === 'medium' || value === 'hard';

const isQuestion = (value: unknown): value is ReadAndLocateQuestion =>
  isRecord(value) && typeof value.id === 'string' && typeof value.prompt === 'string';

const isResult = (value: unknown): value is DescriptionGameResult =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  isNumber(value.gameModeId) &&
  isDifficulty(value.difficulty) &&
  isNumber(value.score) &&
  isNumber(value.correctAnswers) &&
  isNumber(value.durationMs) &&
  typeof value.createdAt === 'string';

export const getReadAndLocateQuestions = async (difficulty: Difficulty): Promise<ReadAndLocateGame> => {
  const data = await requestJson(`/read-and-locate?difficulty=${difficulty}`);

  if (
    !isRecord(data) ||
    typeof data.gameId !== 'string' ||
    !isDifficulty(data.difficulty) ||
    !Array.isArray(data.questions) ||
    !data.questions.every(isQuestion)
  ) {
    throw new TypeError('Invalid read and locate questions returned by the API');
  }

  return { gameId: data.gameId, difficulty: data.difficulty, questions: data.questions };
};

export const checkReadAndLocateAnswer = async (
  answer: CheckReadAndLocateAnswer,
): Promise<QuestionAnswerFeedback> => {
  const data = await requestJson('/read-and-locate/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(answer),
  });

  if (
    !isRecord(data) ||
    !isLngLat(data.correctAnswer) ||
    !isCorrectness(data.correctness) ||
    !isNumber(data.points) ||
    !isNumber(data.distanceKm)
  ) {
    throw new TypeError('Invalid read and locate feedback returned by the API');
  }

  return {
    correctAnswer: data.correctAnswer,
    correctness: data.correctness,
    points: data.points,
    distanceKm: data.distanceKm,
  };
};

export const finishReadAndLocateGame = async (game: FinishDescriptionGame): Promise<DescriptionGameResult> => {
  const data = await requestJson('/read-and-locate/finish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(game),
  });

  if (!isResult(data)) {
    throw new TypeError('Invalid read and locate result returned by the API');
  }

  return data;
};

import { requestJson } from './api';
import type {
  BuildSentenceFeedback,
  BuildSentenceGame,
  BuildSentenceQuestion,
  CheckBuildSentenceAnswer,
  DescriptionGameResult,
  Difficulty,
  FinishDescriptionGame,
} from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const isDifficulty = (value: unknown): value is Difficulty =>
  value === 'easy' || value === 'medium' || value === 'hard';

const isSentence = (value: unknown): value is BuildSentenceQuestion =>
  isRecord(value) && typeof value.id === 'string' && isStringArray(value.words) && value.words.length > 0;

const isResult = (value: unknown): value is DescriptionGameResult =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  isNumber(value.gameModeId) &&
  isDifficulty(value.difficulty) &&
  isNumber(value.score) &&
  isNumber(value.correctAnswers) &&
  isNumber(value.durationMs) &&
  typeof value.createdAt === 'string';

export const getBuildSentenceGame = async (difficulty: Difficulty): Promise<BuildSentenceGame> => {
  const data = await requestJson(`/build-a-sentence?difficulty=${difficulty}`);

  if (
    !isRecord(data) ||
    typeof data.gameId !== 'string' ||
    !isDifficulty(data.difficulty) ||
    !Array.isArray(data.sentences) ||
    !data.sentences.every(isSentence)
  ) {
    throw new TypeError('Invalid build a sentence game returned by the API');
  }

  return { gameId: data.gameId, difficulty: data.difficulty, sentences: data.sentences };
};

export const checkBuildSentenceAnswer = async (answer: CheckBuildSentenceAnswer): Promise<BuildSentenceFeedback> => {
  const data = await requestJson('/build-a-sentence/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(answer),
  });

  if (
    !isRecord(data) ||
    typeof data.isCorrect !== 'boolean' ||
    !isNumber(data.points) ||
    !isStringArray(data.submittedWords) ||
    typeof data.correctSentence !== 'string' ||
    !isStringArray(data.acceptedSentences) ||
    data.acceptedSentences.length === 0
  ) {
    throw new TypeError('Invalid build a sentence feedback returned by the API');
  }

  return {
    isCorrect: data.isCorrect,
    points: data.points,
    submittedWords: data.submittedWords,
    correctSentence: data.correctSentence,
    acceptedSentences: data.acceptedSentences,
  };
};

export const finishBuildSentenceGame = async (game: FinishDescriptionGame): Promise<DescriptionGameResult> => {
  const data = await requestJson('/build-a-sentence/finish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(game),
  });

  if (!isResult(data)) {
    throw new TypeError('Invalid build a sentence result returned by the API');
  }

  return data;
};

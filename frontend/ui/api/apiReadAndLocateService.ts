import { requestJson } from './api';
import type {
  CheckReadAndLocateAnswer,
  LngLat,
  QuestionAnswerFeedback,
  ReadAndLocateQuestion,
} from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

const isLngLat = (value: unknown): value is LngLat => isRecord(value) && isNumber(value.lng) && isNumber(value.lat);

const isCorrectness = (value: unknown): value is QuestionAnswerFeedback['correctness'] =>
  value === 'yes' || value === 'no' || value === 'partially';

const isQuestion = (value: unknown): value is ReadAndLocateQuestion =>
  isRecord(value) && typeof value.id === 'string' && typeof value.prompt === 'string';

export const getReadAndLocateQuestions = async (): Promise<ReadAndLocateQuestion[]> => {
  const data = await requestJson('/read-and-locate');

  if (!Array.isArray(data) || !data.every(isQuestion)) {
    throw new TypeError('Invalid read and locate questions returned by the API');
  }

  return data;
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

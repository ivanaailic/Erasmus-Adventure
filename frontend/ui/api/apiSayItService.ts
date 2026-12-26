import { requestJson } from './api';
import type { EnglishExpression } from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isExpression = (value: unknown): value is EnglishExpression =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  value.type === 'expression' &&
  typeof value.topic === 'string' &&
  typeof value.english === 'string' &&
  (value.slovenian === null || typeof value.slovenian === 'string');

export const getEnglishExpressions = async (): Promise<EnglishExpression[]> => {
  const data = await requestJson('/english-contents');

  if (!Array.isArray(data) || !data.every(isExpression)) {
    throw new TypeError('Invalid English contents returned by the API');
  }

  return data;
};

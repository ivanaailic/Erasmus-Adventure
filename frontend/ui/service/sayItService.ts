import { getEnglishExpressions } from '../api/apiSayItService';
import type { SayItCategory, SayItQuestion } from '../api/types';

const QUESTIONS_PER_GAME = 10;
// Temi z imeni krajev, vse druge teme angleških izrazov so vsakdanje fraze
const PLACE_TOPICS = ['say_it_cities', 'say_it_countries'];

const shuffle = <T>(items: T[]): T[] => {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
};

const pick = <T>(items: T[], count: number) => shuffle(items).slice(0, count);

// Naključna vprašanja izbrane skupine, pri mešani igri polovica imen in polovica fraz
export const getSayItQuestions = async (category: SayItCategory): Promise<SayItQuestion[]> => {
  const questions = (await getEnglishExpressions()).map(({ id, topic, english, slovenian }): SayItQuestion => ({
    id,
    kind: PLACE_TOPICS.includes(topic) ? 'place' : 'phrase',
    english,
    slovenian,
  }));
  const places = questions.filter(({ kind }) => kind === 'place');
  const phrases = questions.filter(({ kind }) => kind === 'phrase');

  if (category === 'places') return pick(places, QUESTIONS_PER_GAME);
  if (category === 'phrases') return pick(phrases, QUESTIONS_PER_GAME);
  const half = QUESTIONS_PER_GAME / 2;
  return shuffle([...pick(places, half), ...pick(phrases, half)]);
};

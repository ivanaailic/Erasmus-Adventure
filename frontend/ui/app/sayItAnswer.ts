import type { SayItQuestion } from '@/api/types';

// Ista beseda v različnem zapisu; prepoznavalnik lahko vrne ameriški zapis ali številko
const EQUIVALENT_WORDS = new Map([
  ['center', 'centre'],
  ['color', 'colour'],
  ['favorite', 'favourite'],
  ['neighbor', 'neighbour'],
  ['theater', 'theatre'],
  ['ok', 'okay'],
  ['1', 'one'],
  ['2', 'two'],
  ['3', 'three'],
  ['4', 'four'],
  ['5', 'five'],
  ['6', 'six'],
  ['7', 'seven'],
  ['8', 'eight'],
  ['9', 'nine'],
  ['10', 'ten'],
]);

// Pogoste skrajšane oblike, npr. I'd like in I would like
const CONTRACTIONS: [RegExp, string][] = [
  [/\bcannot\b/g, 'can not'],
  [/\bcan't\b/g, 'can not'],
  [/\bwon't\b/g, 'will not'],
  [/n't\b/g, ' not'],
  [/'s been\b/g, ' has been'],
  [/\b(it|that|what|where|there|who|how|here|he|she)'s\b/g, '$1 is'],
  [/'re\b/g, ' are'],
  [/'ve\b/g, ' have'],
  [/'ll\b/g, ' will'],
  [/'d\b/g, ' would'],
  [/'m\b/g, ' am'],
];

const simplify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’‘ʼ`´]/g, "'")
    .trim();

const expandContractions = (text: string) =>
  CONTRACTIONS.reduce((result, [pattern, replacement]) => result.replace(pattern, replacement), text);

// Presledkov ne slišimo, zato besede na koncu združimo (night club in nightclub sta enaka)
const comparable = (text: string, kind: SayItQuestion['kind']) => {
  const words = text
    .replace(/'/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(' ')
    .map((word) => EQUIVALENT_WORDS.get(word) ?? word);
  // Člen pri imenu kraja ni obvezen (Netherlands, The Netherlands)
  return (kind === 'place' && words.length > 1 && words[0] === 'the' ? words.slice(1) : words).join('');
};

const isSameText = (first: string, second: string, kind: SayItQuestion['kind']) => {
  const [a, b] = [simplify(first), simplify(second)];
  return (
    comparable(a, kind) === comparable(b, kind) ||
    comparable(expandContractions(a), kind) === comparable(expandContractions(b), kind)
  );
};

export type SayItAttempt = {
  transcript: string;
  isCorrect: boolean;
};

// Primerja samo prepoznano besedilo s pričakovanim, naglasa ali kakovosti izgovarjave ne ocenjuje
export const evaluateAttempt = (
  { english, kind }: Pick<SayItQuestion, 'english' | 'kind'>,
  transcripts: string[],
): SayItAttempt => {
  const match = transcripts.find((transcript) => isSameText(transcript, english, kind));
  return { transcript: match ?? transcripts[0] ?? '', isCorrect: match !== undefined };
};

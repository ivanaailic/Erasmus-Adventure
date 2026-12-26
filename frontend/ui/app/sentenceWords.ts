// Enaka pravila kot backend/src/sentences.ts, da vaja po napačnem odgovoru ne potrebuje novega preverjanja na strežniku

// Besede povedi brez ločil na začetku in koncu; ločila znotraj besede (country's, twenty-seven, 1,000) ostanejo
export const sentenceWords = (sentence: string) =>
  sentence
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter(Boolean);

// Primerjava ne upošteva ločil, velikih in malih črk ter presledkov
export const comparableWords = (words: string[]) => words.map((word) => word.toLowerCase()).join(' ');

// Pravilni vrstni red, s katerim se ujema sestavljena poved, ali undefined
export const matchingSentence = (sentences: string[], words: string[]) => {
  const answer = comparableWords(words);
  return sentences.find((sentence) => comparableWords(sentenceWords(sentence)) === answer);
};

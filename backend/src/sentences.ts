import { randomInt } from "node:crypto";

// Največ poskusov mešanja; pri povedih z malo različnimi besedami se lahko vsak poskus ujema s pravilnim vrstnim redom
export const MAX_SHUFFLE_ATTEMPTS = 20;

// Besede povedi brez ločil na začetku in koncu; ločila znotraj besede (country's, twenty-seven, 1,000) ostanejo
export const sentenceWords = (sentence: string) =>
  sentence
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter(Boolean);

// Primerjava ne upošteva ločil, velikih in malih črk ter presledkov
export const comparableWords = (words: string[]) => words.map((word) => word.toLowerCase()).join(" ");

const sortedWords = (sentence: string) => comparableWords(sentenceWords(sentence)).split(" ").sort().join(" ");

// Vsi pravilni vrstni redi: osnovna poved iz stolpca english in povedi iz accepted_orders
export const acceptedSentences = (english: string, acceptedOrders: string[]) => [english, ...acceptedOrders];

// Napaka v vsebini povedi ali null, če je poved primerna za igro
export const sentenceContentError = (english: string, acceptedOrders: string[]) => {
  if (new Set(sentenceWords(english).map((word) => word.toLowerCase())).size < 2) {
    return "Poved mora imeti vsaj dve različni besedi";
  }
  if (acceptedOrders.some((order) => sortedWords(order) !== sortedWords(english))) {
    return "Vsak vrstni red v accepted_orders mora imeti iste besede kot poved v english";
  }
  const orders = acceptedSentences(english, acceptedOrders).map((sentence) => comparableWords(sentenceWords(sentence)));
  if (new Set(orders).size !== orders.length) {
    return "Vrstni redi v accepted_orders se ne smejo ponavljati";
  }
  return null;
};

// Velika začetnica prve besede bi izdala začetek povedi, zato ostane samo pri I, kraticah
// in besedah, ki so z veliko začetnico zapisane tudi drugje v kateri od pravilnih povedi
const displayWords = (sentences: string[]) => {
  const [first, ...rest] = sentenceWords(sentences[0]);
  const capitalizedElsewhere = sentences.some((sentence) => sentenceWords(sentence).slice(1).includes(first));
  const keepsCapital = /^I($|')/.test(first) || /^\p{Lu}.*\p{Lu}/u.test(first) || capitalizedElsewhere;
  return [keepsCapital ? first : first.charAt(0).toLowerCase() + first.slice(1), ...rest];
};

export const shuffle = <T>(items: T[]) => {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
};

// Premešane besede, ki se ne ujemajo z nobenim pravilnim vrstnim redom, ali null, če takega mešanja ni bilo mogoče najti
export const shuffledWords = (sentences: string[]) => {
  const words = displayWords(sentences);
  const correctOrders = new Set(sentences.map((sentence) => comparableWords(sentenceWords(sentence))));
  for (let attempt = 0; attempt < MAX_SHUFFLE_ATTEMPTS; attempt++) {
    const shuffled = shuffle(words);
    if (!correctOrders.has(comparableWords(shuffled))) {
      return shuffled;
    }
  }
  return null;
};

// Pravilni vrstni red, s katerim se ujema oddani odgovor, ali undefined
export const matchingSentence = (sentences: string[], words: string[]) => {
  const answer = comparableWords(words);
  return sentences.find((sentence) => comparableWords(sentenceWords(sentence)) === answer);
};

// Odgovor mora uporabiti vsak indeks premešanih besed natanko enkrat
export const isWordOrder = (value: unknown, wordCount: number): value is number[] =>
  Array.isArray(value) &&
  value.length === wordCount &&
  value.every((index) => Number.isInteger(index) && index >= 0 && index < wordCount) &&
  new Set(value).size === wordCount;

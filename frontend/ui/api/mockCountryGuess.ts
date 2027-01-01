import type {
  CheckCountryGuess,
  CountryGuessFeedback,
  CountryGuessGame,
  CountryGuessResult,
  CountryGuessRound,
  Difficulty,
} from "./types";

const QUESTIONS_PER_GAME = 10;

// Največje število napačnih poskusov glede na težavnost
const ATTEMPT_LIMITS: Record<Difficulty, number> = {
  easy: Infinity,
  medium: 3,
  hard: 1,
};

type MockCountry = {
  id: number;
  name: string;
  // Imena držav v europe.geo.json. Ciper je tam razdeljen na tri dele.
  mapCountries: string[];
  aliases?: string[];
};

// Mikrodržave (Monako, Vatikan, San Marino, Lihtenštajn) so na zemljevidu premajhne za označevanje
const MOCK_COUNTRIES: readonly MockCountry[] = [
  { id: 1, name: "Albania", mapCountries: ["Albania"] },
  { id: 2, name: "Andorra", mapCountries: ["Andorra"] },
  { id: 3, name: "Austria", mapCountries: ["Austria"] },
  { id: 4, name: "Belgium", mapCountries: ["Belgium"] },
  { id: 5, name: "Belarus", mapCountries: ["Belarus"] },
  { id: 6, name: "Bulgaria", mapCountries: ["Bulgaria"] },
  { id: 7, name: "Bosnia and Herzegovina", mapCountries: ["Bosnia and Herzegovina"], aliases: ["BiH", "Bosnia"],},
  { id: 8, name: "Cyprus", mapCountries: ["Cyprus", "Northern Cyprus", "Cyprus No Mans Area"],},
  { id: 9, name: "Montenegro", mapCountries: ["Montenegro"] },
  { id: 10, name: "Czechia", mapCountries: ["Czechia"], aliases: ["Czech Republic"], },
  { id: 11, name: "Denmark", mapCountries: ["Denmark"] },
  { id: 12, name: "Estonia", mapCountries: ["Estonia"] },
  { id: 13, name: "Finland", mapCountries: ["Finland"] },
  { id: 14, name: "France", mapCountries: ["France"] },
  { id: 15, name: "Greece", mapCountries: ["Greece"] },
  { id: 16, name: "Croatia", mapCountries: ["Croatia"] },
  { id: 17, name: "Ireland", mapCountries: ["Ireland"] },
  { id: 18, name: "Iceland", mapCountries: ["Iceland"] },
  { id: 19, name: "Italy", mapCountries: ["Italy"] },
  { id: 20, name: "Kosovo", mapCountries: ["Kosovo"] },
  { id: 21, name: "Latvia", mapCountries: ["Latvia"] },
  { id: 22, name: "Lithuania", mapCountries: ["Lithuania"] },
  { id: 23, name: "Luxembourg", mapCountries: ["Luxembourg"] },
  { id: 24, name: "Hungary", mapCountries: ["Hungary"] },
  { id: 25, name: "Malta", mapCountries: ["Malta"] },
  {id:  26, name: "Moldova",mapCountries: ["Moldova"], aliases: ["Republic of Moldova"],},
  { id: 27, name: "Germany", mapCountries: ["Germany"] },
  { id: 28, name: "Netherlands", mapCountries: ["Netherlands"],aliases: ["Holland", "The Netherlands"], },
  { id: 29, name: "Norway", mapCountries: ["Norway"] },
  { id: 30, name: "Poland", mapCountries: ["Poland"] },
  { id: 31, name: "Portugal", mapCountries: ["Portugal"] },
  { id: 32, name: "Romania", mapCountries: ["Romania"] },
  { id: 33, name: "Russia", mapCountries: ["Russia"], aliases: ["Russian Federation"], },
  { id: 34,name: "North Macedonia", mapCountries: ["North Macedonia"], aliases: ["Macedonia"], },
  { id: 35, name: "Slovakia", mapCountries: ["Slovakia"] },
  { id: 36, name: "Slovenia", mapCountries: ["Slovenia"] },
  { id: 37, name: "Serbia", mapCountries: ["Republic of Serbia"], aliases: ["Republic of Serbia"],},
  { id: 38, name: "Spain", mapCountries: ["Spain"] },
  { id: 39, name: "Sweden", mapCountries: ["Sweden"] },
  { id: 40, name: "Switzerland", mapCountries: ["Switzerland"] },
  { id: 41, name: "Turkey", mapCountries: ["Turkey"], aliases: ["Türkiye"],},
  { id: 42, name: "Ukraine", mapCountries: ["Ukraine"] },
  { id: 43, name: "United Kingdom",mapCountries: ["United Kingdom"],   aliases: ["Great Britain", "UK", "Britain"],},
];

// Velike črke, strešice in odvečni presledki ne štejejo kot napaka
const normalizeAnswer = (answer: string) =>
  answer
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const shuffled = <T,>(items: readonly T[]): T[] => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

type MockGame = {
  countries: MockCountry[];
  rounds: CountryGuessResult["rounds"];
  lastAnswer: string | null;
  startedAt: number;
  pausedAt: number | null;
  pausedMs: number;
  finishedAt: number | null;

  // Težavnost igre in število napačnih poskusov
  difficulty: Difficulty;
  wrongAttempts: number;
};

const mockGames = new Map<string, MockGame>();
let lastMockGameId = 0;

const findGame = (gameId: string): MockGame => {
  const game = mockGames.get(gameId);

  if (!game) {
    throw new RangeError(`Mock game ${gameId} does not exist.`);
  }

  return game;
};

const endRound = (
  game: MockGame,
  country: MockCountry,
  isCorrect: boolean,
): CountryGuessFeedback => {
  game.rounds.push({
    questionId: country.id,
    correctAnswer: country.name,
    submittedAnswer: game.lastAnswer,
    isCorrect,
  });

  game.lastAnswer = null;

  // Ponastavitev števila poskusov za naslednje vprašanje
  game.wrongAttempts = 0;

  const finished = game.rounds.length === game.countries.length;

  if (finished) {
    game.finishedAt = Date.now();
  }

  return {
    isCorrect,
    correctAnswer: country.name,
    finished,
  };
};

const currentCountry = (
  game: MockGame,
  questionId: number,
): MockCountry => {
  const country = game.countries[game.rounds.length];

  if (
    game.finishedAt !== null ||
    game.pausedAt !== null ||
    country?.id !== questionId
  ) {
    throw new RangeError(
      `Mock country ${questionId} is not the current question.`,
    );
  }

  return country;
};

export const createMockCountryGuessGame = async (
  difficulty: Difficulty = "medium",
): Promise<CountryGuessGame> => {
  const id = String(++lastMockGameId);
  const countries = shuffled(MOCK_COUNTRIES).slice(
    0,
    QUESTIONS_PER_GAME,
  );

  mockGames.set(id, {
    countries,
    rounds: [],
    lastAnswer: null,
    startedAt: Date.now(),
    pausedAt: null,
    pausedMs: 0,
    finishedAt: null,
    difficulty,
    wrongAttempts: 0,
  });

  return {
    id,
    questions: countries.map(({ id: questionId, mapCountries }) => ({
      id: questionId,
      prompt: "Which country is highlighted?",
      hint: "",
      fact: "",
      mapCountries,
    })),
  };
};

export const checkMockCountryGuess = async ({
  gameId,
  questionId,
  answer,
}: CheckCountryGuess): Promise<CountryGuessFeedback> => {
  const game = findGame(gameId);
  const country = currentCountry(game, questionId);

  game.lastAnswer = answer;

  const accepted = [
    country.name,
    ...(country.aliases ?? []),
  ].map(normalizeAnswer);

  // Pravilen odgovor zaključi trenutni krog
  if (accepted.includes(normalizeAnswer(answer))) {
    return endRound(game, country, true);
  }

  // Povečanje števila napačnih poskusov
  game.wrongAttempts++;

  const limit = ATTEMPT_LIMITS[game.difficulty];

  // Če igralec porabi vse poskuse, se krog zaključi
  if (game.wrongAttempts >= limit) {
    return {
      ...endRound(game, country, false),
      remainingAttempts: 0,
    };
  }

  // Igralec lahko ponovno poskusi
  return {
    isCorrect: false,
    correctAnswer: null,
    finished: false,
    remainingAttempts: Number.isFinite(limit)
      ? limit - game.wrongAttempts
      : null,
  };
};

export const skipMockCountry = async ({
  gameId,
  questionId,
}: CountryGuessRound): Promise<CountryGuessFeedback> => {
  const game = findGame(gameId);

  return endRound(
    game,
    currentCountry(game, questionId),
    false,
  );
};

export const pauseMockCountryGuessGame = async (
  gameId: string,
): Promise<void> => {
  const game = findGame(gameId);
  game.pausedAt ??= Date.now();
};

export const resumeMockCountryGuessGame = async (
  gameId: string,
): Promise<void> => {
  const game = findGame(gameId);

  if (game.pausedAt !== null) {
    game.pausedMs += Date.now() - game.pausedAt;
    game.pausedAt = null;
  }
};

export const finishMockCountryGuessGame = async (
  gameId: string,
): Promise<CountryGuessResult> => {
  const game = findGame(gameId);

  await resumeMockCountryGuessGame(gameId);

  game.finishedAt ??= Date.now();

  return {
    hits: game.rounds.filter(({ isCorrect }) => isCorrect).length,
    totalQuestions: game.countries.length,
    elapsedMs: game.finishedAt - game.startedAt - game.pausedMs,
    rounds: game.rounds,
  };
};
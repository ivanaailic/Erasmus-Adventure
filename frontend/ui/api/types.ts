import type {
  Feature,
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
  Position,
} from 'geojson';

export interface LngLat {
  lng: number;
  lat: number;
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegistrationData extends LoginData {
  username: string;
}

// Obdobje lestvice, kot ga sprejme parameter period v GET /api/leaderboard
export type LeaderboardPeriod = 'weekly' | 'all-time';

export interface LeaderboardEntry {
  name: string;
  score: number;
  rank: number;
}

export interface GameResultData {
  gameModeId: number;
  score: number;
  correctAnswers: number;
  durationMs: number;
  difficulty?: Difficulty;
}

export interface Question {
  id: number;
  prompt: string;
  hint: string;
  fact: string;
  locationName?: string;
}

export type Difficulty = "easy" | "medium" | "hard";

export interface CheckQuestionAnswer {
  questionId: number;
  answer: LngLat;
  difficulty?: Difficulty;
}

export interface QuestionAnswerFeedback {
  correctAnswer: LngLat;
  correctness: 'yes' | 'no' | 'partially';
  points: number;
  distanceKm: number;
}

// Poslušaj in poišči: strežnik pošlje samo opis in začasni identifikator, brez imena kraja
export interface ListenAndFindQuestion {
  id: string;
  prompt: string;
}

export interface CheckListenAndFindAnswer {
  questionId: string;
  answer: LngLat;
  difficulty?: Difficulty;
}

// Preberi in poišči: strežnik pošlje samo angleški opis in začasni identifikator, brez imena kraja
export interface ReadAndLocateQuestion {
  id: string;
  prompt: string;
}

export interface CheckReadAndLocateAnswer {
  questionId: string;
  answer: LngLat;
  difficulty?: Difficulty;
}

// Igri z angleškimi opisi: težavnost se shrani ob začetku, rezultat izračuna in shrani strežnik
export interface ListenAndFindGame {
  gameId: string;
  difficulty: Difficulty;
  questions: ListenAndFindQuestion[];
}

export interface ReadAndLocateGame {
  gameId: string;
  difficulty: Difficulty;
  questions: ReadAndLocateQuestion[];
}

// Sestavi poved: strežnik pošlje premešane besede, pravilne povedi razkrije šele po prvem odgovoru
export interface BuildSentenceQuestion {
  id: string;
  words: string[];
}

export interface BuildSentenceGame {
  gameId: string;
  difficulty: Difficulty;
  sentences: BuildSentenceQuestion[];
}

export interface CheckBuildSentenceAnswer {
  sentenceId: string;
  // Indeksi besed iz words v vrstnem redu igralca
  answer: number[];
  difficulty?: Difficulty;
}

export interface BuildSentenceFeedback {
  isCorrect: boolean;
  points: number;
  submittedWords: string[];
  correctSentence: string;
  acceptedSentences: string[];
}

export interface FinishDescriptionGame {
  gameId: string;
  durationMs: number;
}

export interface DescriptionGameResult {
  id: string;
  gameModeId: number;
  difficulty: Difficulty;
  score: number;
  correctAnswers: number;
  durationMs: number;
  createdAt: string;
}

// Angleški izraz iz GET /english-contents
export interface EnglishExpression {
  id: string;
  type: 'expression';
  topic: string;
  english: string;
  slovenian: string | null;
}

// Say it: Europe: imena krajev, vsakdanje fraze ali oboje
export type SayItCategory = 'places' | 'phrases' | 'mixed';

export interface SayItQuestion {
  id: string;
  kind: 'place' | 'phrase';
  english: string;
  slovenian: string | null;
}

export interface CountryGuessQuestion extends Question {
  mapCountries: string[];
}

export interface CountryGuessGame {
  id: string;
  questions: CountryGuessQuestion[];
}

export interface CountryGuessRound {
  gameId: string;
  questionId: number;
}

export interface CheckCountryGuess extends CountryGuessRound {
  answer: string;
}

export interface CountryGuessFeedback {
  isCorrect: boolean;
  correctAnswer: string | null;
  finished: boolean;
  remainingAttempts?: number | null;
}

export interface CountryGuessResult {
  hits: number;
  totalQuestions: number;
  elapsedMs: number;
  rounds: {
    questionId: number;
    correctAnswer: string;
    submittedAnswer: string | null;
    isCorrect: boolean;
  }[];
}

export enum QuestionType {
  COUNTRIES = 'countries',
  CITIES = 'cities',
  TOWNS = 'towns',
  ISLANDS = 'islands',
  LAKES = 'lakes',
}

export type GeoJsonPosition = Position;
export type GeoJsonGeometry = Geometry;
export type GeoJsonFeature = Feature<Geometry, GeoJsonProperties>;
export type MapGeoData = FeatureCollection<Geometry, GeoJsonProperties>;

// Časovni izziv: stanje igre vodi strežnik, odjemalec ga samo prikazuje
export type TimedChallengeStatus = 'active' | 'finished';

export interface TimedChallengeQuestion extends Question {
  position: number;
  type: QuestionType;
}

export interface TimedChallengeResult {
  id: string;
  gameModeId: number;
  score: number;
  correctAnswers: number;
  durationMs: number;
  createdAt: string;
}

export interface TimedChallengeState {
  id: string;
  gameModeId: number;
  status: TimedChallengeStatus;
  startedAt: string;
  deadline: string;
  durationMs: number;
  remainingMs: number;
  score: number;
  correctAnswers: number;
  answeredQuestions: number;
  totalQuestions: number;
  currentQuestion: TimedChallengeQuestion | null;
  result: TimedChallengeResult | null;
}

export interface TimedChallengeAnswer {
  gameId: string;
  questionId: number;
  answer: LngLat;
}

// Odgovor po roku strežnik zavrne s 409 in vrne končno stanje igre
export type TimedChallengeAnswerOutcome =
  | ({ expired: false; game: TimedChallengeState } & QuestionAnswerFeedback)
  | { expired: true; game: TimedChallengeState };

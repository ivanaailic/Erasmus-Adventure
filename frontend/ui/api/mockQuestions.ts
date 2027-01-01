import { QuestionType } from "./types";
import type {
  CheckQuestionAnswer,
  LeaderboardEntry,
  LeaderboardPeriod,
  Difficulty,
  LngLat,
  Question,
  QuestionAnswerFeedback,
} from "./types";
import {
  isInsideCountry,
  nearestCountryBoundaryDistance,
} from "./countryShapes";

type MockQuestion = Question & {
  type: QuestionType;
  correctAnswer: LngLat;
  country?: string;
};

const MOCK_QUESTIONS: readonly MockQuestion[] = [
  {
    id: 101,
    type: QuestionType.CITIES,
    prompt: "What is the capital of France?",
    hint: "Look in northern France, near the River Seine.",
    fact: "Paris is home to the Eiffel Tower and the Louvre Museum.",
    locationName: "Paris",
    country: "France",
    correctAnswer: { lng: 2.3522, lat: 48.8566 },
  },
  {
    id: 102,
    type: QuestionType.CITIES,
    prompt: "What is the capital of Hungary?",
    hint: "Look along the River Danube in Central Europe.",
    fact: "Buda and Pest were united into one city in 1873.",
    locationName: "Budapest",
    country: "Hungary",
    correctAnswer: { lng: 19.0402, lat: 47.4979 },
  },
  {
    id: 103,
    type: QuestionType.CITIES,
    prompt: "What is the capital of Slovenia?",
    hint: "Look between the Alps and the Adriatic Sea.",
    fact: "The Ljubljana Dragon is one of the city’s most recognisable symbols.",
    locationName: "Ljubljana",
    country: "Slovenia",
    correctAnswer: { lng: 14.5058, lat: 46.0569 },
  },
  {
    id: 201,
    type: QuestionType.COUNTRIES,
    prompt: "Select a point within Portugal.",
    hint: "Find the country on the western edge of the Iberian Peninsula.",
    fact: "Portugal is the westernmost country in mainland Europe.",
    locationName: "Portugal",
    country: "Portugal",
    correctAnswer: { lng: -8.2245, lat: 39.3999 },
  },
  {
    id: 202,
    type: QuestionType.COUNTRIES,
    prompt: "Select a point within France.",
    hint: "Find the country west of Germany and north of Spain.",
    fact: "Mainland France is often called the Hexagon because of its shape.",
    locationName: "France",
    country: "France",
    correctAnswer: { lng: 2.2137, lat: 46.2276 },
  },
  {
    id: 203,
    type: QuestionType.COUNTRIES,
    prompt: "Select a point within Croatia.",
    hint: "Find the country along the Adriatic Sea, east of Italy.",
    fact: "Croatia has more than a thousand islands along its Adriatic coast.",
    locationName: "Croatia",
    country: "Croatia",
    correctAnswer: { lng: 16.0, lat: 45.1 },
  },
];

const MOCK_LEADERBOARDS: Record<number, LeaderboardEntry[]> = {
  1: [
    { name: "Atlas", score: 80, rank: 1 },
    { name: "Compass", score: 60, rank: 2 },
    { name: "Globetrotter", score: 40, rank: 3 },
  ],
  2: [
    { name: "Compass", score: 90, rank: 1 },
    { name: "Atlas", score: 70, rank: 2 },
    { name: "Wayfinder", score: 50, rank: 3 },
  ],
  // Ugotovi državo da eno točko za vsako uganjeno državo, največ 10
  3: [
    { name: "Wayfinder", score: 9, rank: 1 },
    { name: "Atlas", score: 7, rank: 2 },
    { name: "Compass", score: 6, rank: 3 },
  ],
};

// Za načine brez svoje testne lestvice, da delujejo tudi novi načini igre
const DEFAULT_MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { name: "Globetrotter", score: 75, rank: 1 },
  { name: "Atlas", score: 55, rank: 2 },
  { name: "Compass", score: 35, rank: 3 },
];

const distanceInKilometers = (first: LngLat, second: LngLat) => {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDifference = radians(second.lat - first.lat);
  const longitudeDifference = radians(second.lng - first.lng);
  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(radians(first.lat)) *
      Math.cos(radians(second.lat)) *
      Math.sin(longitudeDifference / 2) ** 2;

  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
};

export const getMockQuestionsForType = async (
  type: QuestionType,
): Promise<Question[]> =>
  MOCK_QUESTIONS.filter((question) => question.type === type).map(
    ({ id, prompt, hint, fact, locationName }) => ({
      id,
      prompt,
      hint,
      fact,
      locationName,
    }),
  );

const MAX_POINTS = 1000;

const pointsForDistance = (distanceKm: number): number =>
  distanceKm <= 25
    ? MAX_POINTS
    : Math.round(MAX_POINTS * Math.exp(-(distanceKm - 25) / 600));

const correctnessForDistance = (
  distanceKm: number,
): "yes" | "partially" | "no" =>
  distanceKm <= 50
    ? "yes"
    : distanceKm <= 250
      ? "partially"
      : "no";

export const checkMockQuestionAnswer = async ({
  questionId,
  answer,
}: CheckQuestionAnswer): Promise<QuestionAnswerFeedback> => {
  const question = MOCK_QUESTIONS.find(({ id }) => id === questionId);

  if (!question) {
    throw new RangeError(`Mock question ${questionId} does not exist.`);
  }

  if (question.type === QuestionType.COUNTRIES && question.country) {
    if (isInsideCountry(answer, question.country)) {
      return {
        correctAnswer: question.correctAnswer,
        distanceKm: 0,
        correctness: "yes",
        points: MAX_POINTS,
      };
    }

    const distanceKm = nearestCountryBoundaryDistance(
      answer,
      question.country,
    );

    return {
      correctAnswer: question.correctAnswer,
      distanceKm,
      correctness: correctnessForDistance(distanceKm),
      points: pointsForDistance(distanceKm),
    };
  }

  const distanceKm = distanceInKilometers(
    answer,
    question.correctAnswer,
  );

  return {
    correctAnswer: question.correctAnswer,
    distanceKm,
    correctness: correctnessForDistance(distanceKm),
    points: pointsForDistance(distanceKm),
  };
};

export const getMockLeaderboard = async (
  gameModeId: number,
  period: LeaderboardPeriod,
  _difficulty: Difficulty = 'medium',
): Promise<LeaderboardEntry[]> => {
  const leaderboard = MOCK_LEADERBOARDS[gameModeId] ?? DEFAULT_MOCK_LEADERBOARD;

  // Tedenska testna lestvica je krajša, da se preklop obdobja vidi tudi brez backenda
  const entries = period === "weekly" ? leaderboard.slice(0, 2) : leaderboard;

  return entries.map((entry) => ({ ...entry }));
};

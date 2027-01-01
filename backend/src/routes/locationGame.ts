import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { Router } from "express";
import { optionalAuth, requireAuth } from "../auth.js";
import { db } from "../db/index.js";
import { englishContents, gameResults, questions, type GameResult, type NewGameResult } from "../db/schema.js";
import { isDifficulty, type Difficulty } from "../difficulty.js";
import { gameModes } from "../gameModes.js";
import { getLocationRadius } from "../locationRadii.js";
import { isLngLat, scoreAnswer } from "../scoring.js";

const QUESTIONS_PER_GAME = 10;
const QUESTION_TTL_MS = 30 * 60 * 1000;
// Največja vrednost stolpca integer v PostgreSQL
const MAX_DURATION_MS = 2_147_483_647;

type Round = {
  contentId: string;
  // Točke in ocena, ki ju izračuna strežnik ob preverjanju odgovora
  points?: number;
  isCorrect?: boolean;
};

type ActiveGame = {
  // Prijavljeni igralec ob začetku igre, pri gostu ga določi prvi uspešen zaključek
  userId: string | null;
  difficulty: Difficulty;
  startedAt: number;
  expiresAt: number;
  rounds: Map<string, Round>;
  // Shranjevanje v teku; sočasni zaključki počakajo na isti rezultat
  saving?: Promise<GameResult>;
  // Shranjen rezultat ostane v igri, da ponovljen zaključek vrne isti rezultat
  result?: GameResult;
};

export type LocationGameOptions = {
  now?: () => number;
  saveResult?: (values: NewGameResult) => Promise<GameResult>;
};

export const insertGameResult = async (values: NewGameResult) => {
  const [result] = await db.insert(gameResults).values(values).returning();
  return result;
};

// Skupna implementacija zaledja geografskih iger, tema določa opise posamezne igre
export function createLocationGameRouter(
  topic: string,
  gameModeId: number,
  { now = Date.now, saveResult = insertGameResult }: LocationGameOptions = {},
) {
  const router = Router();
  const { mode } = gameModes[gameModeId];

  const activeGames = new Map<string, ActiveGame>();
  // Začasni identifikator vprašanja kaže na igro, v kateri je bilo vprašanje izbrano
  const activeQuestions = new Map<string, string>();

  // Odstranjevanje poteklih iger, igre s shranjevanjem v teku ostanejo
  const removeExpiredGames = (currentTime: number) => {
    for (const [gameId, game] of activeGames) {
      if (game.expiresAt <= currentTime && !game.saving) {
        activeGames.delete(gameId);
        for (const questionId of game.rounds.keys()) {
          activeQuestions.delete(questionId);
        }
      }
    }
  };

  const publicResult = (result: GameResult) => ({
    id: result.id,
    gameModeId,
    difficulty: result.difficulty,
    score: result.score,
    correctAnswers: result.correctAnswers,
    durationMs: result.durationMs,
    createdAt: result.createdAt,
  });

  // Začetek igre z naključnimi angleškimi opisi krajev in izbrano težavnostjo
  router.get("/", optionalAuth, async (req, res, next) => {
    try {
      const { difficulty = "medium" } = req.query;

      if (!isDifficulty(difficulty)) {
        res.status(400).json({
          error: "Difficulty must be easy, medium or hard",
        });
        return;
      }

      const startedAt = now();
      removeExpiredGames(startedAt);

      const rows = await db
        .select({
          id: englishContents.id,
          prompt: englishContents.english,
        })
        .from(englishContents)
        .innerJoin(
          questions,
          eq(englishContents.questionId, questions.id)
        )
        .where(
          and(
            eq(englishContents.type, "place_description"),
            eq(englishContents.topic, topic)
          )
        )
        .orderBy(sql`random()`)
        .limit(QUESTIONS_PER_GAME);

      const gameId = randomUUID();
      const publicQuestions = rows.map((row) => ({ id: randomUUID(), prompt: row.prompt }));

      activeGames.set(gameId, {
        userId: res.locals.userId ?? null,
        difficulty,
        startedAt,
        expiresAt: startedAt + QUESTION_TTL_MS,
        rounds: new Map(publicQuestions.map(({ id }, index) => [id, { contentId: rows[index].id }])),
      });
      for (const { id } of publicQuestions) {
        activeQuestions.set(id, gameId);
      }

      res.json({ gameId, difficulty, questions: publicQuestions });

    } catch (error) {
      next(error);
    }
  });

  // Preverjanje odgovora in izračun točk
  router.post("/check", async (req, res, next) => {
    try {
      const {
        questionId,
        answer,
        difficulty,
      } = (req.body ?? {}) as Record<string, unknown>;

      // Preverjanje identifikatorja in koordinat
      if (typeof questionId !== "string" || !isLngLat(answer)) {
        res.status(400).json({
          error: "The request body must contain questionId and an answer with lng and lat",
        });
        return;
      }

      // Preverjanje težavnosti
      if (difficulty !== undefined && !isDifficulty(difficulty)) {
        res.status(400).json({
          error: "Difficulty must be easy, medium or hard",
        });
        return;
      }

      const gameId = activeQuestions.get(questionId);
      const game = gameId ? activeGames.get(gameId) : undefined;
      const round = game?.rounds.get(questionId);

      if (!game || !round || game.expiresAt <= now()) {
        res.status(404).json({
          error: "The question does not exist or has expired",
        });
        return;
      }

      // Točke vedno izračunamo s težavnostjo, izbrano ob začetku igre
      if (difficulty !== undefined && difficulty !== game.difficulty) {
        res.status(400).json({
          error: "Difficulty does not match the game difficulty",
        });
        return;
      }

      if (round.points !== undefined || game.saving || game.result) {
        res.status(409).json({
          error: "The answer has already been submitted",
        });
        return;
      }

      // Pridobivanje pravilnega odgovora iz baze
      const [question] = await db
        .select({
          questionId: questions.id,
          lng: questions.lng,
          lat: questions.lat,
        })
        .from(englishContents)
        .innerJoin(
          questions,
          eq(englishContents.questionId, questions.id)
        )
        .where(
          and(
            eq(englishContents.id, round.contentId),
            eq(englishContents.type, "place_description")
          )
        );

      if (!question) {
        res.status(404).json({
          error: "The question does not exist",
        });
        return;
      }

      const correctAnswer = {
        lng: question.lng,
        lat: question.lat,
      };

      // Točkovanje glede na oddaljenost in radij lokacije
      const score = scoreAnswer(
        answer,
        correctAnswer,
        getLocationRadius(question.questionId),
        game.difficulty
      );

      // Preprečevanje ponovne oddaje istega odgovora med čakanjem na bazo
      if (round.points !== undefined) {
        res.status(409).json({
          error: "The answer has already been submitted",
        });
        return;
      }
      round.points = score.points;
      round.isCorrect = score.correctness === "yes";

      res.json({
        correctAnswer,
        ...score,
      });

    } catch (error) {
      next(error);
    }
  });

  // Zaključek igre: rezultat izračuna in shrani strežnik, ponovljen zaključek vrne isti rezultat
  router.post("/finish", requireAuth, async (req, res, next) => {
    try {
      const { gameId, durationMs } = (req.body ?? {}) as Record<string, unknown>;
      const userId: string = res.locals.userId;

      if (
        typeof gameId !== "string" ||
        !Number.isInteger(durationMs) ||
        (durationMs as number) < 0 ||
        (durationMs as number) > MAX_DURATION_MS
      ) {
        res.status(400).json({
          error: "The request body must contain gameId and durationMs as a non-negative integer in milliseconds",
        });
        return;
      }

      const currentTime = now();
      const game = activeGames.get(gameId);

      if (!game || (game.expiresAt <= currentTime && !game.saving && !game.result)) {
        res.status(404).json({
          error: "The game does not exist or has expired",
        });
        return;
      }

      if (game.userId !== null && game.userId !== userId) {
        res.status(403).json({
          error: "The game belongs to another user",
        });
        return;
      }

      if (game.result) {
        res.json(publicResult(game.result));
        return;
      }

      const rounds = [...game.rounds.values()];
      if (rounds.some((round) => round.points === undefined)) {
        res.status(400).json({
          error: "The game is not finished. Answer all questions",
        });
        return;
      }

      const isNewSave = !game.saving;
      if (!game.saving) {
        const claimedFromGuest = game.userId === null;
        game.userId = userId;
        const values: NewGameResult = {
          userId,
          gameMode: mode,
          difficulty: game.difficulty,
          score: rounds.reduce((total, round) => total + (round.points ?? 0), 0),
          correctAnswers: rounds.filter((round) => round.isCorrect).length,
          // Čas meri odjemalec brez pavz, strežnik ga omeji s časom od začetka igre
          durationMs: Math.min(durationMs as number, currentTime - game.startedAt),
        };

        game.saving = Promise.resolve()
          .then(() => saveResult(values))
          .then((result) => {
            game.result = result;
            game.expiresAt = Math.max(game.expiresAt, now() + QUESTION_TTL_MS);
            return result;
          })
          .catch((error: unknown) => {
            // Igra ostane nespremenjena, da lahko igralec zaključek ponovi
            if (claimedFromGuest) {
              game.userId = null;
            }
            throw error;
          })
          .finally(() => {
            game.saving = undefined;
          });
      }
      const saving = game.saving;

      try {
        const result = await saving;
        res.status(isNewSave ? 201 : 200).json(publicResult(result));
      } catch (error) {
        // Žeton je veljaven, uporabnika pa medtem ni več v bazi
        const { code } = ((error as Error).cause ?? {}) as { code?: string };
        if (code === "23503") {
          res.status(401).json({ error: "Authentication is required" });
          return;
        }
        throw error;
      }

    } catch (error) {
      next(error);
    }
  });

  return router;
}

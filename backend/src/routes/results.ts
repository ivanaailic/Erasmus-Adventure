import { Router } from "express";
import { requireAuth } from "../auth.js";
import { db } from "../db/index.js";
import { gameResults } from "../db/schema.js";
import { gameModes } from "../gameModes.js";
import { isDifficulty } from "../difficulty.js";

// Največja vrednost stolpca integer v PostgreSQL
const MAX_DURATION_MS = 2_147_483_647;

const isCount = (value: unknown, max: number): value is number =>
  Number.isInteger(value) &&
  (value as number) >= 0 &&
  (value as number) <= max;

const resultError = (
  gameModeId: unknown,
  score: unknown,
  correctAnswers: unknown,
  durationMs: unknown
) => {
  const gameMode = Number.isInteger(gameModeId)
    ? gameModes[gameModeId as number]
    : undefined;

  if (!gameMode) {
    return `The gameModeId field must be one of: ${Object.keys(gameModes).join(", ")}`;
  }

  // Rezultat časovnega izziva izračuna in shrani strežnik
  if (gameMode.serverOnly) {
    return `The result for game mode ${gameModeId} is saved by the server when the game ends`;
  }

  if (!isCount(score, gameMode.maxScore)) {
    return `The score field must be an integer between 0 and ${gameMode.maxScore}`;
  }

  if (!isCount(correctAnswers, gameMode.maxCorrectAnswers)) {
    return `The correctAnswers field must be an integer between 0 and ${gameMode.maxCorrectAnswers}`;
  }

  if (!isCount(durationMs, MAX_DURATION_MS)) {
    return "The durationMs field must be a non-negative integer in milliseconds";
  }

  return null;
};

export const resultsRouter = Router();

// Shrani rezultat končane igre. Uporabnik je vedno tisti iz žetona, ne iz telesa zahteve.
resultsRouter.post("/", requireAuth, async (req, res) => {
  const {
    gameModeId,
    score,
    correctAnswers,
    durationMs,
    difficulty = "medium",
  } = (req.body ?? {}) as Record<string, unknown>;

  if (!isDifficulty(difficulty)) {
    res.status(400).json({
      error: "Difficulty must be easy, medium or hard",
    });
    return;
  }

  const error = resultError(
    gameModeId,
    score,
    correctAnswers,
    durationMs
  );

  if (error) {
    res.status(400).json({ error });
    return;
  }

  try {
    const [result] = await db
      .insert(gameResults)
      .values({
        userId: res.locals.userId,
        gameMode: gameModes[gameModeId as number].mode,
        difficulty,
        score: score as number,
        correctAnswers: correctAnswers as number,
        durationMs: durationMs as number,
      })
      .returning();

    res.status(201).json({
      id: result.id,
      gameModeId,
      difficulty: result.difficulty,
      score: result.score,
      correctAnswers: result.correctAnswers,
      durationMs: result.durationMs,
      createdAt: result.createdAt,
    });
  } catch (error) {
    // Žeton je veljaven, uporabnika pa medtem ni več v bazi
    const { code } = ((error as Error).cause ?? {}) as {
      code?: string;
    };

    if (code === "23503") {
      res.status(401).json({
        error: "Authentication is required",
      });
      return;
    }

    throw error;
  }
});
import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { Router } from "express";
import { optionalAuth, requireAuth } from "../auth.js";
import { db } from "../db/index.js";
import { englishContents, type GameResult, type NewGameResult } from "../db/schema.js";
import { BUILD_A_SENTENCE_TOPIC } from "../db/seedEnglishContents.js";
import { isDifficulty, type Difficulty } from "../difficulty.js";
import { BUILD_A_SENTENCE_GAME_MODE_ID, gameModes } from "../gameModes.js";
import { MAX_POINTS } from "../scoring.js";
import {
  acceptedSentences,
  isWordOrder,
  matchingSentence,
  sentenceContentError,
  shuffle,
  shuffledWords,
} from "../sentences.js";
import { insertGameResult, type LocationGameOptions } from "./locationGame.js";

const SENTENCES_PER_GAME = 10;
const GAME_TTL_MS = 30 * 60 * 1000;
// Največja vrednost stolpca integer v PostgreSQL
const MAX_DURATION_MS = 2_147_483_647;

type Round = {
  // Premešane besede, kot jih je dobil igralec; odgovor so indeksi v ta seznam
  words: string[];
  // Vsi pravilni vrstni redi z ločili, razkriti šele po oddanem odgovoru
  sentences: string[];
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

// Zaledje igre Build a sentence; tema določa povedi, preizkus uporabi svojo
export function createBuildSentenceRouter(
  topic: string = BUILD_A_SENTENCE_TOPIC,
  { now = Date.now, saveResult = insertGameResult }: LocationGameOptions = {},
) {
  const router = Router();
  const gameModeId = BUILD_A_SENTENCE_GAME_MODE_ID;
  const { mode } = gameModes[gameModeId];

  const activeGames = new Map<string, ActiveGame>();
  // Začasni identifikator povedi kaže na igro, v kateri je bila poved izbrana
  const activeSentences = new Map<string, string>();

  // Odstranjevanje poteklih iger, igre s shranjevanjem v teku ostanejo
  const removeExpiredGames = (currentTime: number) => {
    for (const [gameId, game] of activeGames) {
      if (game.expiresAt <= currentTime && !game.saving) {
        activeGames.delete(gameId);
        for (const sentenceId of game.rounds.keys()) {
          activeSentences.delete(sentenceId);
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

  // Začetek igre z naključnimi povedmi s premešanimi besedami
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
          english: englishContents.english,
          acceptedOrders: englishContents.acceptedOrders,
        })
        .from(englishContents)
        .where(and(eq(englishContents.type, "sentence"), eq(englishContents.topic, topic)));

      // Neveljavne povedi in povedi, ki jih ni mogoče premešati brez razkritja odgovora, izpustimo
      const rounds: Round[] = [];
      for (const row of shuffle(rows)) {
        if (rounds.length === SENTENCES_PER_GAME) {
          break;
        }
        if (sentenceContentError(row.english, row.acceptedOrders)) {
          continue;
        }
        const sentences = acceptedSentences(row.english, row.acceptedOrders);
        const words = shuffledWords(sentences);
        if (words) {
          rounds.push({ words, sentences });
        }
      }

      if (rounds.length < SENTENCES_PER_GAME) {
        res.status(503).json({
          error: "There are not enough sentences in the database for this game",
        });
        return;
      }

      const gameId = randomUUID();
      const publicSentences = rounds.map(({ words }) => ({ id: randomUUID(), words }));

      activeGames.set(gameId, {
        userId: res.locals.userId ?? null,
        difficulty,
        startedAt,
        expiresAt: startedAt + GAME_TTL_MS,
        rounds: new Map(publicSentences.map(({ id }, index) => [id, rounds[index]])),
      });
      for (const { id } of publicSentences) {
        activeSentences.set(id, gameId);
      }

      res.json({ gameId, difficulty, sentences: publicSentences });

    } catch (error) {
      next(error);
    }
  });

  // Preverjanje vrstnega reda besed in izračun točk
  router.post("/check", optionalAuth, (req, res) => {
    const { sentenceId, answer, difficulty } = (req.body ?? {}) as Record<string, unknown>;

    if (typeof sentenceId !== "string" || !Array.isArray(answer)) {
      res.status(400).json({
        error: "The request body must contain sentenceId and answer as a list of word indices",
      });
      return;
    }

    if (difficulty !== undefined && !isDifficulty(difficulty)) {
      res.status(400).json({
        error: "Difficulty must be easy, medium or hard",
      });
      return;
    }

    const gameId = activeSentences.get(sentenceId);
    const game = gameId ? activeGames.get(gameId) : undefined;
    const round = game?.rounds.get(sentenceId);

    if (!game || !round || game.expiresAt <= now()) {
      res.status(404).json({
        error: "The sentence does not exist or has expired",
      });
      return;
    }

    if (game.userId !== null && game.userId !== res.locals.userId) {
      res.status(403).json({
        error: "This game belongs to another user",
      });
      return;
    }

    if (difficulty !== undefined && difficulty !== game.difficulty) {
      res.status(400).json({
        error: "The difficulty does not match the game difficulty",
      });
      return;
    }

    if (round.points !== undefined || game.saving || game.result) {
      res.status(409).json({
        error: "The answer has already been submitted",
      });
      return;
    }

    if (!isWordOrder(answer, round.words.length)) {
      res.status(400).json({
        error: `The answer field must contain each index from 0 to ${round.words.length - 1} exactly once`,
      });
      return;
    }

    const submittedWords = answer.map((index) => round.words[index]);
    const match = matchingSentence(round.sentences, submittedWords);
    round.isCorrect = match !== undefined;
    round.points = round.isCorrect ? MAX_POINTS : 0;

    res.json({
      isCorrect: round.isCorrect,
      points: round.points,
      submittedWords,
      correctSentence: match ?? round.sentences[0],
      acceptedSentences: round.sentences,
    });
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
          error: "This game belongs to another user",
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
          error: "The game is not finished yet. Answer all sentences.",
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
            game.expiresAt = Math.max(game.expiresAt, now() + GAME_TTL_MS);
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

export const buildSentenceRouter = createBuildSentenceRouter();

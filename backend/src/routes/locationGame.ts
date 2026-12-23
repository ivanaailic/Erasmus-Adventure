import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { Router } from "express";
import { db } from "../db/index.js";
import { englishContents, questions } from "../db/schema.js";
import { isDifficulty } from "../difficulty.js";
import { getLocationRadius } from "../locationRadii.js";
import { isLngLat, scoreAnswer } from "../scoring.js";

const QUESTIONS_PER_GAME = 10;
const QUESTION_TTL_MS = 30 * 60 * 1000;

// Skupna implementacija zaledja geografskih iger, tema določa opise posamezne igre
export function createLocationGameRouter(topic: string) {
  const router = Router();

  // Začasni identifikatorji vprašanj posamezne igre
  const activeQuestions = new Map<
    string,
    { contentId: string; expiresAt: number }
  >();

  // Pridobivanje naključnih angleških opisov krajev
  router.get("/", async (_req, res, next) => {
    try {
      const now = Date.now();

      // Odstranjevanje poteklih vprašanj
      for (const [id, question] of activeQuestions) {
        if (question.expiresAt <= now) {
          activeQuestions.delete(id);
        }
      }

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

      // Ustvarjanje začasnih identifikatorjev
      const publicQuestions = rows.map((row) => {
        const id = randomUUID();

        activeQuestions.set(id, {
          contentId: row.id,
          expiresAt: now + QUESTION_TTL_MS,
        });

        return {
          id,
          prompt: row.prompt,
        };
      });

      res.json(publicQuestions);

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
        difficulty = "medium",
      } = (req.body ?? {}) as Record<string, unknown>;

      // Preverjanje identifikatorja in koordinat
      if (typeof questionId !== "string" || !isLngLat(answer)) {
        res.status(400).json({
          error: "Telo zahteve mora vsebovati questionId in answer z lng in lat",
        });
        return;
      }

      // Preverjanje težavnosti
      if (!isDifficulty(difficulty)) {
        res.status(400).json({
          error: "Težavnost mora biti easy, medium ali hard",
        });
        return;
      }

      // Iskanje začasnega identifikatorja
      const activeQuestion = activeQuestions.get(questionId);

      if (!activeQuestion || activeQuestion.expiresAt <= Date.now()) {
        activeQuestions.delete(questionId);

        res.status(404).json({
          error: "Vprašanje ne obstaja ali je poteklo",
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
            eq(englishContents.id, activeQuestion.contentId),
            eq(englishContents.type, "place_description")
          )
        );

      if (!question) {
        res.status(404).json({
          error: "Vprašanje ne obstaja",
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
        difficulty
      );

      // Preprečevanje ponovne oddaje istega odgovora
      if (!activeQuestions.delete(questionId)) {
        res.status(409).json({
          error: "Odgovor je bil že oddan",
        });
        return;
      }

      res.json({
        correctAnswer,
        ...score,
      });

    } catch (error) {
      next(error);
    }
  });

  return router;
}
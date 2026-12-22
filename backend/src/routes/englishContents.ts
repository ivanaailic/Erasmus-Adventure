import { Router } from "express";
import { and, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { englishContents, questions } from "../db/schema.js";

export const englishContentsRouter = Router();

// Pridobivanje angleških učnih vsebin
englishContentsRouter.get("/", async (req, res, next) => {
  try {
    const { type, topic } = req.query;

    // Preverjanje vrste vsebine
    if (
      type !== undefined &&
      type !== "expression" &&
      type !== "place_description"
    ) {
      res.status(400).json({ error: "Neveljavna vrsta vsebine" });
      return;
    }

    // Preverjanje teme
    if (topic !== undefined && typeof topic !== "string") {
      res.status(400).json({ error: "Neveljavna tema" });
      return;
    }

    // Pridobivanje vsebin in povezanih geografskih podatkov
    const contents = await db
      .select({
        id: englishContents.id,
        type: englishContents.type,
        topic: englishContents.topic,
        english: englishContents.english,
        slovenian: englishContents.slovenian,
        questionId: englishContents.questionId,
        lat: questions.lat,
        lng: questions.lng,
        country: questions.country,
      })
      .from(englishContents)
      .leftJoin(
        questions,
        eq(englishContents.questionId, questions.id)
      )
      .where(
        and(
          type ? eq(englishContents.type, type) : undefined,
          topic ? eq(englishContents.topic, topic) : undefined
        )
      )
      .orderBy(englishContents.id);

    res.json(contents);

  } catch (error) {
    next(error);
  }
});
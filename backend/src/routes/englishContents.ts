import { Router } from "express";
import { and, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { englishContents } from "../db/schema.js";

export const englishContentsRouter = Router();

// Pridobivanje angleških učnih izrazov
englishContentsRouter.get("/", async (req, res, next) => {
  try {
    const { type, topic } = req.query;

    // Geografski opisi so dostopni prek endpointov posameznih iger
    if (type !== undefined && type !== "expression") {
      res.status(400).json({
        error: "Only English expressions are available through this endpoint",
      });
      return;
    }

    // Preverjanje teme
    if (topic !== undefined && typeof topic !== "string") {
      res.status(400).json({
        error: "Invalid topic",
      });
      return;
    }

    // Pridobivanje izrazov brez geografskih podatkov
    const contents = await db
      .select({
        id: englishContents.id,
        type: englishContents.type,
        topic: englishContents.topic,
        english: englishContents.english,
        slovenian: englishContents.slovenian,
      })
      .from(englishContents)
      .where(
        and(
          eq(englishContents.type, "expression"),
          topic ? eq(englishContents.topic, topic) : undefined
        )
      )
      .orderBy(englishContents.id);

    res.json(contents);

  } catch (error) {
    next(error);
  }
});
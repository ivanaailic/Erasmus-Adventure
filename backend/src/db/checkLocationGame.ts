import { randomUUID } from "node:crypto";
import type { AddressInfo } from "node:net";
import { and, eq, inArray } from "drizzle-orm";
import express, { type ErrorRequestHandler } from "express";
import { db, pool } from "./index.js";
import { englishContents, gameResults, questions, users, type NewGameResult } from "./schema.js";
import { LISTEN_AND_FIND_TOPIC, READ_AND_LOCATE_TOPIC } from "./seedEnglishContents.js";
import type { Difficulty } from "../difficulty.js";
import { gameModes, LISTEN_AND_FIND_GAME_MODE_ID, READ_AND_LOCATE_GAME_MODE_ID } from "../gameModes.js";
import { getLocationRadius } from "../locationRadii.js";
import { authRouter } from "../routes/auth.js";
import { leaderboardRouter } from "../routes/leaderboard.js";
import { createLocationGameRouter, insertGameResult } from "../routes/locationGame.js";
import { profileRouter } from "../routes/profile.js";
import { resultsRouter } from "../routes/results.js";
import { scoreAnswer, type LngLat } from "../scoring.js";

// Preizkus iger Listen and find in Read and locate z rezultati, lestvico in profilom.
// Potrebuje bazo z migracijami in seedom. API zažene sam na naključnih vratih,
// da lahko premika uro iger in simulira napake pri pisanju v bazo.
// Ustvari tri testne uporabnike, ki jih na koncu izbriše skupaj z njihovimi rezultati.

let failures = 0;
const check = (condition: unknown, description: string) => {
  console.log(`${condition ? "OK  " : "NAPAKA"} ${description}`);
  if (!condition) {
    failures++;
  }
};

let clock = Date.now();
let failingSaves = 0;
let saveDelayMs = 0;
const saveResult = async (values: NewGameResult) => {
  if (saveDelayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, saveDelayMs));
  }
  if (failingSaves > 0) {
    failingSaves--;
    throw new Error("Simulirana napaka pri pisanju v bazo");
  }
  return insertGameResult(values);
};
const options = { now: () => clock, saveResult };

const app = express();
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/results", resultsRouter);
app.use("/api/leaderboard", leaderboardRouter);
app.use("/api/profile", profileRouter);
app.use("/api/listen-and-find", createLocationGameRouter(LISTEN_AND_FIND_TOPIC, LISTEN_AND_FIND_GAME_MODE_ID, options));
app.use("/api/read-and-locate", createLocationGameRouter(READ_AND_LOCATE_TOPIC, READ_AND_LOCATE_GAME_MODE_ID, options));
const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = error.status ?? 500;
  res.status(status).json({ error: status >= 500 ? "Napaka na strežniku" : error.message });
};
app.use(handleError);

const server = app.listen(0);
await new Promise((resolve) => server.once("listening", resolve));
const API_URL = `http://localhost:${(server.address() as AddressInfo).port}/api`;

const request = async (method: string, path: string, token?: string, body?: unknown) => {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
};

const register = async () => {
  const name = `preizkus_${randomUUID().slice(0, 8)}`;
  const { status, body } = await request("POST", "/auth/register", undefined, {
    email: `${name}@primer.si`,
    username: name,
    password: "dolgogeslo123",
  });
  if (status !== 201) {
    throw new Error(`Registracija ni uspela (${status}): ${JSON.stringify(body)}`);
  }
  return { token: body.token as string, id: body.user.id as string, username: name };
};

type Game = { gameId: string; difficulty: Difficulty; questions: { id: string; prompt: string }[] };

// Pravilni odgovor za preizkus poiščemo v bazi po besedilu opisa
const correctAnswerFor = async (topic: string, prompt: string) => {
  const [row] = await db
    .select({ questionId: questions.id, lng: questions.lng, lat: questions.lat })
    .from(englishContents)
    .innerJoin(questions, eq(englishContents.questionId, questions.id))
    .where(and(eq(englishContents.topic, topic), eq(englishContents.english, prompt)));
  return row;
};

const FAR_AWAY = { lng: -170, lat: -60 };

// Mešani odgovori: pravilen, približno 65 km stran in zelo daleč
const answerFor = (index: number, correct: LngLat): LngLat =>
  index % 3 === 0 ? correct : index % 3 === 1 ? { lng: correct.lng, lat: correct.lat + 0.6 } : FAR_AWAY;

// Odgovori na vprašanja od first do last (brez last) in vrne pričakovane točke po pravilu strežnika
const answerQuestions = async (path: string, topic: string, game: Game, first: number, last: number) => {
  let score = 0;
  let correctAnswers = 0;
  let matches = true;
  for (let index = first; index < last; index++) {
    const question = game.questions[index];
    const correct = await correctAnswerFor(topic, question.prompt);
    const answer = answerFor(index, correct);
    const expected = scoreAnswer(answer, correct, getLocationRadius(correct.questionId), game.difficulty);
    const { status, body } = await request("POST", `${path}/check`, undefined, {
      questionId: question.id,
      answer,
      difficulty: game.difficulty,
    });
    matches &&= status === 200 && body.points === expected.points && body.correctness === expected.correctness;
    score += expected.points;
    correctAnswers += Number(expected.correctness === "yes");
  }
  return { score, correctAnswers, matches };
};

const resultCount = (userId: string, gameModeId: number) =>
  db.$count(gameResults, and(eq(gameResults.userId, userId), eq(gameResults.gameMode, gameModes[gameModeId].mode)));

const modes = [
  { name: "Listen and find", path: "/listen-and-find", topic: LISTEN_AND_FIND_TOPIC, gameModeId: LISTEN_AND_FIND_GAME_MODE_ID },
  { name: "Read and locate", path: "/read-and-locate", topic: READ_AND_LOCATE_TOPIC, gameModeId: READ_AND_LOCATE_GAME_MODE_ID },
];

const createdUsers: string[] = [];

try {
  const alice = await register();
  const bob = await register();
  const carol = await register();
  createdUsers.push(alice.id, bob.id, carol.id);
  const expectedBest = new Map<number, number>();

  for (const { name, path, topic, gameModeId } of modes) {
    const start = async (token?: string, difficulty: Difficulty = "medium") => {
      const { status, body } = await request("GET", `${path}?difficulty=${difficulty}`, token);
      if (status !== 200) {
        throw new Error(`Začetek igre ni uspel (${status}): ${JSON.stringify(body)}`);
      }
      return body as Game;
    };
    const finish = (gameId: string, token?: string, durationMs = 60_000) =>
      request("POST", `${path}/finish`, token, { gameId, durationMs });

    console.log(`\n— ${name}: začetek igre in težavnost`);
    check((await request("GET", `${path}?difficulty=extreme`)).status === 400, "neveljavna težavnost ob začetku vrne 400");
    const game = await start(alice.token, "hard");
    check(game.gameId && game.difficulty === "hard", "igra vrne gameId in shranjeno težavnost");
    check(game.questions.length === 10, `igra ima ${game.questions.length} vprašanj`);
    check(
      game.questions.every((question) => !("lng" in question) && !("lat" in question)),
      "vprašanja ne razkrijejo pravilnega odgovora",
    );
    const firstQuestion = game.questions[0];
    const firstCorrect = await correctAnswerFor(topic, firstQuestion.prompt);
    check(
      (await request("POST", `${path}/check`, undefined, { questionId: firstQuestion.id, answer: firstCorrect, difficulty: "x" }))
        .status === 400,
      "neveljavna težavnost pri odgovoru vrne 400",
    );
    check(
      (await request("POST", `${path}/check`, undefined, { questionId: firstQuestion.id, answer: firstCorrect, difficulty: "easy" }))
        .status === 400,
      "težavnost, ki se ne ujema z igro, vrne 400",
    );

    console.log(`\n— ${name}: nedokončana in dokončana igra`);
    const partial = await answerQuestions(path, topic, game, 0, 9);
    check(partial.matches, "točke posameznih odgovorov izračuna strežnik s težavnostjo igre");
    const incomplete = await finish(game.gameId, alice.token);
    check(incomplete.status === 400, "zaključek nedokončane igre vrne 400");
    check((await resultCount(alice.id, gameModeId)) === 0, "nedokončana igra se ne shrani");
    const rest = await answerQuestions(path, topic, game, 9, 10);
    const expectedScore = partial.score + rest.score;
    const expectedCorrect = partial.correctAnswers + rest.correctAnswers;
    const lastQuestion = game.questions[9];
    check(
      (await request("POST", `${path}/check`, undefined, { questionId: lastQuestion.id, answer: FAR_AWAY })).status === 409,
      "ponovna oddaja istega odgovora vrne 409",
    );

    console.log(`\n— ${name}: prijava in lastništvo`);
    check((await finish(game.gameId)).status === 401, "zaključek brez žetona vrne 401");
    check((await finish(game.gameId, bob.token)).status === 403, "drug uporabnik ne more zaključiti igre (403)");
    check(
      (await request("POST", "/results", alice.token, { gameModeId, score: 10000, correctAnswers: 10, durationMs: 1 })).status ===
        400,
      `POST /results zavrne način ${gameModeId}, rezultat shrani strežnik`,
    );

    console.log(`\n— ${name}: rezultat izračuna strežnik`);
    clock += 90_000;
    const finished = await finish(game.gameId, alice.token, 10 * 60 * 60 * 1000);
    check(finished.status === 201, "zaključek dokončane igre vrne 201");
    check(
      finished.body.score === expectedScore && finished.body.correctAnswers === expectedCorrect,
      `točke ${finished.body.score} in pravilni ${finished.body.correctAnswers} izračuna strežnik (pričakovano ${expectedScore} in ${expectedCorrect})`,
    );
    check(finished.body.gameModeId === gameModeId && finished.body.difficulty === "hard", "rezultat ima način igre in težavnost ob začetku");
    check(finished.body.durationMs === 90_000, `čas je omejen s časom od začetka igre (${finished.body.durationMs} ms)`);
    expectedBest.set(gameModeId, expectedScore);

    console.log(`\n— ${name}: ponovljeni in sočasni zaključki`);
    const repeated = await finish(game.gameId, alice.token);
    check(repeated.status === 200 && repeated.body.id === finished.body.id, "ponovljen zaključek vrne isti rezultat (200)");
    check((await resultCount(alice.id, gameModeId)) === 1, "rezultat je shranjen samo enkrat");

    const concurrentGame = await start(alice.token);
    await answerQuestions(path, topic, concurrentGame, 0, 10);
    saveDelayMs = 100;
    const concurrent = await Promise.all([1, 2, 3].map(() => finish(concurrentGame.gameId, alice.token)));
    saveDelayMs = 0;
    check(
      concurrent.filter(({ status }) => status === 201).length === 1 &&
        concurrent.filter(({ status }) => status === 200).length === 2,
      `sočasni zaključki: en 201 in dva 200 (${concurrent.map(({ status }) => status).join(", ")})`,
    );
    check(new Set(concurrent.map(({ body }) => body.id)).size === 1, "sočasni zaključki vrnejo isti rezultat");
    check((await resultCount(alice.id, gameModeId)) === 2, "sočasni zaključki shranijo en rezultat");

    console.log(`\n— ${name}: napaka pri pisanju v bazo`);
    const failedGame = await start(alice.token);
    await answerQuestions(path, topic, failedGame, 0, 10);
    failingSaves = 1;
    const failed = await finish(failedGame.gameId, alice.token);
    check(failed.status === 500, "napaka baze vrne 500");
    check((await resultCount(alice.id, gameModeId)) === 2, "ob napaki baze se rezultat ne shrani");
    const retried = await finish(failedGame.gameId, alice.token);
    check(retried.status === 201, "po napaki baze igra ostane in ponovni zaključek uspe (201)");
    const retriedAgain = await finish(failedGame.gameId, alice.token);
    check(retriedAgain.status === 200 && retriedAgain.body.id === retried.body.id, "nadaljnji ponovni zaključek vrne isti rezultat");
    check((await resultCount(alice.id, gameModeId)) === 3, "ponovljeni zaključki po napaki ne podvojijo rezultata");

    console.log(`\n— ${name}: gost`);
    const guestGame = await start();
    await answerQuestions(path, topic, guestGame, 0, 10);
    failingSaves = 1;
    check((await finish(guestGame.gameId, carol.token)).status === 500, "neuspel zaključek gostove igre vrne 500");
    const guestFinished = await finish(guestGame.gameId, bob.token);
    check(guestFinished.status === 201, "po neuspelem zaključku lahko gostovo igro zaključi drug prijavljen igralec");
    check((await finish(guestGame.gameId, carol.token)).status === 403, "po shranjenem rezultatu igra pripada temu igralcu (403)");
    check(
      (await resultCount(bob.id, gameModeId)) === 1 && (await resultCount(carol.id, gameModeId)) === 0,
      "rezultat gostove igre pripada igralcu, ki jo je zaključil",
    );

    console.log(`\n— ${name}: potekle igre`);
    const expiringGame = await start(alice.token);
    await answerQuestions(path, topic, expiringGame, 0, 10);
    const unansweredGame = await start(alice.token);
    clock += 31 * 60 * 1000;
    check((await finish(expiringGame.gameId, alice.token)).status === 404, "zaključek potekle igre vrne 404");
    const lateAnswer = await correctAnswerFor(topic, unansweredGame.questions[0].prompt);
    check(
      (await request("POST", `${path}/check`, undefined, { questionId: unansweredGame.questions[0].id, answer: lateAnswer })).status ===
        404,
      "odgovor na poteklo vprašanje vrne 404",
    );
    check((await finish(randomUUID(), alice.token)).status === 404, "neznana igra vrne 404");
    check((await resultCount(alice.id, gameModeId)) === 3, "potekla igra se ne shrani");
  }

  console.log("\n— Lestvica in profil");
  for (const { name, gameModeId } of modes) {
    const leaderboard = await request("GET", `/leaderboard?gameModeId=${gameModeId}&period=all-time&difficulty=hard`);
    const entry = leaderboard.body.find((row: { name: string }) => row.name === alice.username);
    check(
      leaderboard.status === 200 && entry?.score === expectedBest.get(gameModeId),
      `${name}: lestvica vsebuje rezultat igralca (${entry?.score})`,
    );
    const weekly = await request("GET", `/leaderboard?gameModeId=${gameModeId}&period=weekly&difficulty=hard`);
    check(weekly.body.some((row: { name: string }) => row.name === alice.username), `${name}: tedenska lestvica vsebuje rezultat`);
  }

  const profileModes = await request("GET", "/profile/game-modes", alice.token);
  const profileMode = (id: number) => profileModes.body.gameModes.find((mode: { gameModeId: number }) => mode.gameModeId === id);
  check(
    profileMode(LISTEN_AND_FIND_GAME_MODE_ID)?.name === "Poslušaj in poišči" &&
      profileMode(LISTEN_AND_FIND_GAME_MODE_ID)?.gamesPlayed === 3 &&
      profileMode(LISTEN_AND_FIND_GAME_MODE_ID)?.maxScore === 10000,
    "profil: Poslušaj in poišči ima 3 igre in največ 10000 točk",
  );
  check(
    profileMode(READ_AND_LOCATE_GAME_MODE_ID)?.name === "Preberi in poišči" &&
      profileMode(READ_AND_LOCATE_GAME_MODE_ID)?.gamesPlayed === 3,
    "profil: Preberi in poišči ima 3 igre",
  );
  const history = await request("GET", "/profile/games?pageSize=50", alice.token);
  const historyModes = new Set(history.body.games.map((game: { gameModeId: number }) => game.gameModeId));
  check(
    history.body.pagination.totalItems === 6 &&
      historyModes.has(LISTEN_AND_FIND_GAME_MODE_ID) &&
      historyModes.has(READ_AND_LOCATE_GAME_MODE_ID),
    "profil: zgodovina vsebuje igre obeh novih načinov",
  );
  const stats = await request("GET", "/profile/stats", alice.token);
  check(stats.body.gamesPlayed === 6, "profil: skupna statistika šteje igre novih načinov");
} catch (error) {
  failures++;
  console.error("\nPreizkus se je ustavil zaradi napake:", error);
} finally {
  if (createdUsers.length > 0) {
    await db.delete(users).where(inArray(users.id, createdUsers));
  }
  server.close();
  await pool.end();
}

console.log(failures === 0 ? "\nVsi preizkusi so uspeli." : `\nNeuspelih preizkusov: ${failures}`);
process.exit(failures === 0 ? 0 : 1);

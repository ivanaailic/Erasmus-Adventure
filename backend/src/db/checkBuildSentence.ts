import { randomUUID } from "node:crypto";
import type { AddressInfo } from "node:net";
import { and, eq, inArray } from "drizzle-orm";
import express, { type ErrorRequestHandler } from "express";
import { db, pool } from "./index.js";
import { englishContents, gameResults, users, type NewGameResult } from "./schema.js";
import { BUILD_A_SENTENCE_TOPIC } from "./seedEnglishContents.js";
import type { Difficulty } from "../difficulty.js";
import { BUILD_A_SENTENCE_GAME_MODE_ID, gameModes } from "../gameModes.js";
import { authRouter } from "../routes/auth.js";
import { createBuildSentenceRouter } from "../routes/buildSentence.js";
import { englishContentsRouter } from "../routes/englishContents.js";
import { leaderboardRouter } from "../routes/leaderboard.js";
import { insertGameResult } from "../routes/locationGame.js";
import { profileRouter } from "../routes/profile.js";
import { resultsRouter } from "../routes/results.js";
import { MAX_POINTS } from "../scoring.js";
import {
  acceptedSentences,
  comparableWords,
  isWordOrder,
  matchingSentence,
  sentenceContentError,
  sentenceWords,
  shuffledWords,
} from "../sentences.js";

// Preizkus igre Build a sentence z rezultati, lestvico in profilom.
// Potrebuje bazo z migracijami. Povedi za preizkus vnese pod svojo temo, zato ni odvisen od vsebine v seedu.
// API zažene sam na naključnih vratih, da lahko premika uro igre in simulira napake pri pisanju v bazo.
// Na koncu izbriše testne povedi ter testne uporabnike z njihovimi rezultati.

let failures = 0;
const check = (condition: unknown, description: string) => {
  console.log(`${condition ? "OK  " : "NAPAKA"} ${description}`);
  if (!condition) {
    failures++;
  }
};

const TEST_TOPIC = `preizkus_${randomUUID().slice(0, 8)}`;
const EMPTY_TOPIC = `${TEST_TOPIC}_prazna`;

const TEST_SENTENCES: [string, string[]][] = [
  ["The Danube flows through ten European countries.", []],
  ["In 1986, Reagan and Gorbachev met in Reykjavik.", ["Reagan and Gorbachev met in Reykjavik in 1986."]],
  ["Erasmus students often study abroad for one semester.", ["Erasmus students often study for one semester abroad."]],
  ["The EU has twenty-seven member states.", []],
  ["I'd like to visit the capital of Portugal.", []],
  ["The river that flows through the city is the Vltava.", []],
  ["Every summer, thousands of tourists visit the Croatian coast.", ["Thousands of tourists visit the Croatian coast every summer."]],
  ["Reykjavik is the northernmost capital in the world.", ["The northernmost capital in the world is Reykjavik."]],
  ["Ljubljana is the capital of Slovenia.", ["The capital of Slovenia is Ljubljana."]],
  ["Many students learn a new language during their exchange.", ["During their exchange, many students learn a new language."]],
  ["Students in Bologna can visit the oldest university in Europe.", []],
  ["Mount Etna is the highest active volcano in Europe.", ["The highest active volcano in Europe is Mount Etna."]],
];

console.log("— Besede, ločila in velike črke");
check(
  sentenceWords("In 1986, Reagan met Gorbachev in Reykjavik.").join("|") === "In|1986|Reagan|met|Gorbachev|in|Reykjavik",
  "ločila na začetku in koncu besed se odstranijo",
);
check(
  sentenceWords("I'd say the country's twenty-seven states have 1,000 towns – roughly.").join("|") ===
    "I'd|say|the|country's|twenty-seven|states|have|1,000|towns|roughly",
  "opuščaj, vezaj in vejica znotraj besede ostanejo, samostojna ločila se izpustijo",
);
check(
  comparableWords(sentenceWords("The capital,  of SLOVENIA!")) === comparableWords(sentenceWords("the capital of slovenia")),
  "primerjava ne upošteva ločil, presledkov ter velikih in malih črk",
);
check(sentenceContentError("Ljubljana is the capital of Slovenia.", ["The capital of Slovenia is Ljubljana."]) === null, "veljavna poved z drugim vrstnim redom");
check(sentenceContentError("Ljubljana is the capital of Slovenia.", ["Ljubljana is the capital of Croatia."]) !== null, "vrstni red z drugimi besedami je napaka v vsebini");
check(sentenceContentError("The capital is the city.", ["The capital is city the."]) === null, "ponovljene besede se štejejo po številu ponovitev");
check(sentenceContentError("The capital is the city.", ["The capital is city."]) !== null, "vrstni red z manjkajočo ponovljeno besedo je napaka v vsebini");
check(sentenceContentError("Rome is old.", ["Rome is old!"]) !== null, "vrstni red, ki se od povedi razlikuje samo po ločilih, je napaka v vsebini");
check(sentenceContentError("Yes, yes.", []) !== null, "poved z eno samo različno besedo je napaka v vsebini");

const isCorrectOrder = (sentences: string[], words: string[]) => matchingSentence(sentences, words) !== undefined;
const fewOrders = ["Rome is old.", "Is Rome old?"];
check(
  Array.from({ length: 500 }, () => shuffledWords(fewOrders)).every((words) => words !== null && !isCorrectOrder(fewOrders, words)),
  "premešane besede se nikoli ne ujemajo s pravilnim vrstnim redom (500 poskusov)",
);
check(shuffledWords(["Paris, Rome.", "Rome, Paris."]) === null, "poved, pri kateri je vsak vrstni red pravilen, vrne null in se mešanje ustavi");
const display = (sentences: string[]) => shuffledWords(sentences) ?? [];
check(display(["The EU has members."]).includes("the") && !display(["The EU has members."]).includes("The"), "velika začetnica prve besede se ne pokaže");
check(display(["The EU has members."]).includes("EU"), "kratice ostanejo z velikimi črkami");
check(display(["I'd like to visit Rome."]).includes("I'd"), "beseda I ostane z veliko začetnico");
check(
  display(["Ljubljana is the capital of Slovenia.", "The capital of Slovenia is Ljubljana."]).includes("Ljubljana"),
  "ime, ki je v drugem vrstnem redu sredi povedi, ostane z veliko začetnico",
);
check(
  display(["In 1986, they met in Reykjavik."]).filter((word) => word === "in").length === 2,
  "ponovljena beseda ima v premešanih besedah obe ponovitvi",
);
check(isWordOrder([2, 0, 1], 3) && !isWordOrder([0, 1], 3) && !isWordOrder([0, 0, 1], 3), "odgovor mora vsebovati vsak indeks natanko enkrat");
check(!isWordOrder([0, 1, 3], 3) && !isWordOrder([0, 1, -1], 3) && !isWordOrder([0, 1, 1.5], 3) && !isWordOrder("012", 3), "indeksi izven obsega in neštevilski odgovori so neveljavni");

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
app.use("/api/english-contents", englishContentsRouter);
app.use("/api/build-a-sentence", createBuildSentenceRouter(TEST_TOPIC, options));
app.use("/api/build-a-sentence-empty", createBuildSentenceRouter(EMPTY_TOPIC, options));
const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = error.status ?? 500;
  res.status(status).json({ error: status >= 500 ? "Napaka na strežniku" : error.message });
};
app.use(handleError);

const server = app.listen(0);
await new Promise((resolve) => server.once("listening", resolve));
const API_URL = `http://localhost:${(server.address() as AddressInfo).port}/api`;
const PATH = "/build-a-sentence";
const gameModeId = BUILD_A_SENTENCE_GAME_MODE_ID;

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
  return { status: response.status, body: text ? JSON.parse(text) : null, text };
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

type Sentence = { id: string; words: string[] };
type Game = { gameId: string; difficulty: Difficulty; sentences: Sentence[] };

const sortedKey = (words: string[]) => comparableWords([...words].sort((a, b) => a.localeCompare(b)));

// Pravilne povedi za preizkus poiščemo po premešanih besedah, ki jih je vrnil API
const sentencesFor = (words: string[]) => {
  const found = TEST_SENTENCES.find(([english]) => sortedKey(sentenceWords(english)) === sortedKey(words));
  if (!found) {
    throw new Error(`Ni testne povedi za besede: ${words.join(" ")}`);
  }
  return acceptedSentences(...found);
};

// Indeksi premešanih besed v vrstnem redu povedi; fromEnd pri ponovljenih besedah izbere drugo ponovitev
const indicesFor = (words: string[], sentence: string, fromEnd = false) => {
  const used = new Set<number>();
  const order = fromEnd ? [...words.keys()].reverse() : [...words.keys()];
  return sentenceWords(sentence).map((target) => {
    const index = order.find((candidate) => !used.has(candidate) && words[candidate].toLowerCase() === target.toLowerCase());
    if (index === undefined) {
      throw new Error(`Beseda ${target} manjka med premešanimi besedami`);
    }
    used.add(index);
    return index;
  });
};

// Napačen vrstni red: obrnjena poved, ki ni med pravilnimi
const wrongIndicesFor = (words: string[], sentences: string[]) => {
  const indices = indicesFor(words, sentences[0]).reverse();
  if (isCorrectOrder(sentences, indices.map((index) => words[index]))) {
    throw new Error("Obrnjena poved je pravilna, izberi drugo testno poved");
  }
  return indices;
};

// Odgovori na povedi od first do last (brez last): vsaka tretja napačna, ostale izmenično osnovna in drug vrstni red
const answerSentences = async (game: Game, first: number, last: number, token?: string) => {
  let score = 0;
  let correctAnswers = 0;
  let matches = true;
  for (let index = first; index < last; index++) {
    const { id, words } = game.sentences[index];
    const sentences = sentencesFor(words);
    const isCorrect = index % 3 !== 2;
    const target = sentences[index % 2 === 1 ? sentences.length - 1 : 0];
    const answer = isCorrect ? indicesFor(words, target) : wrongIndicesFor(words, sentences);
    const { status, body } = await request("POST", `${PATH}/check`, token, { sentenceId: id, answer, difficulty: game.difficulty });
    matches &&=
      status === 200 &&
      body.isCorrect === isCorrect &&
      body.points === (isCorrect ? MAX_POINTS : 0) &&
      body.correctSentence === (isCorrect ? target : sentences[0]);
    score += isCorrect ? MAX_POINTS : 0;
    correctAnswers += Number(isCorrect);
  }
  return { score, correctAnswers, matches };
};

const resultCount = (userId: string) =>
  db.$count(gameResults, and(eq(gameResults.userId, userId), eq(gameResults.gameMode, gameModes[gameModeId].mode)));

const createdUsers: string[] = [];

try {
  console.log("\n— Vsebina povedi v bazi");
  const seeded = await db
    .select({ id: englishContents.id, english: englishContents.english, acceptedOrders: englishContents.acceptedOrders })
    .from(englishContents)
    .where(and(eq(englishContents.type, "sentence"), eq(englishContents.topic, BUILD_A_SENTENCE_TOPIC)));
  const invalid = seeded.filter((row) => sentenceContentError(row.english, row.acceptedOrders));
  check(invalid.length === 0, `vse povedi v seedu so veljavne (${seeded.length} povedi, neveljavne: ${invalid.map(({ id }) => id).join(", ") || "jih ni"})`);

  await db.insert(englishContents).values(
    TEST_SENTENCES.map(([english, acceptedOrders], index) => ({
      id: `${TEST_TOPIC}-${index + 1}`,
      type: "sentence" as const,
      topic: TEST_TOPIC,
      english,
      acceptedOrders,
    })),
  );
  check(TEST_SENTENCES.every(([english, orders]) => sentenceContentError(english, orders) === null), "testne povedi so veljavne");

  const alice = await register();
  const bob = await register();
  const carol = await register();
  createdUsers.push(alice.id, bob.id, carol.id);

  const start = async (token?: string, difficulty: Difficulty = "medium") => {
    const { status, body } = await request("GET", `${PATH}?difficulty=${difficulty}`, token);
    if (status !== 200) {
      throw new Error(`Začetek igre ni uspel (${status}): ${JSON.stringify(body)}`);
    }
    return body as Game;
  };
  const finish = (gameId: string, token?: string, durationMs = 60_000) =>
    request("POST", `${PATH}/finish`, token, { gameId, durationMs });

  console.log("\n— Javni endpointi ne razkrijejo povedi");
  check((await request("GET", "/english-contents?type=sentence")).status === 400, "GET /english-contents?type=sentence vrne 400");
  const expressions = await request("GET", `/english-contents?topic=${TEST_TOPIC}`);
  check(expressions.status === 200 && expressions.body.length === 0, "GET /english-contents ne vrne povedi");

  console.log("\n— Začetek igre");
  check((await request("GET", `${PATH}?difficulty=extreme`)).status === 400, "neveljavna težavnost ob začetku vrne 400");
  check((await request("GET", "/build-a-sentence-empty")).status === 503, "premalo povedi v bazi vrne 503");
  const game = await start(alice.token, "hard");
  check(game.gameId && game.difficulty === "hard", "igra vrne gameId in shranjeno težavnost");
  check(game.sentences.length === 10, `igra ima ${game.sentences.length} povedi`);
  check(
    game.sentences.every((sentence) => Object.keys(sentence).sort().join(",") === "id,words"),
    "povedi vsebujejo samo id in premešane besede",
  );
  const startText = JSON.stringify(game);
  check(
    TEST_SENTENCES.every(([english, orders]) => [english, ...orders].every((sentence) => !startText.includes(sentence))) &&
      !startText.includes(TEST_TOPIC),
    "začetek igre ne razkrije povedi, vrstnih redov ali identifikatorjev vsebine",
  );
  check(
    game.sentences.every(({ words }) => !isCorrectOrder(sentencesFor(words), words)),
    "premešane besede se ne ujemajo z nobenim pravilnim vrstnim redom",
  );
  check(
    game.sentences.every(({ words }) => words.every((word) => /^[\p{L}\p{N}](.*[\p{L}\p{N}])?$/u.test(word))),
    "besede so brez ločil na začetku in koncu",
  );

  console.log("\n— Preverjanje odgovora");
  const first = game.sentences[0];
  const firstSentences = sentencesFor(first.words);
  const firstAnswer = indicesFor(first.words, firstSentences[0]);
  const checkFirst = (answer: unknown, token = alice.token, extra: Record<string, unknown> = {}) =>
    request("POST", `${PATH}/check`, token, { sentenceId: first.id, answer, ...extra });
  check((await request("POST", `${PATH}/check`, alice.token, { sentenceId: first.id })).status === 400, "odgovor brez answer vrne 400");
  check((await checkFirst(firstAnswer.slice(1))).status === 400, "premalo indeksov vrne 400");
  check((await checkFirst([...firstAnswer, 0])).status === 400, "preveč indeksov vrne 400");
  check((await checkFirst([firstAnswer[0], ...firstAnswer.slice(0, -1)])).status === 400, "ponovljen indeks vrne 400");
  check((await checkFirst([...firstAnswer.slice(0, -1), first.words.length])).status === 400, "indeks izven obsega vrne 400");
  check((await checkFirst(firstAnswer.map(String))).status === 400, "indeksi kot besedilo vrnejo 400");
  check((await checkFirst(firstAnswer, alice.token, { difficulty: "x" })).status === 400, "neveljavna težavnost pri odgovoru vrne 400");
  check((await checkFirst(firstAnswer, alice.token, { difficulty: "easy" })).status === 400, "težavnost, ki se ne ujema z igro, vrne 400");
  check((await checkFirst(firstAnswer, "")).status === 403, "odgovor na igro prijavljenega igralca brez žetona vrne 403");
  check((await checkFirst(firstAnswer, bob.token)).status === 403, "drug uporabnik ne more odgovoriti v igri (403)");
  check(
    (await request("POST", `${PATH}/check`, alice.token, { sentenceId: randomUUID(), answer: firstAnswer })).status === 404,
    "neznana poved vrne 404",
  );

  const correct = await checkFirst(firstAnswer);
  check(
    correct.status === 200 &&
      correct.body.isCorrect === true &&
      correct.body.points === MAX_POINTS &&
      correct.body.correctSentence === firstSentences[0] &&
      JSON.stringify(correct.body.acceptedSentences) === JSON.stringify(firstSentences),
    "pravilen vrstni red da 1000 točk in po oddaji razkrije pravilne povedi",
  );
  check((await checkFirst(firstAnswer)).status === 409, "ponovna oddaja istega odgovora vrne 409");

  console.log("\n— Več pravilnih vrstnih redov in ponovljene besede");
  const multiGame = await start(alice.token);
  const findSentence = (sentences: Sentence[], english: string) =>
    sentences.find(({ words }) => sentencesFor(words)[0] === english);
  const orderSentence = findSentence(multiGame.sentences, "Ljubljana is the capital of Slovenia.") ??
    multiGame.sentences.find(({ words }) => sentencesFor(words).length > 1)!;
  const orderSentences = sentencesFor(orderSentence.words);
  const alternative = await request("POST", `${PATH}/check`, alice.token, {
    sentenceId: orderSentence.id,
    answer: indicesFor(orderSentence.words, orderSentences[1]),
  });
  check(
    alternative.status === 200 && alternative.body.isCorrect && alternative.body.correctSentence === orderSentences[1],
    `drug pravilen vrstni red je sprejet (${orderSentences[1]})`,
  );
  const repeatedSentence = multiGame.sentences.find(({ words }) => new Set(words.map((word) => word.toLowerCase())).size < words.length);
  if (repeatedSentence) {
    const repeatedTarget = sentencesFor(repeatedSentence.words)[0];
    const swapped = indicesFor(repeatedSentence.words, repeatedTarget, true);
    check(
      JSON.stringify(swapped) !== JSON.stringify(indicesFor(repeatedSentence.words, repeatedTarget)),
      "ponovljene besede imajo različne indekse",
    );
    const repeated = await request("POST", `${PATH}/check`, alice.token, { sentenceId: repeatedSentence.id, answer: swapped });
    check(repeated.status === 200 && repeated.body.isCorrect, "zamenjani ponovljeni besedi sta enakovredni");
  }
  const wrongSentence = multiGame.sentences.find(({ id }) => id !== orderSentence.id && id !== repeatedSentence?.id)!;
  const wrongSentences = sentencesFor(wrongSentence.words);
  const wrong = await request("POST", `${PATH}/check`, alice.token, {
    sentenceId: wrongSentence.id,
    answer: wrongIndicesFor(wrongSentence.words, wrongSentences),
  });
  check(
    wrong.status === 200 && wrong.body.isCorrect === false && wrong.body.points === 0 && wrong.body.correctSentence === wrongSentences[0],
    "napačen vrstni red da 0 točk in vrne osnovno poved",
  );

  console.log("\n— Nedokončana in dokončana igra");
  const partial = await answerSentences(game, 1, 9, alice.token);
  check(partial.matches, "točke posameznih povedi izračuna strežnik");
  check((await finish(game.gameId, alice.token)).status === 400, "zaključek nedokončane igre vrne 400");
  check((await resultCount(alice.id)) === 0, "nedokončana igra se ne shrani");
  const rest = await answerSentences(game, 9, 10, alice.token);
  const expectedScore = MAX_POINTS + partial.score + rest.score;
  const expectedCorrect = 1 + partial.correctAnswers + rest.correctAnswers;

  console.log("\n— Prijava in lastništvo");
  check((await finish(game.gameId)).status === 401, "zaključek brez žetona vrne 401");
  check((await finish(game.gameId, bob.token)).status === 403, "drug uporabnik ne more zaključiti igre (403)");
  check(
    (await request("POST", "/results", alice.token, { gameModeId, score: 10000, correctAnswers: 10, durationMs: 1 })).status === 400,
    `POST /results zavrne način ${gameModeId}, rezultat shrani strežnik`,
  );

  console.log("\n— Rezultat izračuna strežnik");
  clock += 90_000;
  const finished = await finish(game.gameId, alice.token, 10 * 60 * 60 * 1000);
  check(finished.status === 201, "zaključek dokončane igre vrne 201");
  check(
    finished.body.score === expectedScore && finished.body.correctAnswers === expectedCorrect,
    `točke ${finished.body.score} in pravilni ${finished.body.correctAnswers} izračuna strežnik (pričakovano ${expectedScore} in ${expectedCorrect})`,
  );
  check(finished.body.gameModeId === gameModeId && finished.body.difficulty === "hard", "rezultat ima način igre in težavnost ob začetku");
  check(finished.body.durationMs === 90_000, `čas je omejen s časom od začetka igre (${finished.body.durationMs} ms)`);
  check((await checkFirst(firstAnswer)).status === 409, "odgovor po zaključku vrne 409");

  console.log("\n— Ponovljeni in sočasni zaključki");
  const repeatedFinish = await finish(game.gameId, alice.token);
  check(repeatedFinish.status === 200 && repeatedFinish.body.id === finished.body.id, "ponovljen zaključek vrne isti rezultat (200)");
  check((await resultCount(alice.id)) === 1, "rezultat je shranjen samo enkrat");

  const concurrentGame = await start(alice.token);
  await answerSentences(concurrentGame, 0, 10, alice.token);
  saveDelayMs = 100;
  const concurrent = await Promise.all([1, 2, 3].map(() => finish(concurrentGame.gameId, alice.token)));
  saveDelayMs = 0;
  check(
    concurrent.filter(({ status }) => status === 201).length === 1 && concurrent.filter(({ status }) => status === 200).length === 2,
    `sočasni zaključki: en 201 in dva 200 (${concurrent.map(({ status }) => status).join(", ")})`,
  );
  check(new Set(concurrent.map(({ body }) => body.id)).size === 1, "sočasni zaključki vrnejo isti rezultat");
  check((await resultCount(alice.id)) === 2, "sočasni zaključki shranijo en rezultat");

  console.log("\n— Napaka pri pisanju v bazo");
  const failedGame = await start(alice.token);
  await answerSentences(failedGame, 0, 10, alice.token);
  failingSaves = 1;
  check((await finish(failedGame.gameId, alice.token)).status === 500, "napaka baze vrne 500");
  check((await resultCount(alice.id)) === 2, "ob napaki baze se rezultat ne shrani");
  const retried = await finish(failedGame.gameId, alice.token);
  check(retried.status === 201, "po napaki baze igra ostane in ponovni zaključek uspe (201)");
  const retriedAgain = await finish(failedGame.gameId, alice.token);
  check(retriedAgain.status === 200 && retriedAgain.body.id === retried.body.id, "nadaljnji ponovni zaključek vrne isti rezultat");
  check((await resultCount(alice.id)) === 3, "ponovljeni zaključki po napaki ne podvojijo rezultata");

  console.log("\n— Gost");
  const guestGame = await start();
  const guest = await answerSentences(guestGame, 0, 10);
  check(guest.matches, "gost lahko igra brez prijave");
  failingSaves = 1;
  check((await finish(guestGame.gameId, carol.token)).status === 500, "neuspel zaključek gostove igre vrne 500");
  const guestFinished = await finish(guestGame.gameId, bob.token);
  check(guestFinished.status === 201 && guestFinished.body.score === guest.score, "po neuspelem zaključku lahko gostovo igro zaključi drug prijavljen igralec");
  check((await finish(guestGame.gameId, carol.token)).status === 403, "po shranjenem rezultatu igra pripada temu igralcu (403)");
  check(
    (await resultCount(bob.id)) === 1 && (await resultCount(carol.id)) === 0,
    "rezultat gostove igre pripada igralcu, ki jo je zaključil",
  );

  console.log("\n— Potekle igre");
  const expiringGame = await start(alice.token);
  await answerSentences(expiringGame, 0, 10, alice.token);
  const unansweredGame = await start(alice.token);
  clock += 31 * 60 * 1000;
  check((await finish(expiringGame.gameId, alice.token)).status === 404, "zaključek potekle igre vrne 404");
  const late = unansweredGame.sentences[0];
  check(
    (await request("POST", `${PATH}/check`, alice.token, {
      sentenceId: late.id,
      answer: indicesFor(late.words, sentencesFor(late.words)[0]),
    })).status === 404,
    "odgovor na poteklo poved vrne 404",
  );
  check((await finish(randomUUID(), alice.token)).status === 404, "neznana igra vrne 404");
  check((await resultCount(alice.id)) === 3, "potekla igra se ne shrani");

  console.log("\n— Lestvica in profil");
  const leaderboard = await request("GET", `/leaderboard?gameModeId=${gameModeId}&period=all-time&difficulty=hard`);
  const entry = leaderboard.body.find((row: { name: string }) => row.name === alice.username);
  check(leaderboard.status === 200 && entry?.score === expectedScore, `lestvica vsebuje rezultat igralca (${entry?.score})`);
  const weekly = await request("GET", `/leaderboard?gameModeId=${gameModeId}&period=weekly&difficulty=hard`);
  check(weekly.body.some((row: { name: string }) => row.name === alice.username), "tedenska lestvica vsebuje rezultat");
  const medium = await request("GET", `/leaderboard?gameModeId=${gameModeId}&period=all-time&difficulty=medium`);
  check(
    medium.body.filter((row: { name: string }) => row.name === alice.username).length === 1,
    "lestvica loči rezultate po težavnosti",
  );

  const profileModes = await request("GET", "/profile/game-modes", alice.token);
  const profileMode = profileModes.body.gameModes.find((mode: { gameModeId: number }) => mode.gameModeId === gameModeId);
  check(
    profileMode?.name === "Build a sentence: Europe" &&
      profileMode?.gameMode === "build_a_sentence" &&
      profileMode?.gamesPlayed === 3 &&
      profileMode?.maxScore === 10000,
    "profil: Sestavi poved ima 3 igre in največ 10000 točk",
  );
  const history = await request("GET", "/profile/games?pageSize=50", alice.token);
  check(
    history.body.pagination.totalItems === 3 &&
      history.body.games.every((played: { gameModeId: number }) => played.gameModeId === gameModeId),
    "profil: zgodovina vsebuje igre načina Sestavi poved",
  );
  const stats = await request("GET", "/profile/stats", alice.token);
  check(stats.body.gamesPlayed === 3, "profil: skupna statistika šteje igre načina Sestavi poved");
} catch (error) {
  failures++;
  console.error("\nPreizkus se je ustavil zaradi napake:", error);
} finally {
  await db.delete(englishContents).where(eq(englishContents.topic, TEST_TOPIC));
  if (createdUsers.length > 0) {
    await db.delete(users).where(inArray(users.id, createdUsers));
  }
  server.close();
  await pool.end();
}

console.log(failures === 0 ? "\nVsi preizkusi so uspeli." : `\nNeuspelih preizkusov: ${failures}`);
process.exit(failures === 0 ? 0 : 1);

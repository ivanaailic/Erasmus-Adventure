
import { randomUUID } from "node:crypto";
import { inArray } from "drizzle-orm";
import { db, pool } from "./index.js";
import { gameResults, users } from "./schema.js";
import { gameModes } from "../gameModes.js";

const API_URL = process.env.API_URL ?? "http://localhost:8080/api";

let failures = 0;
let passed = 0;

const createdUsers: string[] = [];

// Preverjanje posameznega pogoja
const check = (condition: unknown, description: string) => {
  console.log(`${condition ? "OK  " : "NAPAKA"} ${description}`);

  if (condition) {
    passed++;
  } else {
    failures++;
  }
};

// Pošiljanje zahtev na API
const request = async (
  method: string,
  path: string,
  token?: string,
  body?: unknown
) => {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(body === undefined
        ? {}
        : { "Content-Type": "application/json" }),
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
    },
    body: body === undefined
      ? undefined
      : JSON.stringify(body),
  });

  const text = await response.text();

  return {
    status: response.status,
    body: text ? JSON.parse(text) : null,
  };
};

// Registracija začasnega testnega uporabnika
const register = async () => {
  const username = `test44_${randomUUID().slice(0, 8)}`;

  const response = await request(
    "POST",
    "/auth/register",
    undefined,
    {
      username,
      email: `${username}@primer.si`,
      password: "testnogeslo123",
    }
  );

  if (response.status !== 201) {
    throw new Error("Registracija testnega uporabnika ni uspela");
  }

  const user = {
    id: response.body.user.id as string,
    username,
    token: response.body.token as string,
  };

  createdUsers.push(user.id);

  return user;
};

// Pričakovana imena vseh načinov igre
const modeNames: Record<number, string> = {
  1: "Capital cities",
  2: "Countries and regions",
  3: "Guess the country",
  4: "Cities",
  5: "Islands",
  6: "Lakes",
  7: "Time challenge",
  8: "Listen and find",
  9: "Read and locate",
  10: "Build a sentence: Europe",
  11: "Say it: Europe",
};

const round = (value: number) =>
  Math.round(value * 10) / 10;

try {
  const first = await register();
  const second = await register();

  const expected = [];

  let totalScore = 0;
  let totalCorrectAnswers = 0;
  let totalDurationMs = 0;

  console.log("\n— Shranjevanje rezultatov vseh 11 iger");

  for (const [id, config] of Object.entries(gameModes)) {
    const gameModeId = Number(id);
    const name = modeNames[gameModeId];

    // Upoštevamo različne lestvice točk posameznih iger
    const score = Math.floor(config.maxScore * 0.7);
    const correctAnswers = 7;
    const durationMs = 50000;
    const difficulty = "medium" as const;

    const result = {
      gameModeId,
      score,
      correctAnswers,
      durationMs,
      difficulty,
    };

    const response = await request(
      "POST",
      "/results",
      first.token,
      result
    );

    if (config.serverOnly) {
      // Rezultata teh iger odjemalec ne sme shraniti
      check(
        response.status === 400,
        `${name}: neposredno shranjevanje je zavrnjeno`
      );

      // Za preverjanje profila in lestvice vstavimo
      // kontroliran rezultat neposredno v bazo.
      await db.insert(gameResults).values({
        userId: first.id,
        gameMode: config.mode,
        score,
        correctAnswers,
        durationMs,
        difficulty,
      });
    } else {
      check(
        response.status === 201 &&
          response.body.gameModeId === gameModeId &&
          response.body.score === score &&
          response.body.correctAnswers === correctAnswers &&
          response.body.durationMs === durationMs &&
          response.body.difficulty === difficulty,
        `${name}: rezultat je uspešno shranjen`
      );
    }

    expected.push({
      gameModeId,
      gameMode: config.mode,
      name,
      score,
      correctAnswers,
      durationMs,
      difficulty,
      maxScore: config.maxScore,
    });

    totalScore += score;
    totalCorrectAnswers += correctAnswers;
    totalDurationMs += durationMs;
  }

  console.log("\n— Skupna statistika uporabnika");

  const stats = await request(
    "GET",
    "/profile/stats",
    first.token
  );

  check(stats.status === 200, "Statistika vrne 200");

  check(
    stats.body.gamesPlayed === 11,
    "Uporabnik ima 11 odigranih iger"
  );

  check(
    stats.body.totalScore === totalScore,
    "Skupno število točk je pravilno"
  );

  check(
    stats.body.averageScore === round(totalScore / 11),
    "Povprečno število točk je pravilno"
  );

  check(
    stats.body.bestScore ===
      Math.max(...expected.map((game) => game.score)),
    "Najboljši rezultat je pravilen"
  );

  check(
    stats.body.totalCorrectAnswers === totalCorrectAnswers,
    "Skupno število pravilnih odgovorov je pravilno"
  );

  check(
    stats.body.totalDurationMs === totalDurationMs,
    "Skupni čas igranja je pravilen"
  );

  console.log("\n— Statistika po načinih igre");

  const profile = await request(
    "GET",
    "/profile/game-modes",
    first.token
  );

  check(
    profile.status === 200 &&
      profile.body.gameModes.length === 11,
    "Profil vsebuje vseh 11 načinov igre"
  );

  for (const game of expected) {
    const mode = profile.body.gameModes.find(
      (entry: { gameModeId: number }) =>
        entry.gameModeId === game.gameModeId
    );

    check(
      mode?.gameMode === game.gameMode &&
        mode?.name === game.name &&
        mode?.maxScore === game.maxScore &&
        mode?.gamesPlayed === 1 &&
        mode?.totalScore === game.score &&
        mode?.averageScore === game.score &&
        mode?.bestScore === game.score &&
        mode?.totalCorrectAnswers === game.correctAnswers &&
        mode?.averageCorrectAnswers === game.correctAnswers &&
        mode?.bestCorrectAnswers === game.correctAnswers &&
        mode?.averageDurationMs === game.durationMs,
      `${game.name}: statistika je pravilna`
    );
  }

  console.log("\n— Zgodovina vseh iger");

  const history = await request(
    "GET",
    "/profile/games?page=1&pageSize=50",
    first.token
  );

  check(
    history.status === 200 &&
      history.body.games.length === 11 &&
      history.body.pagination.totalItems === 11,
    "Zgodovina vsebuje vseh 11 rezultatov"
  );

  for (const game of expected) {
    check(
      history.body.games.some(
        (entry: any) =>
          entry.gameModeId === game.gameModeId &&
          entry.gameMode === game.gameMode &&
          entry.name === game.name &&
          entry.score === game.score &&
          entry.correctAnswers === game.correctAnswers &&
          entry.durationMs === game.durationMs &&
          entry.difficulty === game.difficulty &&
          typeof entry.id === "string" &&
          typeof entry.createdAt === "string" &&
          !("userId" in entry)
      ),
      `${game.name}: rezultat je v zgodovini`
    );
  }

  // Preverjanje razdelitve zgodovine na strani
  const pageOne = await request(
    "GET",
    "/profile/games?page=1&pageSize=10",
    first.token
  );

  const pageTwo = await request(
    "GET",
    "/profile/games?page=2&pageSize=10",
    first.token
  );

  check(
    pageOne.body.games.length === 10 &&
      pageOne.body.pagination.hasNextPage === true &&
      pageTwo.body.games.length === 1 &&
      pageTwo.body.pagination.hasNextPage === false,
    "Zgodovina je pravilno razdeljena na strani"
  );

  check(
    new Set([
      ...pageOne.body.games.map((game: any) => game.id),
      ...pageTwo.body.games.map((game: any) => game.id),
    ]).size === 11,
    "Rezultati se med stranmi ne podvajajo"
  );

  console.log("\n— Lestvice vseh 11 iger");

  for (const game of expected) {
    for (const period of ["weekly", "all-time"]) {
      const leaderboard = await request(
        "GET",
        `/leaderboard?gameModeId=${game.gameModeId}` +
          `&period=${period}&difficulty=medium`
      );

      check(
        leaderboard.status === 200 &&
          leaderboard.body.some(
            (entry: any) =>
              entry.name === first.username &&
              entry.score === game.score &&
              entry.durationMs === game.durationMs
          ),
        `${game.name}: lestvica ${period}`
      );

      check(
        leaderboard.body.length <= 10,
        `${game.name}: največ 10 igralcev (${period})`
      );
    }
  }

  console.log("\n— Filtriranje po težavnosti in obdobju");

  // Dodatni rezultati za prvo igro
  await db.insert(gameResults).values([
    {
      userId: first.id,
      gameMode: "cities",
      difficulty: "easy",
      score: 6000,
      correctAnswers: 6,
      durationMs: 40000,
    },
    {
      userId: first.id,
      gameMode: "cities",
      difficulty: "hard",
      score: 9000,
      correctAnswers: 9,
      durationMs: 60000,
    },
    {
      userId: first.id,
      gameMode: "cities",
      difficulty: "medium",
      score: 10000,
      correctAnswers: 10,
      durationMs: 45000,
      createdAt: new Date(
        Date.now() - 8 * 24 * 60 * 60 * 1000
      ),
    },
    {
      userId: first.id,
      gameMode: "cities",
      difficulty: "medium",
      score: 4000,
      correctAnswers: 4,
      durationMs: 30000,
    },
  ]);

  const filters = [
    { difficulty: "easy", period: "all-time", score: 6000 },
    { difficulty: "hard", period: "all-time", score: 9000 },
    { difficulty: "medium", period: "weekly", score: 7000 },
    { difficulty: "medium", period: "all-time", score: 10000 },
  ];

  for (const filter of filters) {
    const response = await request(
      "GET",
      `/leaderboard?gameModeId=1` +
        `&difficulty=${filter.difficulty}` +
        `&period=${filter.period}`
    );

    const entries = response.body.filter(
      (entry: any) => entry.name === first.username
    );

    check(
      response.status === 200 &&
        entries.length === 1 &&
        entries[0].score === filter.score,
      `Pravilen najboljši rezultat: ` +
        `${filter.difficulty}, ${filter.period}`
    );
  }

  console.log("\n— Razvrščanje igralcev");

  // Enako število točk, vendar krajši čas
  await db.insert(gameResults).values({
    userId: second.id,
    gameMode: "cities",
    difficulty: "medium",
    score: 7000,
    correctAnswers: 7,
    durationMs: 40000,
  });

  const ranking = await request(
    "GET",
    "/leaderboard?gameModeId=1&period=weekly&difficulty=medium"
  );

  const firstEntry = ranking.body.find(
    (entry: any) => entry.name === first.username
  );

  const secondEntry = ranking.body.find(
    (entry: any) => entry.name === second.username
  );

  check(
    firstEntry &&
      secondEntry &&
      secondEntry.rank < firstEntry.rank,
    "Pri enakih točkah je krajši čas boljši"
  );

  // Enake točke in enak čas, vendar starejši rezultat
  const earlier = new Date(Date.now() - 60000);
  const later = new Date(Date.now() - 30000);

  await db.insert(gameResults).values([
    {
      userId: first.id,
      gameMode: "lakes",
      difficulty: "hard",
      score: 10000,
      correctAnswers: 10,
      durationMs: 30000,
      createdAt: earlier,
    },
    {
      userId: second.id,
      gameMode: "lakes",
      difficulty: "hard",
      score: 10000,
      correctAnswers: 10,
      durationMs: 30000,
      createdAt: later,
    },
  ]);

  const dateRanking = await request(
    "GET",
    "/leaderboard?gameModeId=6&period=all-time&difficulty=hard"
  );

  const earlierEntry = dateRanking.body.find(
    (entry: any) => entry.name === first.username
  );

  const laterEntry = dateRanking.body.find(
    (entry: any) => entry.name === second.username
  );

  check(
    earlierEntry &&
      laterEntry &&
      earlierEntry.rank < laterEntry.rank,
    "Pri enakih točkah in času je starejši rezultat boljši"
  );

  check(
    ranking.body.every(
      (entry: any, index: number) =>
        entry.rank === index + 1
    ),
    "Mesta na lestvici so zaporedna"
  );

  console.log("\n— Omejitev lestvice na 10 igralcev");

  for (let i = 0; i < 11; i++) {
    const player = await register();

    await db.insert(gameResults).values({
      userId: player.id,
      gameMode: "towns",
      difficulty: "hard",
      score: 10000 - i,
      correctAnswers: 10,
      durationMs: 30000,
    });
  }

  const topTen = await request(
    "GET",
    "/leaderboard?gameModeId=4&period=all-time&difficulty=hard"
  );

  check(
    topTen.status === 200 &&
      topTen.body.length === 10,
    "Lestvica z več kot 10 igralci vrne samo 10 mest"
  );

  check(
    topTen.body.every(
      (entry: any, index: number) =>
        index === 0 ||
        topTen.body[index - 1].score >= entry.score
    ),
    "Rezultati so razvrščeni padajoče po točkah"
  );

  console.log("\n— Ločenost uporabniških podatkov");

  const secondStats = await request(
    "GET",
    "/profile/stats",
    second.token
  );

  check(
    secondStats.body.gamesPlayed === 2 &&
      secondStats.body.totalScore === 17000,
    "Drugi uporabnik vidi samo svoje rezultate"
  );

  const secondHistory = await request(
    "GET",
    "/profile/games",
    second.token
  );

  check(
    secondHistory.body.games.length === 2 &&
      secondHistory.body.games.every(
        (game: any) =>
          game.gameModeId === 1 || game.gameModeId === 6
      ),
    "Zgodovina ne vsebuje rezultatov drugih uporabnikov"
  );

  console.log("\n— Neveljavni parametri lestvice");

  for (const query of [
    "gameModeId=0",
    "gameModeId=12",
    "gameModeId=abc",
    "gameModeId=1&period=monthly",
    "gameModeId=1&difficulty=expert",
  ]) {
    const response = await request(
      "GET",
      `/leaderboard?${query}`
    );

    check(
      response.status === 400,
      `Neveljaven parameter ${query} vrne 400`
    );
  }

} catch (error) {
  failures++;
  console.error("NAPAKA", error);

} finally {
  // Brisanje samo začasnih testnih uporabnikov
  // in njihovih rezultatov (on delete cascade)
  if (createdUsers.length > 0) {
    await db.delete(users).where(
      inArray(users.id, createdUsers)
    );
  }

  await pool.end();
}

console.log(`\nUspešnih preizkusov: ${passed}`);
console.log(`Neuspelih preizkusov: ${failures}`);

process.exitCode = failures === 0 ? 0 : 1;

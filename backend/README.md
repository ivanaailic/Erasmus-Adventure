# Backend

Zaledje igre Meridiani v Node.js in TypeScriptu. Podatki so v bazi PostgreSQL, do katere dostopamo z [Drizzle ORM](https://orm.drizzle.team). Vsebuje bazo s tabelama uporabnikov in vprašanj ter API na vratih 8080.

## Zagon baze

Potrebuješ Docker Desktop in Node.js 20.9 ali novejši.

V korenu repozitorija zaženi bazo:

```bash
docker compose up -d db
```

Baza teče na vratih **5434**, ker so privzeta vrata 5432 pogosto zasedena z lokalno namestitvijo PostgreSQL. Če želiš druga vrata, jih nastavi z `DB_PORT` (npr. `DB_PORT=5440 docker compose up -d db`) in popravi `DATABASE_URL` v `.env`.

Nato v mapi `backend`:

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run db:check
```

V ukazni vrstici Windows (cmd) namesto `cp` uporabi `copy .env.example .env`.

Če je vse v redu, `db:check` izpiše:

```text
Povezava deluje: PostgreSQL 17.9
Tabela users obstaja, uporabnikov: 0
```

## Zagon API-ja

Ko baza teče in so migracije ter seed izvedeni, v mapi `backend` zaženi:

```bash
npm run dev
```

API je na voljo na `http://localhost:8080/api`.

| Endpoint | Kaj naredi |
| --- | --- |
| `POST /api/auth/register` | Ustvari račun in vrne žeton ter uporabnika |
| `POST /api/auth/login` | Preveri e-pošto in geslo ter vrne žeton in uporabnika |
| `GET /api/auth/me` | Vrne prijavljenega uporabnika, potreben je žeton |
| `GET /api/questions?type=cities\|countries\|towns\|islands\|lakes` | Vrne 10 naključnih vprašanj brez pravilnega odgovora |
| `POST /api/questions/check` | Preveri odgovor ter vrne pravilni odgovor in točke |
| `GET /api/leaderboard?gameModeId=1` | Vrne lestvico shranjenih rezultatov za izbrani način igre |
| `POST /api/results` | Shrani rezultat končane igre prijavljenega uporabnika, potreben je žeton |
| `POST /api/country-guess/games` | Ustvari igro Ugotovi državo z 10 naključnimi državami |
| `POST /api/country-guess/games/:id/guess` | Preveri odgovor za trenutno državo, ime razkrije šele pri pravilnem odgovoru |
| `POST /api/country-guess/games/:id/skip` | Preskoči trenutno državo in razkrije njeno ime |
| `POST /api/country-guess/games/:id/pause`, `/resume` | Ustavi in nadaljuje merjenje časa |
| `POST /api/country-guess/games/:id/finish` | Konča igro, tudi predčasno, in vrne zadetke, čas in odigrane države |
| `POST /api/timed-challenge/games` | Začne časovni izziv in vrne prvo vprašanje, potreben je žeton |
| `GET /api/timed-challenge/games/:id` | Vrne stanje izziva in preostali čas, potreben je žeton |
| `POST /api/timed-challenge/games/:id/answer` | Preveri odgovor na trenutno vprašanje in vrne naslednje, potreben je žeton |
| `POST /api/timed-challenge/games/:id/finish` | Konča izziv in vrne shranjen rezultat, potreben je žeton |
| `GET /api/build-a-sentence?difficulty=medium` | Začne igro Build a sentence z 10 povedmi s premešanimi besedami |
| `POST /api/build-a-sentence/check` | Preveri vrstni red besed ene povedi ter vrne točke in pravilne povedi |
| `POST /api/build-a-sentence/finish` | Konča igro Build a sentence in vrne shranjen rezultat, potreben je žeton |
| `GET /api/profile` | Vrne podatke prijavljenega uporabnika, potreben je žeton |
| `GET /api/profile/stats` | Vrne splošno statistiko iger prijavljenega uporabnika, potreben je žeton |
| `GET /api/profile/game-modes` | Vrne statistiko po načinih igre, potreben je žeton |
| `GET /api/profile/games?page=1&pageSize=10` | Vrne zgodovino iger po straneh, od najnovejše, potreben je žeton |

Primeri zahtev so v `frontend/ui/api-examples.http`. Frontend lahko API kliče z naslova v `CORS_ORIGIN`, privzeto `http://localhost:3000`.

## Prijava in registracija

Registracija sprejme e-pošto, uporabniško ime in geslo:

```http
POST /api/auth/register
Content-Type: application/json

{ "email": "ucenec@primer.si", "username": "ucenec", "password": "dolgogeslo" }
```

Prijava sprejme samo `email` in `password`. Oba endpointa vrneta enak odgovor:

```json
{
  "token": "eyJhbGciOi...",
  "user": {
    "id": "6f1c1f0e-...",
    "email": "ucenec@primer.si",
    "username": "ucenec",
    "createdAt": "2026-11-05T10:00:00.000Z"
  }
}
```

Žeton velja 7 dni. Pri zaščitenih endpointih ga pošlješ v glavi, na frontendu za to skrbi `addAuthorization`:

```http
Authorization: Bearer eyJhbGciOi...
```

Zahteve za vnos:

- e-pošta mora biti veljavna, shrani se z malimi črkami,
- uporabniško ime ima od 3 do 50 znakov: črke, številke, pike, vezaji in podčrtaji,
- geslo ima od 8 do 128 znakov, v bazi je shranjen samo njegov hash (argon2).

| Status | Kdaj |
| --- | --- |
| `400` | Neveljaven vnos, opis je v polju `error` |
| `401` | Napačna e-pošta ali geslo, manjkajoč ali neveljaven žeton |
| `409` | E-pošta ali uporabniško ime že obstaja |

Nov endpoint zaščitiš z middlewarom `requireAuth` iz `src/auth.ts`, id uporabnika je nato v `res.locals.userId`.

Za podpisovanje žetonov je potrebna nastavitev `JWT_SECRET` z vsaj 32 znaki, brez nje se strežnik ne zažene. Vrednost za razvoj je v `.env.example`.

## Ukazi

| Ukaz | Kaj naredi |
| --- | --- |
| `npm run dev` | Zažene API in ga ob spremembi kode znova naloži |
| `npm start` | Zažene API brez samodejnega nalaganja |
| `npm run db:seed` | V bazo vnese vprašanja in obstoječa posodobi, zato ga lahko poženeš večkrat |
| `npm run db:migrate` | Izvede migracije, ki v bazi še niso izvedene |
| `npm run db:generate -- --name=opis` | Iz sprememb v `src/db/schema.ts` ustvari novo migracijo v mapi `drizzle` |
| `npm run db:studio` | Odpre Drizzle Studio, pregledovalnik baze v brskalniku |
| `npm run db:check` | Preveri povezavo z bazo in tabelo `users` |
| `npm run check:timed-challenge` | Preizkusi časovni izziv od začetka do konca prek zagnanega API-ja (glej spodaj) |
| `npm run check:profile` | Preizkusi API uporabniškega profila prek zagnanega API-ja (glej spodaj) |
| `npm run check:location-game` | Preizkusi igri Listen and find in Read and locate z rezultati, lestvico in profilom (glej spodaj) |
| `npm run check:build-sentence` | Preizkusi igro Build a sentence z rezultati, lestvico in profilom (glej spodaj) |
| `npm run typecheck` | Preveri tipe v TypeScriptu |

## Sprememba sheme

1. Uredi `src/db/schema.ts`.
2. Ustvari migracijo, npr. `npm run db:generate -- --name=dodaj-vloge`.
3. Preglej nastali SQL v mapi `drizzle`.
4. Izvedi jo z `npm run db:migrate`.
5. Spremembo sheme in nove datoteke v `drizzle` commitaj skupaj, da imajo vsi enako bazo.

Že izvedenih migracij ne spreminjaj, vedno dodaj novo.

## Tabela `users`

| Stolpec | Tip | Opomba |
| --- | --- | --- |
| `id` | uuid | Ustvari ga baza |
| `email` | varchar(255) | Unikaten, ne glede na velike in male črke |
| `username` | varchar(50) | Unikaten, ne glede na velike in male črke |
| `password_hash` | text | Samo hash gesla, ki ga naredi API, nikoli geslo |
| `created_at` | timestamptz | Čas registracije |
| `updated_at` | timestamptz | Čas zadnje spremembe |

## Tabela `questions`

| Stolpec | Tip | Opomba |
| --- | --- | --- |
| `id` | integer | Stalna številka, ki jo določi seed |
| `category` | enum | Razdelek iz dokumenta z vprašanji, glej spodaj |
| `prompt` | text | Besedilo vprašanja |
| `hint` | text | Namig, lahko je prazen |
| `fact` | text | Zanimivost, prikazana po odgovoru, pri `guess_country` je prazna |
| `answer` | text | Besedilni odgovor, samo pri `guess_country` |
| `lng`, `lat` | double precision | Pravilni odgovor, API ga razkrije šele po oddaji |
| `country` | text | Ime v `src/data/europe.geo.json`, ko je odgovor država |

Vprašanja so v `src/db/seedQuestions.ts`. Igra uporablja kategorije `capitals` (način `cities`), `countries`, `cities` (način `towns`), `islands`, `lakes` in `guess_country`. Ostale kategorije so `landforms`, `seas`, `rivers` in `basins`. Pri rekah, gorstvih, morjih in povodjih so koordinate le približna točka, zato bodo te kategorije za točkovanje potrebovale prave oblike.
Pri mestih igralec prejme največ 1000 točk do 25 km od pravilne lokacije. Odgovor je pravilen do 50 km in delno pravilen do 250 km.

Pri večjih otokih in jezerih se uporablja prilagojen radij točkovanja glede na njihovo velikost. Približni radiji so določeni v datoteki `src/locationRadii.ts`. Privzeti radij ostaja 25 km. Meja za pravilen odgovor je radij + 25 km, za delno pravilen odgovor pa radij + 225 km.

Pri državah igralec prejme največ točk za klik znotraj meja države. Zunaj meja se točke izračunajo glede na oddaljenost od najbližje meje države.

## Angleški opisi krajev

Opisi za igri Listen and find in Read and locate so v tabeli `english_contents` (`type` je `place_description`), vnese jih `src/db/seedEnglishContents.ts`. Pravilna lokacija je v povezanem vprašanju (`question_id`), zato opis nima svojih koordinat.

| `topic` | Igra | Vsebina |
| --- | --- | --- |
| `geography` | Listen and find | 40 kratkih opisov prestolnic in mest |
| `read_and_locate` | Read and locate | 33 daljših opisov mest in regij na ravni B2 |

Povedi za igro Build a sentence so v isti tabeli s `type` `sentence`, opisane so v razdelku [Igra Build a sentence](#igra-build-a-sentence).

## Vsebina za Say it: Europe

Vsebina je v tabeli `english_contents` (`type` je `expression`), dostopna prek `GET /api/english-contents?topic=…`:

| `topic` | Vsebina | Datoteka |
| --- | --- | --- |
| `say_it_cities` | 30 angleških imen mest | `src/db/seedSayItPlaces.ts` |
| `say_it_countries` | 30 angleških imen držav | `src/db/seedSayItPlaces.ts` |
| `travel`, `university`, `food`, `accommodation`, `everyday`, `culture` | 60 fraz, po 10 na temo | `src/db/seedEnglishContents.ts` |
| `health`, `social`, `directions`, `shopping` | 30 fraz (10, 8, 6 in 6) | `src/db/seedEnglishContents.ts` |

Seznam tem s frazami je v konstanti `SAY_IT_PHRASE_TOPICS`. Pri imenih krajev je v stolpcu `slovenian` slovensko ime, `question_id` pa kaže na vprašanje z lokacijo, če obstaja. Lokalno ime (npr. `München`) je samo v polju `localName` v `src/db/seedSayItPlaces.ts`; v bazi ga ni in ga API ne vrne.

## Tabela `game_results`

Končani rezultati iger prijavljenih uporabnikov, osnova za lestvico.

| Stolpec | Tip | Opomba |
| --- | --- | --- |
| `id` | uuid | Ustvari ga baza |
| `user_id` | uuid | Uporabnik iz `users`, ob izbrisu uporabnika se izbrišejo tudi njegovi rezultati |
| `game_mode` | enum | `cities`, `countries`, `guess_country`, `towns`, `islands`, `lakes`, `timed_challenge`, `listen_and_find`, `read_and_locate` ali `build_a_sentence` |
| `score` | integer | Točke, najmanj 0 |
| `correct_answers` | integer | Število pravilnih odgovorov, najmanj 0 |
| `duration_ms` | integer | Čas igranja brez pavz v milisekundah, najmanj 0 |
| `created_at` | timestamptz | Čas shranjenega rezultata |

Rezultat shrani `POST /api/results`. Uporabnik je vedno tisti iz žetona, telo zahteve pa vsebuje:

```json
{ "gameModeId": 1, "score": 7450, "correctAnswers": 6, "durationMs": 95300 }
```

`gameModeId` je številka načina iz frontenda (`GAME_MODES`), ki jo API pretvori v `game_mode`:

| `gameModeId` | `game_mode` | Največ točk | Največ pravilnih |
| --- | --- | --- | --- |
| 1 | `cities` | 10000 | 10 |
| 2 | `countries` | 10000 | 10 |
| 3 | `guess_country` | 10 | 10 |
| 4 | `towns` | 10000 | 10 |
| 5 | `islands` | 10000 | 10 |
| 6 | `lakes` | 10000 | 10 |
| 7 | `timed_challenge` | 40000 | 40 |
| 8 | `listen_and_find` | 10000 | 10 |
| 9 | `read_and_locate` | 10000 | 10 |
| 10 | `build_a_sentence` | 10000 | 10 |

Vse vrednosti morajo biti nenegativna cela števila. Odgovori: `201` s shranjenim rezultatom, `400` pri neveljavnem vnosu, `401` brez veljavnega žetona.

Načine 7 (časovni izziv), 8 (Listen and find), 9 (Read and locate) in 10 (Build a sentence) `POST /api/results` zavrne s `400`, ker rezultat izračuna in shrani strežnik ob koncu igre.

## Lestvica

`GET /api/leaderboard?gameModeId=1&period=weekly` vrne prvih 10 igralcev izbranega načina. `period` je `weekly` (od ponedeljka ob polnoči po slovenskem času) ali `all-time` (privzeto). Za vsakega igralca šteje njegov najboljši rezultat. Vrstni red: več točk, pri enakih točkah krajši čas, nato prej dosežen rezultat. Vsak način, tudi časovni izziv (`gameModeId=7`), ima svojo lestvico.

```json
[
  { "name": "ucenec", "score": 14230, "durationMs": 90000, "rank": 1 },
  { "name": "druga", "score": 11870, "durationMs": 90000, "rank": 2 }
]
```

## Igra Ugotovi državo

Strežnik vodi celotno igro: izbere države, preverja odgovore, šteje zadetke in meri čas brez pavz. Štoparica na frontendu je samo prikaz, končni čas pride iz `finish`.

| Tabela | Kaj hrani |
| --- | --- |
| `guess_countries` | Države za ugibanje: `name`, sprejeta druga imena `aliases` in imena v zemljevidu `map_countries`. Seznam je v `src/db/seedGuessCountries.ts` |
| `country_guess_games` | Ena igra: začetek, konec in čas pavz |
| `country_guess_rounds` | Države posamezne igre po vrsti, njihov status (`pending`, `correct`, `skipped`) in zadnji odgovor |

Pri preverjanju se ne upoštevajo velike črke, strešice in odvečni presledki. Igralec lahko odgovarja samo na trenutno državo, drugače API vrne 409.

## Časovni izziv

Igralec ima **60 sekund** za čim več mešanih vprašanj na zemljevidu. Strežnik vodi celotno igro: izbere vprašanja, meri čas, preverja odgovore, računa točke in na koncu sam shrani rezultat v `game_results` (`gameModeId` 7). Nastavitve so v `TIMED_CHALLENGE` v `src/gameModes.ts`.

Vsi endpointi potrebujejo žeton (`Authorization: Bearer ...`). Igro lahko bere in igra samo igralec, ki jo je začel.

### Pravila

- **Vprašanja:** ob začetku strežnik izbere po 8 naključnih vprašanj iz vsake kategorije na zemljevidu (`capitals`, `countries`, `cities`, `islands`, `lakes`), skupaj 40, in jih premeša. Vprašanje se v igri ne ponovi. Odjemalec vidi samo trenutno vprašanje, brez pravilnega odgovora.
- **Točke:** enako kot pri ostalih načinih, 0 do 1000 na vprašanje glede na oddaljenost (pri državah glede na mejo, pri otokih in jezerih s prilagojenim radijem). `score` je vsota točk, `correctAnswers` je število odgovorov s `correctness: "yes"`.
- **Čas:** začetek in rok shrani strežnik, `remainingMs` vedno izračuna strežnik. Časa od odjemalca strežnik ne upošteva. Odgovor, ki pride do 1 sekunde po roku, zaradi zakasnitve omrežja še velja, poznejši vrne `409`. Odštevalnik na frontendu naj se ravna po `remainingMs` ali `deadline` iz odgovora.
- **Konec igre:** igra se konča, ko igralec pokliče `finish`, ko odgovori na vseh 40 vprašanj ali ko poteče čas. Igro s poteklim časom strežnik zaključi in shrani ob prvi naslednji zahtevi zanjo (`GET`, `answer`, `finish`) ali ko isti igralec začne novo igro. Nova igra zaključi in shrani tudi prejšnjo nedokončano igro, zato ima igralec vedno največ eno aktivno igro.
- **Rezultat:** `durationMs` je čas od začetka do konca igre, največ 60000. Vsaka igra ima natanko en rezultat: zaključek in vnos v `game_results` se zgodita v isti transakciji z zaklenjeno igro, `result_id` pa je unikaten.
- **Lestvica:** `GET /api/leaderboard?gameModeId=7&period=weekly|all-time`, ločena od drugih načinov, z istim vrstnim redom kot ostale lestvice.

### Stanje igre

Vsi endpointi vrnejo stanje igre v enaki obliki (pri `answer` je v polju `game`):

```json
{
  "id": "0b8e6f4a-6a7e-4f0e-9a39-1f1d2b3c4d5e",
  "gameModeId": 7,
  "status": "active",
  "startedAt": "2026-12-06T10:00:00.000Z",
  "deadline": "2026-12-06T10:01:30.000Z",
  "durationMs": 60000,
  "remainingMs": 87412,
  "score": 1000,
  "correctAnswers": 1,
  "answeredQuestions": 1,
  "totalQuestions": 40,
  "currentQuestion": {
    "id": 6004,
    "position": 1,
    "type": "islands",
    "prompt": "Kje je Sicilija?",
    "hint": "...",
    "fact": "..."
  },
  "result": null
}
```

- `status` je `active` ali `finished`.
- `currentQuestion.type` pove, iz katerega načina je vprašanje (`cities`, `countries`, `towns`, `islands`, `lakes`), da frontend ve, kako ga prikazati. Pri končani igri je `currentQuestion` `null`.
- `result` je `null`, dokler igra ni končana, nato vsebuje shranjen rezultat:

```json
{ "id": "5c1d...", "gameModeId": 7, "score": 14230, "correctAnswers": 12, "durationMs": 60000, "createdAt": "2026-12-06T10:01:30.000Z" }
```

### Začetek

```http
POST /api/timed-challenge/games
Authorization: Bearer eyJhbGciOi...
```

Vrne `201` in stanje igre s prvim vprašanjem.

### Odgovor

```http
POST /api/timed-challenge/games/0b8e6f4a-6a7e-4f0e-9a39-1f1d2b3c4d5e/answer
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json

{ "questionId": 6004, "answer": { "lng": 14.2, "lat": 37.6 } }
```

Odgovor `200` vsebuje preverjen odgovor in posodobljeno stanje z naslednjim vprašanjem:

```json
{
  "questionId": 6004,
  "correctAnswer": { "lng": 14.15, "lat": 37.6 },
  "distanceKm": 4.4,
  "correctness": "yes",
  "points": 1000,
  "game": { "status": "active", "remainingMs": 81020, "score": 2000, "currentQuestion": { "id": 1012, "...": "..." }, "...": "..." }
}
```

Po odgovoru na zadnje vprašanje je `game.status` `finished` in `game.result` vsebuje shranjen rezultat.

Če je čas potekel, strežnik igro zaključi in shrani ter vrne `409` s končnim stanjem:

```json
{ "error": "Čas za odgovore je potekel", "game": { "status": "finished", "remainingMs": 0, "result": { "score": 14230, "...": "..." }, "...": "..." } }
```

### Stanje in konec

```http
GET /api/timed-challenge/games/0b8e6f4a-6a7e-4f0e-9a39-1f1d2b3c4d5e
POST /api/timed-challenge/games/0b8e6f4a-6a7e-4f0e-9a39-1f1d2b3c4d5e/finish
Authorization: Bearer eyJhbGciOi...
```

Oba vrneta `200` in stanje igre. `finish` igro konča, tudi predčasno, in vrne `result`. Ob ponovnem klicu vrne isti rezultat, nov se ne shrani.

### Napake

| Status | Kdaj |
| --- | --- |
| `400` | Telo `answer` nima celoštevilskega `questionId` in `answer` z veljavnima `lng` in `lat` |
| `401` | Manjkajoč ali neveljaven žeton |
| `403` | Igra pripada drugemu igralcu |
| `404` | Igra ne obstaja |
| `409` | Čas je potekel, igra je že končana ali `questionId` ni trenutno vprašanje (tudi ponoven odgovor na isto vprašanje) |
| `503` | V bazi ni vprašanj, poženi `npm run db:seed` |

### Tabele

| Tabela | Kaj hrani |
| --- | --- |
| `timed_challenge_games` | Igra: igralec, `started_at`, `deadline_at`, `finished_at` in `result_id` (shranjen rezultat, unikaten) |
| `timed_challenge_rounds` | Vprašanja igre po vrsti (`position`), odgovor igralca (`answer_lng`, `answer_lat`), `points`, `correctness` in `answered_at`. Par igra in vprašanje je unikaten |

### Preizkus

Ko API teče (`npm run dev`) in so migracije ter seed izvedeni, v drugem terminalu zaženi:

```bash
npm run check:timed-challenge
```

Preizkus ustvari dva testna uporabnika in preveri začetek igre, mešana vprašanja, pravilne in napačne odgovore, ponovne odgovore, dostop do tuje igre, odgovor po roku (rok premakne neposredno v bazi), podvojene rezultate, lestvico in obstoječe načine igre. Na koncu testne uporabnike izbriše skupaj z njihovimi rezultati. Drug naslov API-ja nastaviš z `API_URL`.

## Igri Listen and find in Read and locate

Obe igri uporabljata isto zaledje (`src/routes/locationGame.ts`), razlikujeta se po temi opisov (`geography` ali `read_and_locate`) in načinu igre (8 ali 9). Poti so pod `/api/listen-and-find` in `/api/read-and-locate`. Igro vodi strežnik v pomnilniku: izbere opise, si zapomni težavnost, izračuna točke vsakega odgovora in ob koncu sam izračuna in shrani rezultat.

### Začetek

`GET /api/listen-and-find?difficulty=medium` (ali `/api/read-and-locate`) začne igro z 10 naključnimi opisi. `difficulty` je `easy`, `medium` (privzeto) ali `hard`, drugače `400`. Prijava ni obvezna: z veljavnim žetonom igra pripada prijavljenemu igralcu, brez njega gre za gostovo igro.

```json
{ "gameId": "4f1c…", "difficulty": "medium", "questions": [{ "id": "9b2e…", "prompt": "This Nordic capital…" }] }
```

Vprašanja nimajo pravilnega odgovora ali imena kraja, `id` je začasen identifikator.

### Odgovor

`POST /api/listen-and-find/check` s telesom `{ "questionId": "9b2e…", "answer": { "lng": 24.9, "lat": 60.2 } }` vrne `{ correctAnswer, correctness, points, distanceKm }`. Točke se vedno izračunajo s težavnostjo, izbrano ob začetku igre. Polje `difficulty` ni obvezno; če je poslano, mora biti veljavno in enako težavnosti igre, drugače `400`. Na vsako vprašanje je mogoče odgovoriti enkrat (`409`), neznano ali poteklo vprašanje vrne `404`.

### Zaključek

`POST /api/listen-and-find/finish` zahteva prijavo. Telo:

```json
{ "gameId": "4f1c…", "durationMs": 95300 }
```

Strežnik sešteje točke odgovorov in prešteje pravilne odgovore (`correctness` je `yes`), rezultat shrani v `game_results` s težavnostjo ob začetku igre in vrne:

```json
{ "id": "…", "gameModeId": 8, "difficulty": "medium", "score": 6120, "correctAnswers": 5, "durationMs": 95300, "createdAt": "…" }
```

| Status | Pomen |
| --- | --- |
| `201` | Rezultat je shranjen |
| `200` | Rezultat je bil že shranjen ali se shranjuje, vrne isti rezultat |
| `400` | Neveljavno telo ali igra še ni končana (niso odgovorjena vsa vprašanja) |
| `401` | Brez veljavnega žetona |
| `403` | Igra pripada drugemu igralcu |
| `404` | Igra ne obstaja ali je potekla |
| `500` | Napaka pri pisanju v bazo, igra ostane in zaključek lahko ponoviš |

- **Lastništvo:** igra prijavljenega igralca pripada temu igralcu. Gostovo igro zaključi prvi prijavljeni igralec, ki jo uspešno shrani, nato pripada njemu.
- **Podvojeni in sočasni zaključki:** shranjen rezultat ostane v igri, zato ponovljen zaključek, tudi po izgubljenem odgovoru, vrne isti rezultat. Sočasni zaključki počakajo na isto shranjevanje, v bazo se zapiše en rezultat.
- **Napaka baze:** igra se ne odstrani, dokler zapis v bazo ne uspe, zato je zaključek mogoče ponoviti.
- **Čas:** `durationMs` izmeri odjemalec brez pavz, tako kot pri načinih 1 do 6. Strežnik ga omeji s časom od začetka igre, zato ne more biti daljši od dejanske igre, lahko pa je krajši od resničnega.
- **Potek:** igra in njena vprašanja veljajo 30 minut od začetka. Shranjen rezultat ostane na voljo za ponovljen zaključek še 30 minut po shranjevanju.

### Omejitve

- Igre so samo v pomnilniku procesa. Ob ponovnem zagonu API-ja se nedokončane in še neshranjene igre izgubijo, deluje pa samo z enim procesom API-ja.
- Čas igre pošlje odjemalec, zato ga lahko igralec skrajša in tako izboljša uvrstitev pri enakem številu točk.
- Začetek igre ne zahteva prijave, zato število iger v pomnilniku omejuje samo 30-minutni potek.

### Preizkus

Ko so migracije in seed izvedeni, zaženi:

```bash
npm run check:location-game
```

Preizkus sam zažene API na naključnih vratih in za obe igri preveri težavnost ob začetku in pri odgovorih, točke, ki jih izračuna strežnik, nedokončane in dokončane igre, ponovljene in sočasne zaključke, prijavo in lastništvo, gostove igre, potekle igre (premakne uro igre), napake pri pisanju v bazo (simulira jih) ter rezultate na lestvici in v profilu. Na koncu testne uporabnike izbriše skupaj z njihovimi rezultati.

## Igra Build a sentence

Igralec iz premešanih angleških besed sestavi poved o Evropi. Poti so pod `/api/build-a-sentence`, zaledje je v `src/routes/buildSentence.ts`, obdelava besed v `src/sentences.ts`. Igra deluje enako kot Listen and find in Read and locate: vodi jo strežnik v pomnilniku, izračuna točke in ob koncu sam shrani rezultat v `game_results` (`gameModeId` 10, `build_a_sentence`, v profilu „Sestavi poved“).

### Vsebina povedi

Povedi so v tabeli `english_contents`:

| Stolpec | Vrednost |
| --- | --- |
| `id` | Stalen identifikator, npr. `sentence-01`; API ga igralcu ne pošlje |
| `type` | `sentence` |
| `topic` | `build_a_sentence` (konstanta `BUILD_A_SENTENCE_TOPIC` v `src/db/seedEnglishContents.ts`) |
| `english` | Osnovna poved z ločili in velikimi začetnicami, npr. `Ljubljana is the capital of Slovenia.` |
| `accepted_orders` | Drugi pravilni vrstni redi istih besed kot celotne povedi, npr. `{"The capital of Slovenia is Ljubljana."}`; privzeto prazen seznam |
| `slovenian` | Prevod, ni obvezen; API ga zdaj ne uporablja |
| `question_id` | Ni potreben, ostane prazen |

Pravila za vsebino:

- Vsak vrstni red v `accepted_orders` mora vsebovati **natanko iste besede** kot `english`, z enakim številom ponovitev. Ločila ter velike in male črke se pri primerjavi ne upoštevajo, zato sta lahko zapisa različna (`Every summer, thousands …` in `Thousands … every summer.`).
- Vrstni redi se ne smejo ponavljati in se ne smejo razlikovati samo po ločilih.
- Poved mora imeti vsaj dve različni besedi.
- Besede so ločene s presledki. Ločila na začetku in koncu besede se odstranijo, ločila znotraj besede ostanejo (`country's`, `twenty-seven`, `1,000`). Samostojna ločila, npr. `–`, niso besede.
- Prva beseda se igralcu pokaže z malo začetnico, da ne izda začetka povedi. Veliko začetnico obdrži `I` (tudi `I'd`), kratica (`EU`) in beseda, ki je z veliko začetnico zapisana tudi drugje v kateri od pravilnih povedi. Ime, ki je samo na začetku povedi, se zato pokaže z malo začetnico (`erasmus`); če je mogoče, dodaj vrstni red, v katerem ime ni na začetku.

Za seed dodaj povedi v `seedEnglishContents` s pomožno funkcijo po vzoru obstoječih, `seed.ts` že posodablja tudi `accepted_orders`. Neveljavne povedi API izpusti, `npm run check:build-sentence` pa jih izpiše.

### Začetek

`GET /api/build-a-sentence?difficulty=medium` začne igro z 10 naključnimi povedmi. Prijava ni obvezna, tako kot pri Listen and find. Če v bazi ni vsaj 10 veljavnih povedi, vrne `503`.

```json
{
  "gameId": "4f1c…",
  "difficulty": "medium",
  "sentences": [{ "id": "9b2e…", "words": ["capital", "the", "is", "Slovenia", "Ljubljana", "of"] }]
}
```

Besede so premešane tako, da se ne ujemajo z nobenim pravilnim vrstnim redom. Strežnik poskusi največ 20 mešanj; poved, pri kateri to ne uspe (npr. ker je pravilen vsak vrstni red), izpusti. `id` je začasen identifikator, pravilnih povedi odgovor ne vsebuje. `GET /api/english-contents` povedi ne vrača.

`difficulty` se shrani z rezultatom samo za ločene lestvice. **Težavnost zdaj ne spremeni same igre**: povedi, število besed in točkovanje so pri vseh težavnostih enaki.

### Odgovor

`POST /api/build-a-sentence/check`:

```json
{ "sentenceId": "9b2e…", "answer": [4, 2, 1, 0, 5, 3] }
```

`answer` so indeksi besed iz `words` v vrstnem redu, ki ga je sestavil igralec. Vsak indeks mora biti natanko enkrat, zato sta ponovljeni besedi (npr. dvakrat `the`) različna indeksa, med seboj pa enakovredni. Odgovor je pravilen, če se besede, brez upoštevanja velikih in malih črk, ujemajo z `english` ali s katerim od `accepted_orders`. Pravilna poved da 1000 točk, napačna 0.

```json
{
  "isCorrect": true,
  "points": 1000,
  "submittedWords": ["Ljubljana", "is", "the", "capital", "of", "Slovenia"],
  "correctSentence": "Ljubljana is the capital of Slovenia.",
  "acceptedSentences": ["Ljubljana is the capital of Slovenia.", "The capital of Slovenia is Ljubljana."]
}
```

`correctSentence` je vrstni red, s katerim se odgovor ujema, pri napačnem odgovoru pa osnovna poved.

| Status | Pomen |
| --- | --- |
| `200` | Odgovor je preverjen |
| `400` | Neveljavno telo, neveljavni indeksi ali težavnost, ki se ne ujema z igro |
| `403` | Igra pripada prijavljenemu igralcu, zahteva pa je brez njegovega žetona ali z žetonom drugega igralca |
| `404` | Poved ne obstaja ali je potekla |
| `409` | Na poved je bilo že odgovorjeno ali je igra že zaključena |

Pri igri prijavljenega igralca mora odjemalec žeton poslati tudi pri `check`. Gostova igra žetona ne potrebuje.

### Zaključek

`POST /api/build-a-sentence/finish` s telesom `{ "gameId": "4f1c…", "durationMs": 95300 }` zahteva prijavo in vrne:

```json
{ "id": "…", "gameModeId": 10, "difficulty": "medium", "score": 7000, "correctAnswers": 7, "durationMs": 95300, "createdAt": "…" }
```

Statusi, lastništvo, gostove igre, ponovljeni in sočasni zaključki, napake baze, čas in potek delujejo enako kot pri [Listen and find in Read and locate](#zaključek), prav tako veljajo iste [omejitve](#omejitve). Rezultat se pokaže na lestvici (`gameModeId=10`) in v profilu.

### Preizkus

Ko so migracije izvedene, zaženi:

```bash
npm run check:build-sentence
```

Preizkus ni odvisen od vsebine v seedu: pod svojo temo vnese 12 testnih povedi in jih na koncu izbriše. Preveri obdelavo besed, ločil in velikih črk, pravila za vsebino in povedi v seedu, mešanje brez razkritja odgovora, več pravilnih vrstnih redov, ponovljene besede, neveljavne indekse, lastništvo pri odgovoru in zaključku, nedokončane, ponovljene, sočasne in potekle igre, gostove igre, napake pri pisanju v bazo ter rezultate na lestvici in v profilu. Testne uporabnike izbriše skupaj z njihovimi rezultati.

## Uporabniški profil

Endpointi vrnejo podatke **samo prijavljenega uporabnika**. Uporabnik je vedno tisti iz žetona, parametra za izbiro drugega uporabnika ni, zato do tujih podatkov ni mogoče priti. Vsi endpointi potrebujejo glavo `Authorization: Bearer ...`.

Statistika se računa iz tabele `game_results`, v kateri je ena vrstica za vsako **končano** igro (rezultat shrani `POST /api/results` ali strežnik ob koncu časovnega izziva). Nedokončane igre niso štete.

Vsi časi so v milisekundah (`...Ms`), datumi pa v obliki ISO 8601 v UTC (npr. `2026-12-06T10:01:30.000Z`). Pretvorbo v slovenski čas naredi frontend.

### Osnovni podatki

```http
GET /api/profile
Authorization: Bearer eyJhbGciOi...
```

```json
{
  "user": {
    "id": "6f1c1f0e-8a4b-4c55-9d43-0d5f0e3c2a11",
    "email": "ucenec@primer.si",
    "username": "ucenec",
    "createdAt": "2026-11-05T10:00:00.000Z"
  }
}
```

| Polje | Tip | Opis |
| --- | --- | --- |
| `user.id` | string (uuid) | Id uporabnika |
| `user.email` | string | E-pošta, z malimi črkami |
| `user.username` | string | Uporabniško ime |
| `user.createdAt` | string (datum) | Čas registracije |

Gesla in hasha gesla API nikoli ne vrne. Če uporabnik iz veljavnega žetona ne obstaja več, endpoint vrne `401`.

### Splošna statistika

```http
GET /api/profile/stats
Authorization: Bearer eyJhbGciOi...
```

```json
{
  "gamesPlayed": 5,
  "totalScore": 28008,
  "averageScore": 5601.6,
  "bestScore": 12000,
  "totalCorrectAnswers": 35,
  "totalDurationMs": 375000,
  "lastPlayedAt": "2026-12-06T10:01:30.000Z"
}
```

| Polje | Tip | Izračun | Brez iger |
| --- | --- | --- | --- |
| `gamesPlayed` | number | Število končanih iger | `0` |
| `totalScore` | number | Vsota `score` vseh iger | `0` |
| `averageScore` | number \| null | Povprečje `score`, zaokroženo na 1 decimalko | `null` |
| `bestScore` | number \| null | Največji `score` | `null` |
| `totalCorrectAnswers` | number | Vsota `correct_answers` | `0` |
| `totalDurationMs` | number | Vsota `duration_ms` (čas igranja brez pavz) | `0` |
| `lastPlayedAt` | string (datum) \| null | Čas zadnje končane igre | `null` |

Uporabnik brez iger dobi:

```json
{ "gamesPlayed": 0, "totalScore": 0, "averageScore": null, "bestScore": null, "totalCorrectAnswers": 0, "totalDurationMs": 0, "lastPlayedAt": null }
```

Pomembno pri prikazu:

- **Točke načinov niso na isti lestvici.** Ugotovi državo da 1 točko na državo (največ 10 na igro), ostali načini do 1000 točk na vprašanje (največ 10000, časovni izziv teoretično 40000). `totalScore`, `averageScore` in `bestScore` zato mešajo različne lestvice. Za primerjave uporabi statistiko po načinih.
- **Natančnosti (deleža pravilnih odgovorov) API ne vrne**, ker število vprašanj v igri ni shranjeno: časovni izziv ima v vsaki igri drugačno število odgovorjenih vprašanj, Ugotovi državo se lahko konča predčasno. Deleža zato ni mogoče zanesljivo izračunati in naj ga frontend ne računa iz `correctAnswers`.

### Statistika po načinih igre

```http
GET /api/profile/game-modes
Authorization: Bearer eyJhbGciOi...
```

```json
{
  "gameModes": [
    {
      "gameModeId": 1,
      "gameMode": "cities",
      "name": "Glavna mesta",
      "maxScore": 10000,
      "gamesPlayed": 2,
      "totalScore": 13000,
      "averageScore": 6500,
      "bestScore": 8000,
      "totalCorrectAnswers": 13,
      "averageCorrectAnswers": 6.5,
      "bestCorrectAnswers": 8,
      "averageDurationMs": 75000
    },
    {
      "gameModeId": 2,
      "gameMode": "countries",
      "name": "Države in regije",
      "maxScore": 10000,
      "gamesPlayed": 0,
      "totalScore": 0,
      "averageScore": null,
      "bestScore": null,
      "totalCorrectAnswers": 0,
      "averageCorrectAnswers": null,
      "bestCorrectAnswers": null,
      "averageDurationMs": null
    }
  ]
}
```

(V primeru sta prikazana samo prva dva od devetih načinov.)

- Vedno vrne **vseh 9 načinov**, razvrščenih po `gameModeId` (1 Glavna mesta, 2 Države in regije, 3 Ugotovi državo, 4 Mesta, 5 Otoki, 6 Jezera, 7 Časovni izziv, 8 Poslušaj in poišči, 9 Preberi in poišči). Načini brez iger imajo `gamesPlayed: 0`, vsote `0`, povprečja in najboljše vrednosti pa `null`.
- **To so načini igre, ne kategorije vprašanj.** V `game_results` so shranjeni samo končni rezultati iger, ne posamezni odgovori, zato statistike po kategorijah vprašanj ni. Časovni izziv meša vprašanja iz vseh kategorij in je en način.
- Vse težavnosti (`easy`, `medium`, `hard`) istega načina so združene. Težavnost posamezne igre je v zgodovini.

| Polje | Tip | Izračun |
| --- | --- | --- |
| `gameModeId` | number | Številka načina, enaka kot v `GAME_MODES` na frontendu in pri lestvici |
| `gameMode` | string | Oznaka načina: `cities`, `countries`, `guess_country`, `towns`, `islands`, `lakes`, `timed_challenge`, `listen_and_find`, `read_and_locate` |
| `name` | string | Slovensko ime načina |
| `maxScore` | number | Največ točk v eni igri tega načina; uporabno za vrstico napredka (`bestScore / maxScore`). Pri časovnem izzivu (40000) je to teoretična meja vseh 40 vprašanj |
| `gamesPlayed` | number | Število končanih iger v načinu |
| `totalScore` | number | Vsota točk |
| `averageScore` | number \| null | Povprečje točk na igro, 1 decimalka |
| `bestScore` | number \| null | Največ točk v eni igri |
| `totalCorrectAnswers` | number | Vsota pravilnih odgovorov |
| `averageCorrectAnswers` | number \| null | Povprečje pravilnih odgovorov na igro, 1 decimalka |
| `bestCorrectAnswers` | number \| null | Največ pravilnih odgovorov v eni igri |
| `averageDurationMs` | number \| null | Povprečen čas igre, 1 decimalka |

### Zgodovina iger

```http
GET /api/profile/games?page=1&pageSize=2
Authorization: Bearer eyJhbGciOi...
```

```json
{
  "games": [
    {
      "id": "5c1d3e2a-0b4f-4a7e-9c11-2f3a4b5c6d7e",
      "gameModeId": 7,
      "gameMode": "timed_challenge",
      "name": "Časovni izziv",
      "difficulty": "medium",
      "score": 12000,
      "correctAnswers": 12,
      "durationMs": 60000,
      "createdAt": "2026-12-06T10:01:30.000Z"
    },
    {
      "id": "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
      "gameModeId": 1,
      "gameMode": "cities",
      "name": "Glavna mesta",
      "difficulty": "hard",
      "score": 8000,
      "correctAnswers": 8,
      "durationMs": 90000,
      "createdAt": "2026-12-05T18:20:00.000Z"
    }
  ],
  "pagination": { "page": 1, "pageSize": 2, "totalItems": 5, "totalPages": 3, "hasNextPage": true }
}
```

| Parameter | Privzeto | Dovoljeno |
| --- | --- | --- |
| `page` | `1` | Celo število ≥ 1 |
| `pageSize` | `10` | Celo število od 1 do 50 |

| Polje | Tip | Opis |
| --- | --- | --- |
| `games[].id` | string (uuid) | Id shranjenega rezultata |
| `games[].gameModeId`, `gameMode`, `name` | number, string, string | Način igre, kot pri statistiki po načinih |
| `games[].difficulty` | string | `easy`, `medium` ali `hard`; časovni izziv je vedno `medium` |
| `games[].score` | number | Točke (pri Ugotovi državo število uganjenih držav) |
| `games[].correctAnswers` | number | Število pravilnih odgovorov |
| `games[].durationMs` | number | Čas igranja brez pavz |
| `games[].createdAt` | string (datum) | Čas konca igre |
| `pagination.page`, `pageSize` | number | Zahtevana stran in velikost strani |
| `pagination.totalItems` | number | Število vseh iger uporabnika |
| `pagination.totalPages` | number | `ceil(totalItems / pageSize)`, brez iger `0` |
| `pagination.hasNextPage` | boolean | Ali obstaja naslednja stran |

- Igre so razvrščene **od najnovejše proti najstarejši** (po `createdAt`, pri enakem času po `id`), zato je vrstni red med stranmi stalen.
- Stran za zadnjo vrne `200` s prazno tabelo `games` in pravilnimi podatki o straneh.
- Uporabnik brez iger dobi:

```json
{ "games": [], "pagination": { "page": 1, "pageSize": 10, "totalItems": 0, "totalPages": 0, "hasNextPage": false } }
```

### Napake

| Status | Kdaj |
| --- | --- |
| `400` | Pri `/profile/games`: `page` ali `pageSize` ni celo število v dovoljenem razponu (npr. `0`, `-1`, `abc`, `1.5`, `pageSize=51`) ali je parameter podan večkrat. Opis je v polju `error` |
| `401` | Manjkajoč ali neveljaven žeton ali uporabnik ne obstaja več |
| `500` | Napaka na strežniku |

Vse napake imajo obliko `{ "error": "..." }`.

### Preizkus

Ko API teče (`npm run dev`) in so migracije izvedene, v drugem terminalu zaženi:

```bash
npm run check:profile
```

Preizkus ustvari dva testna uporabnika in preveri zavrnitev brez žetona, osnovne podatke brez gesla, prazen profil, izračun statistike, združevanje po načinih (tudi časovni izziv), vrstni red in strani zgodovine, neveljavne parametre, ločenost podatkov med uporabnikoma ter delovanje `POST /api/results` in lestvice. Na koncu testna uporabnika izbriše skupaj z njunimi rezultati. Drug naslov API-ja nastaviš z `API_URL`.

Zgodovina uporablja filter po `user_id`. Za zelo veliko število rezultatov bi poizvedbe pospešil indeks na `(user_id, created_at desc)`, ki zdaj ni potreben in bi zahteval novo migracijo.

## Ponastavitev baze

Ta ukaz v korenu repozitorija ustavi bazo in **izbriše vse podatke**:

```bash
docker compose down -v
```

Po tem bazo znova zaženeš in izvedeš migracije, kot je opisano zgoraj.

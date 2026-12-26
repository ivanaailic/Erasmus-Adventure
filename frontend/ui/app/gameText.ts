import type { LngLat } from '@/api/types';

export const gameText = {
  metadata: {
    title: 'Meridiani | Geografski kviz o Evropi',
    description: 'Interaktivni geografski kviz: poišči države, mesta in naravne znamenitosti Evrope na zemljevidu.',
  },
  modes: {
    capitalCities: {
      name: 'Glavna mesta',
      description: 'Poišči prestolnice evropskih držav na zemljevidu.',
    },
    countriesAndRegions: {
      name: 'Države in regije',
      description: 'Določi lego evropskih držav in regij.',
    },
    guessCountry: {
      name: 'Ugotovi državo',
      description: 'Na zemljevidu je označena država. Čim hitreje vpiši njeno ime.',
    },
    towns: {
      name: 'Mesta',
      description: 'Poišči pomembna evropska mesta na zemljevidu.',
    },
    islands: {
      name: 'Otoki',
      description: 'Poišči evropske otoke na zemljevidu.',
    },
    lakes: {
      name: 'Jezera',
      description: 'Poišči evropska jezera na zemljevidu.',
    },
    timedChallenge: {
      name: 'Time challenge',
      description: 'You have 60 seconds to answer as many questions as possible from all categories. The next question appears immediately after each answer. Login is required.',
    },
    listenAndFind: {
      name: 'Poslušaj in poišči',
      description: 'Poslušaj angleški opis kraja in ga poišči na zemljevidu.',
    },
    readAndLocate: {
      name: 'Preberi in poišči',
      description: 'Preberi angleški opis kraja in ga poišči na zemljevidu.',
    },
    buildSentence: {
      name: 'Sestavi poved',
      description: 'Iz premešanih angleških besed sestavi pravilno poved o Evropi.',
    },
    sayIt: {
      name: 'Say it: Europe',
      description: 'Poslušaj in na glas povej angleška imena evropskih krajev ali vsakdanje fraze.',
    },
    startAction: 'Začni kviz',
    loadingAction: 'Nalaganje vprašanj…',
    actionArrow: '→',
  },
  leaderboard: {
    tabsLabel: 'Lestvice po načinu igre',
    loadingState: 'Nalaganje lestvice…',
    eyebrow: 'LESTVICA',
    title: 'Najboljši rezultati',
    subtitle: 'Primerjaj svoje rezultate z drugimi.',
    periodLabel: 'TEDENSKO',
    periodsLabel: 'Obdobje lestvice',
    periods: {
      weekly: 'TEDENSKO',
      allTime: 'VSEH ČASOV',
    },
    scoreNote: 'Uvrstitev določajo točke, pri enakem številu točk hitrejši čas.',
    youLabel: 'TI',
    pointsLabel: 'točk',
    emptyState: 'Rezultatov še ni. Odigraj kviz in postavi prvega.',
    currentPlayerSummary: (rank: number) => `Trenutno si na ${rank}. mestu.`,
  },
  map: {
    loadingState: 'Nalaganje zemljevida…',
  },
  results: {
    heading: 'Konec kviza',
    pointsLabel: (maximumPoints: number) => `od ${maximumPoints} točk`,
    resultMessage: (correctAnswers: number, totalQuestions: number, percentage: number) =>
      percentage === 100
        ? 'Vsi odgovori so pravilni.'
        : `Pravilni odgovori: ${correctAnswers} od ${totalQuestions}.`,
    correctLabel: 'Pravilno',
    partiallyCorrectLabel: 'Delno',
    incorrectLabel: 'Napačno',
    reviewLabel: 'Pregled',
    answersHeading: 'Pregled odgovorov',
    questionLabel: (questionNumber: number) => `Vprašanje ${questionNumber}`,
    correctAnswerLabel: (answer: string) => `Odgovor: ${answer}`,
    pointsUnit: 'točk',
    replayLabel: 'Igraj znova',
  },
  playerName: 'Gost',
  playerPointsLabel: 'Točke',
  question: {
    label: (questionNumber: number, totalQuestions: number) => `Vprašanje ${questionNumber} od ${totalQuestions}`,
    selectedAnswerLabel: 'Izbrano:',
    checkingAnswerLabel: 'Preverjanje odgovora…',
    submitLabel: 'Oddaj odgovor',
    nextLabel: 'Naslednje vprašanje',
  },
  countryGuess: {
    label: (questionNumber: number, totalQuestions: number) => `Država ${questionNumber} od ${totalQuestions}`,
    prompt: 'Katera država je označena?',
    inputLabel: 'Ime označene države',
    placeholder: 'Vpiši ime države',
    skipLabel: 'Preskoči',
    wrongAnswer: 'Napačno. Poskusi znova ali preskoči državo.',
    previousCorrect: (country: string) => `Pravilno: ${country}`,
    previousSkipped: (country: string) => `Prejšnji odgovor: ${country}`,
    skippedAnswer: 'Brez odgovora',
    submittedAnswer: (answer: string) => `Tvoj odgovor: ${answer}`,
    hitsLabel: 'Zadetki',
    timeLabel: 'Čas',
    results: {
      pointsLabel: (totalQuestions: number) => `od ${totalQuestions} zadetkov`,
      resultMessage: (correctAnswers: number, totalQuestions: number, percentage: number) =>
        percentage === 100
          ? 'Prepoznane so vse države.'
          : `Prepoznane države: ${correctAnswers} od ${totalQuestions}.`,
      pointsUnit: 'od 1',
    },
    // Lestvica tega načina šteje uganjene države, igra ima vedno 10 držav
    leaderboard: {
      scoreNote: 'Uvrstitev določa število uganjenih držav, pri enakem številu hitrejši čas.',
      pointsLabel: 'od 10 zadetkov',
    },
  },
  // Besedila načina Poslušaj in poišči
  listenAndFind: {
    prompt: 'Kateri kraj opisuje posnetek?',
    playLabel: 'Poslušaj opis',
    replayLabel: 'Poslušaj znova',
    loading: 'Priprava posnetka…',
    speaking: 'Predvajanje…',
    unavailable: 'Predvajanje ni na voljo, zato opis preberi.',
    checkingLabel: 'Preverjanje…',
    correctLocation: 'Pravilna lokacija',
    feedback: {
      correct: 'Pravilno',
      close: 'Delno pravilno',
      incorrect: 'Napačno',
    },
    feedbackDistance: (label: string, distance: string) => `${label} · ${distance}`,
    errors: {
      questionExpired: 'Vprašanje je poteklo ali je bilo že preverjeno. Končaj igro in začni novo.',
    },
  },
  // Besedila načina Preberi in poišči
  readAndLocate: {
    prompt: 'Kateri kraj opisuje besedilo?',
    descriptionLabel: 'Angleški opis kraja',
    checkingLabel: 'Preverjanje…',
    correctLocation: 'Pravilna lokacija',
    feedback: {
      correct: 'Pravilno',
      close: 'Delno pravilno',
      incorrect: 'Napačno',
    },
    feedbackDistance: (label: string, distance: string, points: number) =>
      `${label} · ${distance} · ${points} točk`,
    errors: {
      questionExpired: 'Vprašanje je poteklo ali je bilo že preverjeno. Končaj igro in začni novo.',
    },
  },
  // Besedila načina Sestavi poved
  buildSentence: {
    label: (sentenceNumber: number, totalSentences: number) => `Poved ${sentenceNumber} od ${totalSentences}`,
    prompt: 'Sestavi poved iz premešanih besed.',
    answerLabel: 'Tvoja poved',
    wordsLabel: 'Premešane besede',
    emptyAnswer: 'Izberi besede v pravilnem vrstnem redu.',
    addWord: (word: string) => `Dodaj besedo ${word}`,
    removeWord: (word: string) => `Odstrani besedo ${word}`,
    clearLabel: 'Pobriši',
    submitLabel: 'Preveri',
    checkingLabel: 'Preverjanje…',
    nextLabel: 'Naprej',
    scoringRule: 'Točke prinese samo prvi poskus.',
    correct: (points: number) => `Pravilno · ${points} točk`,
    incorrect: (points: number) => `Napačno · ${points} točk`,
    submittedLabel: 'Tvoj odgovor:',
    retryLabel: 'Poskusi znova',
    revealLabel: 'Pokaži rešitev',
    retryNote: 'Ponovni poskusi so namenjeni vaji in ne prinesejo dodatnih točk.',
    retryWrong: 'Še ni pravilno. Popravi poved ali pokaži rešitev.',
    retryCorrect: 'Pravilno v ponovnem poskusu · brez dodatnih točk',
    solutionLabel: 'Pravilna poved:',
    alternativesLabel: 'Pravilni so tudi vrstni redi:',
    results: {
      heading: 'Konec igre Sestavi poved',
      questionLabel: (sentenceNumber: number) => `Poved ${sentenceNumber}`,
      firstAttemptCorrect: 'Pravilno v prvem poskusu.',
      firstAttemptIncorrect: 'Napačno v prvem poskusu.',
      correctAnswerLabel: (answer: string) => `Pravilna poved: ${answer}`,
      resultMessage: (correctAnswers: number, totalQuestions: number, percentage: number) =>
        percentage === 100
          ? 'Vse povedi so pravilne v prvem poskusu.'
          : `Pravilne povedi v prvem poskusu: ${correctAnswers} od ${totalQuestions}.`,
    },
    errors: {
      noSentences: 'Povedi za ta način igre še niso na voljo.',
      questionExpired: 'Poved je potekla ali je bila že preverjena. Končaj igro in začni novo.',
      otherPlayer: 'Igra pripada drugemu računu ali je prijava potekla. Končaj igro in začni novo.',
    },
  },
  // Besedila načina Say it: Europe
  sayIt: {
    chooseCategoryTitle: 'Kaj želiš vaditi?',
    chooseCategoryDescription: 'Izberi skupino angleških izrazov. Za govorjenje potrebuješ mikrofon.',
    categories: {
      places: {
        name: 'Mesta in države',
        description: 'Angleška imena evropskih mest in držav.',
      },
      phrases: {
        name: 'Vsakdanje fraze',
        description: 'Uporabne fraze za študij in življenje v tujini.',
      },
      mixed: {
        name: 'Mešano',
        description: 'Imena krajev in vsakdanje fraze v isti igri.',
      },
    },
    label: (questionNumber: number, totalQuestions: number) => `Izraz ${questionNumber} od ${totalQuestions}`,
    playLabel: 'Poslušaj izgovarjavo',
    replayLabel: 'Poslušaj znova',
    loading: 'Priprava posnetka…',
    speaking: 'Predvajanje…',
    playbackUnavailable: 'Predvajanje izgovarjave v tem brskalniku ni na voljo.',
    speakLabel: 'Govori',
    stopLabel: 'Končaj snemanje',
    cancelLabel: 'Prekliči',
    retryLabel: 'Poskusi znova',
    recognitionStatus: {
      starting: 'Priprava mikrofona… Če brskalnik vpraša, dovoli uporabo.',
      listening: 'Poslušam… Povej izraz v angleščini.',
      processing: 'Prepoznavanje govora…',
    },
    recognitionErrors: {
      noSpeech: 'Govora ni bilo mogoče prepoznati. Poskusi znova.',
      notAllowed: 'Dostop do mikrofona ni dovoljen. Omogoči ga v nastavitvah brskalnika in poskusi znova.',
      noMicrophone: 'Mikrofona ni bilo mogoče uporabiti. Preveri, ali je priključen, in poskusi znova.',
      network: 'Povezava s storitvijo za prepoznavanje govora ni uspela. Preveri internetno povezavo.',
      unavailable: 'Prepoznavanje angleškega govora v tem brskalniku ni na voljo. Poskusi z drugim brskalnikom.',
      failed: 'Prepoznavanje govora je bilo prekinjeno. Poskusi znova.',
    },
    recognitionUnsupported:
      'Ta brskalnik ne podpira prepoznavanja govora. Izgovarjavo lahko poslušaš in vadiš, vendar brez točk in shranjenega rezultata.',
    recognitionNote: 'Preveri se samo prepoznano besedilo, ne naglas. Štejejo točke prvega oddanega odgovora.',
    recognizedLabel: 'Prepoznano:',
    recognizedAnswer: (answer: string) => `Prepoznano: ${answer}`,
    expectedLabel: 'Pričakovano:',
    submitLabel: 'Preveri',
    skipLabel: 'Preskoči',
    skippedAnswer: 'Brez odgovora',
    nextLabel: 'Naprej',
    finishPracticeLabel: 'Končaj vajo',
    correct: 'Prepoznano besedilo se ujema.',
    incorrect: 'Prepoznano besedilo se ne ujema.',
    skipped: 'Izraz je preskočen.',
    retryNote: 'Ponovni poskusi so namenjeni vaji in ne prinesejo dodatnih točk.',
    retryCorrect: 'Tokrat se ujema · brez dodatnih točk',
    retryIncorrect: 'Še se ne ujema. Poslušaj izgovarjavo in poskusi znova.',
    results: {
      heading: 'Konec igre Say it: Europe',
      questionLabel: (questionNumber: number) => `Izraz ${questionNumber}`,
      correctAnswerLabel: (answer: string) => `Pričakovano: ${answer}`,
      resultMessage: (correctAnswers: number, totalQuestions: number, percentage: number) =>
        percentage === 100
          ? 'Vsi izrazi so bili prepoznani.'
          : `Prepoznani izrazi: ${correctAnswers} od ${totalQuestions}.`,
    },
    errors: {
      noContent: 'Izrazov za to skupino še ni na voljo.',
      nothingRecognized: 'Rezultat ni shranjen, ker v igri ni bil prepoznan noben odgovor.',
    },
  },
  // Besedila načina Časovni izziv
timedChallenge: {
  timerLabel: (seconds: number) => `Time remaining: ${seconds} s`,
  timerValue: (seconds: number) => `${seconds} s`,
  questionLabel: (questionNumber: number, category: string) =>
    `Question ${questionNumber} · ${category}`,

  categories: {
    cities: 'Capital cities',
    countries: 'Countries and regions',
    towns: 'Cities',
    islands: 'Islands',
    lakes: 'Lakes',
  },

  checkingLabel: 'Checking…',

  feedback: {
    yes: 'Correct',
    partially: 'Partially correct',
    no: 'Incorrect',
  },

  feedbackDistance: (label: string, distance: string) =>
    `${label} · ${distance}`,

  finishingLabel: 'Challenge completed. Saving your result…',
  loginRequired: 'Log in to save your result on the leaderboard.',
  homeLabel: 'Home',
  answeredLabel: 'Answered questions',
  stopLabel: 'Finish game',
  submitLabel: 'Submit answer',
  playerPointsLabel: 'Points',

  results: {
  language: 'en',
  heading: 'Time challenge completed',
  pointsLabel: () => 'points in 60 seconds',
  resultMessage: (correctAnswers: number, totalQuestions: number) =>
    totalQuestions === 0
      ? 'You did not answer any questions.'
      : `Correct answers: ${correctAnswers} out of ${totalQuestions}.`,
  correctLabel: 'Correct',
  partiallyCorrectLabel: 'Partially correct',
  incorrectLabel: 'Incorrect',
  reviewLabel: 'Review answers',
  answersHeading: 'Answer review',
  questionLabel: (questionNumber: number) =>
    `Question ${questionNumber}`,
  correctAnswerLabel: (answer: string) =>
    `Correct answer: ${answer}`,
  pointsUnit: 'points',
  replayLabel: 'Play again',
},

  leaderboard: {
    scoreNote: 'Ranking is based on points earned in 60 seconds.',
  },

  errors: {
    start: (error: string) =>
      `Could not start the time challenge. ${error}`,
    finish: (error: string) =>
      `Could not retrieve the result. Try selecting Finish game again. ${error}`,
    sessionExpired:
      'Your session has expired. Log in again and start a new challenge.',
  },
},
  errors: {
    unknown: 'Prišlo je do napake. Poskusi znova.',
    mapApiFallback: (error: string) =>
      `Podatkov zemljevida ni bilo mogoče naložiti iz API-ja. Uporabljen bo priloženi zemljevid. ${error}`,
    leaderboardUnavailable: (error: string) => `Lestvica trenutno ni na voljo. ${error}`,
    noQuestions: 'Za ta način igre še ni na voljo vprašanj.',
    loadQuestions: (error: string) => `Vprašanj ni bilo mogoče naložiti. ${error}`,
    checkAnswer: (error: string) => `Odgovora ni bilo mogoče preveriti. ${error}`,
    updateGame: (error: string) => `Igre ni bilo mogoče posodobiti. ${error}`,
    saveResult: (error: string) => `Rezultata ni bilo mogoče shraniti. ${error}`,
  },
  feedback: {
    correct: 'Pravilno!',
    partiallyCorrect: 'Delno pravilno — odgovor je blizu.',
    correctLocation: (coordinates: string) => `Pravilna lokacija je ${coordinates}.`,
  },
  instructions: {
    backLabel: 'Nazaj',
    eyebrow: 'NAVODILA',
    title: 'Kako poteka kviz',
    description: 'Izberi način igre, poišči odgovore na zemljevidu in zbiraj točke.',
    steps: [
      {
        title: 'Izberi način igre.',
        description: 'Vsak kviz ima deset vprašanj.',
      },
      {
        title: 'Poišči odgovor.',
        description: 'Preberi vprašanje in namig ter na zemljevidu označi lokacijo.',
      },
      {
        title: 'Oddaj odgovor in zbiraj točke.',
        description: 'Bližje kot je odgovor pravi lokaciji, več točk prinese.',
      },
    ],
  },
  controls: {
    pause: 'Začasno ustavi igro',
    stop: 'Končaj igro',
    back: 'Nazaj',
    pausedEyebrow: 'PREMOR',
    readyEyebrow: 'NOV KVIZ',
    pausedTitle: 'Igra je začasno ustavljena',
    chooseModeTitle: 'Izberi način igre',
    pausedDescription: 'Nadaljuj trenutno igro ali začni novo.',
    chooseModeDescription: 'Preizkusi svoje znanje geografije Evrope.',
    resume: 'Nadaljuj igro',
    newGame: 'Začni novo igro',
  },
  auth: {
    eyebrow: 'MERIDIANI',
    openLabel: 'Prijava',
    logoutLabel: 'Odjava',
    closeLabel: 'Zapri',
    emailLabel: 'E-pošta',
    usernameLabel: 'Uporabniško ime',
    passwordLabel: 'Geslo',
    passwordHint: 'Vsaj 8 znakov',
    showPassword: 'Pokaži geslo',
    hidePassword: 'Skrij geslo',
    login: {
      title: 'Prijava',
      description: 'Prijavi se z e-pošto in geslom.',
      submit: 'Prijavi se',
      switchQuestion: 'Še nimaš računa?',
      switchAction: 'Registriraj se',
    },
    register: {
      title: 'Nov račun',
      description: 'Z računom se tvoji rezultati shranijo na lestvico.',
      submit: 'Ustvari račun',
      switchQuestion: 'Že imaš račun?',
      switchAction: 'Prijavi se',
    },
    errors: {
      email: 'Vpiši veljaven e-poštni naslov.',
      username: 'Uporabniško ime ima od 3 do 50 znakov: črke, številke, pike, vezaje in podčrtaje.',
      passwordRequired: 'Vpiši geslo.',
      passwordLength: 'Geslo mora imeti od 8 do 128 znakov.',
      unavailable: 'Strežnik trenutno ni dosegljiv. Poskusi znova.',
    },
  },
  footer: {
    name: 'Meridiani',
    description: 'Šolski projekt',
  },
} as const;

export const formatTime = (milliseconds: number) => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${Math.floor(totalSeconds / 60)}:${seconds}`;
};

export const formatCoordinates = ({ lng, lat }: LngLat) => `${lat.toFixed(2)}, ${lng.toFixed(2)}`;

export const formatPlaceName = (city: string | undefined, country: string | undefined, coordinates: LngLat) =>
  city && country ? `${city}, ${country}` : (country ?? formatCoordinates(coordinates));

import type { LngLat } from '@/api/types';

export const gameText = {
  metadata: {
  title: 'Erasmus Adventure | English and European Geography',
  description: 'Explore Europe and practise English through interactive educational games.',
  },
    modes: {
    capitalCities: {
      name: 'Capital cities',
      description: 'Find European capitals on the map.',
    },
    countriesAndRegions: {
      name: 'Countries and regions',
      description: 'Locate European countries and regions on the map.',
    },
    guessCountry: {
      name: 'Guess the country',
      description: 'Identify the highlighted country as quickly as possible.',
    },
    towns: {
      name: 'Cities',
      description: 'Find major European cities on the map.',
    },
    islands: {
      name: 'Islands',
      description: 'Find European islands on the map.',
    },
    lakes: {
      name: 'Lakes',
      description: 'Find European lakes on the map.',
    },
    timedChallenge: {
      name: 'Time challenge',
      description: 'You have 60 seconds to answer as many questions as possible from all categories. The next question appears immediately after each answer. Login is required.',
    },
    listenAndFind: {
      name: 'Listen and find',
      description: 'Listen to an English description and find the place on the map.',
    },
    readAndLocate: {
      name: 'Read and locate',
      description: 'Read an English description and find the place on the map.',
    },
    buildSentence: {
      name: 'Build a sentence: Europe',
      description: 'Arrange the shuffled English words into a correct sentence about Europe.',
    },
    sayIt: {
      name: 'Say it: Europe',
      description: 'Listen to and pronounce English names of European places and everyday phrases.',
    },
    startAction: 'Start quiz',
    loadingAction: 'Loading questions…',
    actionArrow: '→',
    },
    leaderboard: {
    tabsLabel: 'Leaderboards by game mode',
    loadingState: 'Loading leaderboard…',
    eyebrow: 'LEADERBOARD',
    title: 'Top scores',
    subtitle: 'Compare your results with other players.',
    periodLabel: 'WEEKLY',
    periodsLabel: 'Leaderboard period',
    periods: {
      weekly: 'WEEKLY',
      allTime: 'ALL TIME',
    },
    scoreNote: 'Ranking is based on points. Ties are broken by the faster completion time.',
    youLabel: 'YOU',
    pointsLabel: 'points',
    emptyState: 'No results yet. Play a quiz and set the first score.',
    currentPlayerSummary: (rank: number) =>
      `Your current rank is ${rank}.`,
  },
  map: {
    loadingState: 'Loading map…',
  },
 results: {
  heading: 'Quiz completed',
  pointsLabel: (maximumPoints: number) =>
    `out of ${maximumPoints} points`,
  resultMessage: (
    correctAnswers: number,
    totalQuestions: number,
    percentage: number
  ) =>
    percentage === 100
      ? 'All answers are correct.'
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
  playerName: 'Guest',
  playerPointsLabel: 'Points',
  question: {
    label: (questionNumber: number, totalQuestions: number) =>
      `Question ${questionNumber} of ${totalQuestions}`,
    selectedAnswerLabel: 'Selected:',
    checkingAnswerLabel: 'Checking answer…',
    submitLabel: 'Submit answer',
    nextLabel: 'Next question',
  },
  countryGuess: {
    label: (questionNumber: number, totalQuestions: number) =>
      `Country ${questionNumber} of ${totalQuestions}`,
    prompt: 'Which country is highlighted?',
    inputLabel: 'Name of the highlighted country',
    placeholder: 'Enter the country name',
    skipLabel: 'Skip',
    wrongAnswer: 'Incorrect. Try again or skip the country.',
    previousCorrect: (country: string) =>
      `Correct: ${country}`,
    previousSkipped: (country: string) =>
      `Previous answer: ${country}`,
    skippedAnswer: 'No answer',
    submittedAnswer: (answer: string) =>
      `Your answer: ${answer}`,
    hitsLabel: 'Correct guesses',
    timeLabel: 'Time',
    results: {
      pointsLabel: (totalQuestions: number) =>
        `out of ${totalQuestions} correct guesses`,
      resultMessage: (
        correctAnswers: number,
        totalQuestions: number,
        percentage: number
      ) =>
        percentage === 100
          ? 'All countries were identified.'
          : `Countries identified: ${correctAnswers} out of ${totalQuestions}.`,
      pointsUnit: 'out of 1',
    },
    // Lestvica tega načina šteje uganjene države, igra ima vedno 10 držav
    leaderboard: {
      scoreNote: 'Ranking is based on correct guesses. Ties are broken by the faster completion time.',
      pointsLabel: 'out of 10 correct guesses',
    },
  },
  // Besedila načina Poslušaj in poišči
  listenAndFind: {
    prompt: 'Which place is being described?',
    playLabel: 'Listen to the description',
    replayLabel: 'Listen again',
    loading: 'Preparing audio…',
    speaking: 'Playing audio…',
    unavailable: 'Audio playback is unavailable. Read the description instead.',
    checkingLabel: 'Checking…',
    correctLocation: 'Correct location',
    feedback: {
      correct: 'Correct',
      close: 'Partially correct',
     incorrect: 'Incorrect',
    },
    feedbackDistance: (label: string, distance: string) =>
      `${label} · ${distance}`,
    errors: {
      questionExpired: 'This question has expired or has already been checked. End the game and start a new one.',
    },
  },
  // Besedila načina Preberi in poišči
  readAndLocate: {
    prompt: 'Which place is described in the text?',
    descriptionLabel: 'English description',
    checkingLabel: 'Checking…',
    correctLocation: 'Correct location',
    feedback: {
      correct: 'Correct',
      close: 'Partially correct',
      incorrect: 'Incorrect',
    },
    feedbackDistance: (label: string, distance: string, points: number) =>
      `${label} · ${distance} · ${points} points`,
    errors: {
      questionExpired: 'This question has expired or has already been checked. End the game and start a new one.',
    },
  },
  // Besedila načina Sestavi poved
   buildSentence: {
    label: (sentenceNumber: number, totalSentences: number) =>
      `Sentence ${sentenceNumber} of ${totalSentences}`,
    prompt: 'Arrange the shuffled words into a sentence.',
    answerLabel: 'Your sentence',
    wordsLabel: 'Shuffled words',
    emptyAnswer: 'Select the words in the correct order.',
    addWord: (word: string) => `Add word ${word}`,
    removeWord: (word: string) => `Remove word ${word}`,
    clearLabel: 'Clear',
    submitLabel: 'Check answer',
    checkingLabel: 'Checking…',
    nextLabel: 'Next',
    scoringRule: 'Only the first attempt earns points.',
    correct: (points: number) => `Correct · ${points} points`,
    incorrect: (points: number) => `Incorrect · ${points} points`,
    submittedLabel: 'Your answer:',
    retryLabel: 'Try again',
    revealLabel: 'Show solution',
    retryNote: 'Additional attempts are for practice and do not earn extra points.',
    retryWrong: 'Not quite right. Correct the sentence or view the solution.',
    retryCorrect: 'Correct on retry · no additional points',
    solutionLabel: 'Correct sentence:',
    alternativesLabel: 'Other accepted word orders:',
    results: {
      heading: 'Build a sentence: Europe completed',
      questionLabel: (sentenceNumber: number) =>
        `Sentence ${sentenceNumber}`,
      firstAttemptCorrect: 'Correct on the first attempt.',
      firstAttemptIncorrect: 'Incorrect on the first attempt.',
      correctAnswerLabel: (answer: string) =>
        `Correct sentence: ${answer}`,
      resultMessage: (
        correctAnswers: number,
        totalQuestions: number,
        percentage: number
      ) =>
        percentage === 100
          ? 'All sentences were correct on the first attempt.'
          : `Correct sentences on the first attempt: ${correctAnswers} out of ${totalQuestions}.`,
    },
    errors: {
      noSentences: 'No sentences are available for this game mode yet.',
      questionExpired: 'This sentence has expired or has already been checked. End the game and start a new one.',
      otherPlayer: 'This game belongs to another account or your session has expired. End the game and start a new one.',
    },
  },
  // Besedila načina Say it: Europe
  // Besedila načina Say it: Europe
sayIt: {
    chooseCategoryTitle: 'What would you like to practise?',
    chooseCategoryDescription: 'Choose a group of English expressions. You will need a microphone to speak.',
    categories: {
      places: {
        name: 'Cities and countries',
        description: 'English names of European cities and countries.',
      },
      phrases: {
        name: 'Everyday phrases',
        description: 'Useful phrases for studying and living abroad.',
      },
      mixed: {
        name: 'Mixed',
        description: 'Place names and everyday phrases in the same game.',
      },
    },
    label: (questionNumber: number, totalQuestions: number) =>
      `Expression ${questionNumber} of ${totalQuestions}`,
    playLabel: 'Listen to the pronunciation',
    replayLabel: 'Listen again',
    loading: 'Preparing audio…',
    speaking: 'Playing audio…',
    playbackUnavailable: 'Pronunciation playback is unavailable in this browser.',
    speakLabel: 'Speak',
    stopLabel: 'Stop recording',
    cancelLabel: 'Cancel',
    retryLabel: 'Try again',
    recognitionStatus: {
      starting: 'Preparing microphone… Allow access if prompted by your browser.',
      listening: 'Listening… Say the expression in English.',
      processing: 'Recognising speech…',
    },
    recognitionErrors: {
      noSpeech: 'No speech could be recognised. Try again.',
      notAllowed: 'Microphone access is denied. Enable it in your browser settings and try again.',
      noMicrophone: 'The microphone could not be accessed. Check that it is connected and try again.',
      network: 'Could not connect to the speech recognition service. Check your internet connection.',
      unavailable: 'English speech recognition is unavailable in this browser. Try another browser.',
      failed: 'Speech recognition was interrupted. Try again.',
    },
    recognitionUnsupported:
      'This browser does not support speech recognition. You can listen to and practise pronunciation, but you cannot earn points or save your result.',
    recognitionNote: 'Only the recognised text is checked, not your accent. Only the first submitted answer earns points.',
    recognizedLabel: 'Recognised:',
    recognizedAnswer: (answer: string) =>
      `Recognised: ${answer}`,
    expectedLabel: 'Expected:',
    submitLabel: 'Check answer',
    skipLabel: 'Skip',
    skippedAnswer: 'No answer',
    nextLabel: 'Next',
    finishPracticeLabel: 'Finish practice',
    correct: 'The recognised text matches.',
    incorrect: 'The recognised text does not match.',
    skipped: 'Expression skipped.',
    retryNote: 'Additional attempts are for practice and do not earn extra points.',
    retryCorrect: 'Correct this time · no additional points',
    retryIncorrect: 'Still not a match. Listen to the pronunciation and try again.',
    results: {
      heading: 'Say it: Europe completed',
      questionLabel: (questionNumber: number) =>
        `Expression ${questionNumber}`,
      correctAnswerLabel: (answer: string) =>
        `Expected: ${answer}`,
      resultMessage: (
        correctAnswers: number,
        totalQuestions: number,
        percentage: number
      ) =>
        percentage === 100
          ? 'All expressions were recognised.'
          : `Recognised expressions: ${correctAnswers} out of ${totalQuestions}.`,
    },
    errors: {
      noContent: 'No expressions are available for this category yet.',
      nothingRecognized: 'Your result was not saved because no answers were recognised during the game.',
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
    unknown: 'Something went wrong. Try again.',
    mapApiFallback: (error: string) =>
      `Map data could not be loaded from the API. The bundled map will be used instead. ${error}`,
    leaderboardUnavailable: (error: string) =>
      `The leaderboard is currently unavailable. ${error}`,
    noQuestions: 'No questions are available for this game mode yet.',
    loadQuestions: (error: string) =>
      `Could not load questions. ${error}`,
    checkAnswer: (error: string) =>
      `Could not check the answer. ${error}`,
    updateGame: (error: string) =>
      `Could not update the game. ${error}`,
    saveResult: (error: string) =>
      `Could not save the result. ${error}`,
  },
  feedback: {
    correct: 'Correct!',
    partiallyCorrect: 'Partially correct — your answer is close.',
    correctLocation: (coordinates: string) =>
      `The correct location is ${coordinates}.`,
  },
  instructions: {
    backLabel: 'Back',
    eyebrow: 'INSTRUCTIONS',
    title: 'How to play',
    description: 'Choose a game mode, find answers on the map and earn points.',
    steps: [
      {
        title: 'Choose a game mode.',
        description: 'Each standard geography quiz contains ten questions.',
      },
      {
        title: 'Find the answer.',
        description: 'Read the question and hint, then select a location on the map.',
      },
      {
        title: 'Submit your answer and earn points.',
        description: 'The closer your answer is to the correct location, the more points you earn.',
      },
    ],
  },
  controls: {
    pause: 'Pause game',
    stop: 'Finish game',
    back: 'Back',
    pausedEyebrow: 'PAUSED',
    readyEyebrow: 'NEW QUIZ',
    pausedTitle: 'Game paused',
    chooseModeTitle: 'Choose a game mode',
    pausedDescription: 'Resume your current game or start a new one.',
    chooseModeDescription: 'Explore European geography and practise your English.',
    resume: 'Resume game',
    newGame: 'Start a new game',
  },
  auth: {
    eyebrow: 'ERASMUS ADVENTURE',
    openLabel: 'Log in',
    logoutLabel: 'Log out',
    closeLabel: 'Close',
    emailLabel: 'Email',
    usernameLabel: 'Username',
    passwordLabel: 'Password',
    passwordHint: 'At least 8 characters',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    login: {
      title: 'Log in',
      description: 'Log in with your email and password.',
      submit: 'Log in',
      switchQuestion: "Don't have an account yet?",
      switchAction: 'Register',
    },
    register: {
      title: 'Create an account',
      description: 'Create an account to save your results on the leaderboard.',
      submit: 'Create account',
      switchQuestion: 'Already have an account?',
      switchAction: 'Log in',
    },
    errors: {
      email: 'Enter a valid email address.',
      username: 'Your username must contain 3 to 50 characters: letters, numbers, dots, hyphens and underscores.',
      passwordRequired: 'Enter your password.',
      passwordLength: 'Your password must contain 8 to 128 characters.',
      unavailable: 'The server is currently unavailable. Try again.',
    },
  },
  footer: {
    name: 'Erasmus Adventure',
    description: 'University project',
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

import { LISTEN_AND_FIND_TOPIC } from "../db/seedEnglishContents.js";
import { createLocationGameRouter } from "./locationGame.js";

// Zaledje igre Listen and find
export const listenAndFindRouter = createLocationGameRouter(LISTEN_AND_FIND_TOPIC);
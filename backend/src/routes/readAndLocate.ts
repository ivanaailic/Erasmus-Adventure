import { READ_AND_LOCATE_TOPIC } from "../db/seedEnglishContents.js";
import { READ_AND_LOCATE_GAME_MODE_ID } from "../gameModes.js";
import { createLocationGameRouter } from "./locationGame.js";

// Zaledje igre Read and locate
export const readAndLocateRouter = createLocationGameRouter(READ_AND_LOCATE_TOPIC, READ_AND_LOCATE_GAME_MODE_ID);

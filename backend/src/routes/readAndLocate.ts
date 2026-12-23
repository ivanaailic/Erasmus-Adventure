import { READ_AND_LOCATE_TOPIC } from "../db/seedEnglishContents.js";
import { createLocationGameRouter } from "./locationGame.js";

// Zaledje igre Read and locate
export const readAndLocateRouter = createLocationGameRouter(READ_AND_LOCATE_TOPIC);
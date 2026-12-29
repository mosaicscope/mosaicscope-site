// The open model runs here, off the main thread, so typing never waits for it.
import { WebWorkerMLCEngineHandler } from "./vendor/web-llm.mjs";
const handler = new WebWorkerMLCEngineHandler();
onmessage = (msg) => handler.onmessage(msg);

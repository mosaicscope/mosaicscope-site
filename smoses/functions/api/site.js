// /api/site?url=…  The latest stories from a website the user added in Settings.
import { answer, scanSite } from "../../lib/web.js";
export const onRequestGet = (ctx) => answer(ctx, scanSite, 110);

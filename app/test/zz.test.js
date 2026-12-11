import { it } from "vitest";
import { sinaisGregg } from "../src/motor/gregg.js";
it("w", () => { for (const w of (process.env.W || "").split(",")) console.log("W", w, "|", sinaisGregg(w, { ate: 4 }).ids.join(" · ")); });

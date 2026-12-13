import { describe, it, expect } from "vitest";
import { adiantadas, tracar } from "../src/motor/index.js";

describe("formas adiantadas (regra que a lição ainda não ensinou)", () => {
  it("amar na lição 1 ganha forma curta no cap. VII (R) e a nota diz qual", () => {
    const ad = adiantadas("gregg", { palavra: "amar", cap: 1 });
    expect(ad.formas.length).toBeGreaterThan(0);
    expect(ad.nota.cap).toBe(7);
    expect(ad.nota.romano).toBe("VII");
    expect(ad.formas[0].rotulos).not.toEqual(tracar("gregg", { palavra: "amar", cap: 1 }).rotulos);
  });
  it("palavra sem regra adiante não tem nota", () => {
    expect(adiantadas("gregg", { palavra: "cama", cap: 1 })).toEqual({ formas: [], nota: null });
  });
  it("sem capítulo, ou com sinais/abrev, ou outro sistema: nada", () => {
    expect(adiantadas("gregg", { palavra: "amar" }).nota).toBeNull();
    expect(adiantadas("gregg", { palavra: "amar", cap: 1, sinais: ["A"] }).nota).toBeNull();
    expect(adiantadas("maron", { palavra: "amar", cap: 1 }).nota).toBeNull();
  });
  it("na lição do capítulo a forma curta já é a da lição", () => {
    expect(adiantadas("gregg", { palavra: "calar", cap: 9 }).formas.every(f => f.cap > 9)).toBe(true);
  });
});

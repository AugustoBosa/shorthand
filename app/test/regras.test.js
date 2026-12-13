import { describe, it, expect } from "vitest";
import { mudancas, regrasOk, palavrasCom } from "../src/palavras.js";
import { REGRAS } from "../src/regras.js";

describe("regras do motor por capítulo", () => {
  it("mudancas: capítulos em que os sinais mudam", () => {
    expect(mudancas("gato")).toContain(3);
    expect(mudancas("cama")).toEqual([]);
  });
  it("regrasOk exige a regra ensinada (grafia e mudança do motor)", () => {
    expect(regrasOk("gato", 3, [])).toBe(false);
    expect(regrasOk("gato", 2, [])).toBe(true); // a mudança é do cap. 3, ainda não ligado
    expect(regrasOk("manga", 1, [])).toBe(false);
    expect(regrasOk("manga", 1, ["nasal"])).toBe(true);
    expect(regrasOk("gato", 3, ["nasal"])).toBe(false);
    expect(regrasOk("gato", 3, ["o-final"])).toBe(true);
    // "como" usa duas regras do cap. 3: espera as duas
    expect(regrasOk("como", 3, ["o-final"])).toBe(false);
    expect(regrasOk("como", 3, ["o-deitado"])).toBe(false);
    expect(regrasOk("como", 3, ["o-final", "o-deitado"])).toBe(true);
    // M antes de P/B é regra só de grafia: "tampa" espera o m-pb
    expect(regrasOk("tampa", 3, ["nasal"])).toBe(false);
    expect(regrasOk("tampa", 3, ["nasal", "m-pb"])).toBe(true);
  });
  it("palavrasCom: so pede só palavras em que a regra se aplica", () => {
    const ws = palavrasCom(["A", "M", "N", "K", "G"], 1, { regras: ["nasal"], so: "nasal", max: 200 });
    expect(ws.length).toBeGreaterThan(0);
    ws.forEach(w => expect(REGRAS.nasal.casa(w), w).toBe(true));
  });
});

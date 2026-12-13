import { describe, it, expect } from "vitest";
import { CANDIDATAS, sinaisDe, palavrasCom } from "../src/palavras.js";

const I = ["A", "K", "M", "G", "N", "R", "L", "T", "D", "Ê", "É", "I"];

describe("palavras", () => {
  it("candidatas são palavras soltas, minúsculas e sem repetição", () => {
    expect(CANDIDATAS.length).toBeGreaterThan(1000);
    expect(new Set(CANDIDATAS).size).toBe(CANDIDATAS.length);
    CANDIDATAS.slice(0, 200).forEach(w => expect(w).toMatch(/^\p{Ll}+$/u));
  });
  it("sinaisDe usa o motor estrito", () => {
    expect(sinaisDe("cama", 1)).toEqual(["K", "A", "M", "A"]);
    expect(sinaisDe("dado", 1).at(-1)).toMatch(/^[OÓÔ]/); // -o só cai no cap. III
  });
  it("palavrasCom só devolve palavras com sinais ensinados", () => {
    const ws = palavrasCom(["A", "K", "M"], 1);
    expect(ws).toContain("cama");
    ws.forEach(w => sinaisDe(w, 1).forEach(s => expect(["A", "K", "M"]).toContain(s)));
  });
  it("foco: a palavra precisa ter ao menos um sinal do foco; curtas primeiro", () => {
    const ws = palavrasCom(I, 1, { foco: ["G"] });
    expect(ws.length).toBeGreaterThanOrEqual(3);
    ws.forEach(w => expect(sinaisDe(w, 1)).toContain("G"));
    expect(ws[0].length).toBeLessThanOrEqual(ws.at(-1).length);
  });
  it("ENT e ditongos ainda não ensinados excluem a palavra", () => {
    expect(palavrasCom(I, 1)).not.toContain("canta");
    expect(palavrasCom(I, 1)).not.toContain("pai");
  });
});

import { describe, it, expect } from "vitest";
import { palavrasDoDitado, itensDa } from "../src/sessao.js";
import { vazio } from "../src/progresso.js";
import { trilhas } from "../src/trilhas/index.js";
import maron from "../src/trilhas/maron.json";

describe("ditado", () => {
  it("sem lição feita, usa só a primeira lição", () => {
    const l = palavrasDoDitado(maron, vazio(), 10, () => 0.5);
    const primeira = itensDa(maron.licoes[0]).map(i => i.palavra);
    expect(l).toHaveLength(10);
    l.forEach(i => expect(primeira).toContain(i.palavra));
  });

  it("com lições feitas, usa também a seguinte liberada, sem repetir", () => {
    const p = { ...vazio(), licoes: { "maron-1": { concluida: true, melhor: 8 } } };
    const l = palavrasDoDitado(maron, p, 15, () => 0.3);
    const ate2 = maron.licoes.slice(0, 2).flatMap(itensDa).map(i => i.palavra);
    expect(new Set(l.map(i => i.palavra)).size).toBe(15);
    l.forEach(i => expect(ate2).toContain(i.palavra));
  });

  it("mantém os sinais escolhidos à mão do Gregg", () => {
    const l = palavrasDoDitado(trilhas.gregg, vazio(), 8, () => 0.1);
    const original = trilhas.gregg.licoes[0].palavras.filter(w => typeof w !== "string");
    expect(l.some(i => i.sinais)).toBe(true);
    l.forEach(i => { const o = original.find(x => x.palavra === i.palavra); if (o) expect(i.sinais).toEqual(o.sinais); });
  });
});

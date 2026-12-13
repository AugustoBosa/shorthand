import { describe, it, expect } from "vitest";
import { curso } from "../src/curso.js";
import { montarPasso, montarDesafioUnidade, montarNivelamento, montarReforco, montarPraticar, taxa, PASSOS } from "../src/modulo.js";

const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const TIPOS = ["som", "escolha"];
const F = curso.unidades[0];

describe("módulo", () => {
  it.each(F.modulos.map(m => [m.id, m]))("%s: todo passo tem 3+ questões válidas", (_, m) => {
    for (const passo of PASSOS.slice(1)) {
      const qs = montarPasso(m, passo, { rng: rng(), limiteMs: 9000 });
      expect(qs.length, `${m.id} ${passo}`).toBeGreaterThanOrEqual(3);
      qs.forEach(q => expect(TIPOS).toContain(q.tipo));
      qs.forEach(q => expect(q.opcoes.length).toBeGreaterThanOrEqual(2));
    }
  });

  it("ver usa 2 opções; ritmo leva o limite de tempo", () => {
    const m = F.modulos.find(x => x.id === "F.05");
    montarPasso(m, "ver", { rng: rng(), reforco: ["t"] }).filter(q => q.modo === "som").forEach(q => expect(q.opcoes).toHaveLength(2));
    montarPasso(m, "ritmo", { rng: rng(), limiteMs: 9000 }).forEach(q => expect(q.limiteMs).toBe(9000));
  });

  it("reforço mistura até 2 sons fracos, fora do ritmo", () => {
    const m = F.modulos.find(x => x.id === "F.02");
    const qs = montarPasso(m, "distinguir", { rng: rng(), reforco: ["p", "b", "t"] });
    expect(qs.filter(q => q.reforco).map(q => q.sons[0])).toEqual(["p", "b"]);
    expect(montarPasso(m, "ritmo", { rng: rng(), reforco: ["p"], limiteMs: 9000 }).some(q => q.reforco)).toBe(false);
  });

  it("desafio: até 12, todas com tempo", () => {
    const qs = montarDesafioUnidade(F, { rng: rng(), limiteMs: 8000 });
    expect(qs.length).toBeGreaterThanOrEqual(10);
    expect(qs.length).toBeLessThanOrEqual(12);
    qs.forEach(q => expect(q.limiteMs).toBe(8000));
  });

  it("nivelamento: 2 questões por módulo, marcadas com o módulo", () => {
    const qs = montarNivelamento(F, rng());
    expect(qs).toHaveLength(F.modulos.length * 2);
    expect(new Set(qs.map(q => q.modulo)).size).toBe(F.modulos.length);
  });

  it("reforço de par só oferece os dois sons", () => {
    montarReforco(["p", "b"], rng()).filter(q => q.modo === "som").forEach(q => expect(q.opcoes.sort()).toEqual(["b", "p"]));
  });

  it("praticar ignora conceitos que não são sons", () => {
    expect(montarPraticar(["p", "K", "xyz"], rng()).every(q => q.sons.includes("p"))).toBe(true);
  });

  it("taxa só conta questões normais", () => {
    expect(taxa([{ q: {}, certo: true }, { q: {}, certo: false }, { q: { facil: true }, certo: false }])).toBe(0.5);
    expect(taxa([])).toBe(1);
    expect(taxa([{ q: {}, certo: true }, { q: { reforco: true }, certo: false }])).toBe(1);
    expect(montarPasso(F.modulos[0], "guia", { rng: rng(), reforco: ["p"] })).toEqual([]);
  });
});

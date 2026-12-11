import { describe, it, expect } from "vitest";
import { trilhas, acharLicao } from "../src/trilhas/index.js";
import { tracar } from "../src/motor/index.js";

const itens = l => l.palavras.map(p => (typeof p === "string" ? { palavra: p } : p));

describe.each(Object.values(trilhas))("trilha $id", trilha => {
  it("ids de lição únicos e com prefixo da trilha", () => {
    const ids = trilha.licoes.map(l => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id.startsWith(trilha.id + "-")).toBe(true);
  });

  it("cada lição tem regra e ao menos 6 palavras", () => {
    for (const l of trilha.licoes) {
      expect(l.regra.length).toBeGreaterThan(20);
      expect(l.palavras.length).toBeGreaterThanOrEqual(6);
    }
  });

  it("toda palavra desenha sem aviso e só com sinais já ensinados", () => {
    const ensinados = new Set();
    for (const l of trilha.licoes) {
      l.sinaisNovos.forEach(s => ensinados.add(s));
      for (const item of itens(l)) {
        const t = tracar(trilha.id, item);
        expect(t.montado, item.palavra).not.toBeNull();
        expect(t.avisos, item.palavra).toEqual([]);
        for (const r of t.rotulos) expect(ensinados.has(r), `${l.id} ${item.palavra}: ${r}`).toBe(true);
      }
    }
  });
});

it("acharLicao", () => {
  expect(acharLicao("maron-2").indice).toBe(1);
  expect(acharLicao("nada-1")).toBeNull();
});

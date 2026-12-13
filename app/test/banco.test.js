import { describe, it, expect } from "vitest";
import { trilhas as todas } from "../src/trilhas/index.js";
import { soSinais } from "./soSinais.js";
const trilhas = Object.fromEntries(Object.entries(todas).map(([k, t]) => [k, soSinais(t)]));
import { tracar } from "../src/motor/index.js";
import { itensBanco } from "../src/sessao.js";

// o material adicional (abreviaturas) não tem banco: as formas saem da regra de abrev.js
const t = { ...trilhas.gregg, licoes: trilhas.gregg.licoes.filter(l => !l.adicional) };

describe("banco de palavras do Gregg (tools/gregg-banco)", () => {
  it("cada lição tem 300 palavras no banco; só a lição 1 fica abaixo (poucos sinais)", () => {
    for (const l of t.licoes) {
      if (l.id === "gregg-1") expect(l.banco.length).toBeGreaterThan(150);
      else expect(l.banco.length, l.id).toBe(300);
    }
  });

  it("nenhuma palavra do banco se repete, nem entre lições nem com as palavras de abertura", () => {
    const banco = t.licoes.flatMap(l => l.banco.map(b => b.palavra));
    const abertura = new Set(t.licoes.flatMap(l => l.palavras.map(p => p.palavra ?? p)));
    expect(new Set(banco).size).toBe(banco.length);
    expect(banco.filter(w => abertura.has(w))).toEqual([]);
  });

  it("amostra: o desenho confere com os sinais guardados e usa só sinais já ensinados", () => {
    const ensinados = new Set();
    for (const l of t.licoes) {
      l.sinaisNovos.forEach(s => ensinados.add(s));
      const itens = itensBanco(l);
      for (const k of [0, 1, 2, 3, 4].map(i => Math.floor((i * (itens.length - 1)) / 4))) {
        const item = itens[k], r = tracar(t.id, item);
        expect(r.montado, `${l.id} ${item.palavra}`).not.toBeNull();
        expect(r.avisos, item.palavra).toEqual([]);
        expect(r.rotulos, `${l.id} ${item.palavra}`).toEqual(item.rotulos);
        for (const x of r.rotulos) expect(ensinados.has(x), `${l.id} ${item.palavra}: ${x}`).toBe(true);
      }
    }
  });
});

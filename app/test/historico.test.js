// app/test/historico.test.js
import { describe, it, expect } from "vitest";
import { reduzirTracos, resumo, eventoDe, confusoes, fracos, historicoValido, filtrar } from "../src/historico.js";

const ev = (gabarito, dada, certo, extra = {}) => ({ tipo: "som", modulo: "F.05", passo: "ver", ts: 1, tentativa: 1, gabarito, dada, certo, conceitos: [gabarito], ...extra });

describe("histórico", () => {
  it("reduzirTracos guarda no máximo ~n pontos inteiros, com o último de cada traço", () => {
    const linha = Array.from({ length: 100 }, (_, i) => [i + 0.4, i * 2 + 0.6]);
    const r = reduzirTracos([linha, linha, linha], 50);
    expect(r.flat().length).toBeLessThanOrEqual(56);
    expect(r[0].at(-1)).toEqual([99, 199]);
    expect(Number.isInteger(r[1][3][0])).toBe(true);
  });

  it("resumo de uma questão de som e de uma de palavra", () => {
    expect(resumo({ tipo: "som", modo: "som", sons: ["p"], resposta: "p", ex: "pato", opcoes: ["p", "b"] }))
      .toEqual({ tipo: "som", modo: "som", pergunta: "pato", opcoes: ["p", "b"], gabarito: "p", conceitos: ["p"] });
    expect(resumo({ tipo: "tela", item: { palavra: "cama" } }).gabarito).toBe("cama");
  });

  it("eventoDe junta questão, resposta e contexto", () => {
    const e = eventoDe({ tipo: "som", modo: "som", sons: ["p"], resposta: "p", ex: "pato", opcoes: ["p", "b"], limiteMs: 9000 },
      { certo: false, dada: "b", tempoMs: 1200, estourou: false, tentativa: 1 },
      { sessao: "s1", unidade: "F", modulo: "F.05", passo: "ver", viuGuia: true });
    expect(e).toMatchObject({ modulo: "F.05", passo: "ver", gabarito: "p", dada: "b", certo: false, limiteMs: 9000, conceitos: ["p"] });
    expect(Number.isFinite(e.ts)).toBe(true);
  });

  it("confusoes: par ativo com 3+ trocas nas 10 últimas", () => {
    const l = [ev("p", "b", false), ev("b", "p", false), ev("p", "b", false), ev("t", "d", false)];
    expect(confusoes(l)).toEqual([{ par: ["b", "p"], vezes: 3 }]);
  });

  it("confusoes: acertos depois apagam o par", () => {
    const l = [ev("p", "b", false), ev("b", "p", false), ev("p", "b", false), ...Array.from({ length: 10 }, () => ev("p", "p", true))];
    expect(confusoes(l)).toEqual([]);
  });

  it("confusoes: timeout com a resposta certa não conta como troca", () => {
    const l = [ev("p", "p", false, { estourou: true }), ev("p", "p", false, { estourou: true }), ev("p", "p", false, { estourou: true }), ev("p", "b", false)];
    expect(confusoes(l)).toEqual([]);
  });

  it("confusoes: questão de armadilha (gabarito em IPA) não forma par", () => {
    const l = Array.from({ length: 4 }, () => ev("/z/", "/s/", false, { conceitos: ["z"] }));
    expect(confusoes(l)).toEqual([]);
  });

  it("fracos: 2 erros nas 5 últimas 1ªs tentativas; repetições não contam", () => {
    const l = [ev("p", "b", false), ev("p", "b", false), ev("t", "d", false), ev("t", "t", false, { tentativa: 2 }), ev("t", "t", true)];
    expect(fracos(l)).toEqual(["p"]);
  });

  it("filtrar combina módulo, sinal e só os erros", () => {
    const l = [ev("p", "p", true), ev("p", "b", false), ev("b", "b", false, { modulo: "F.06" })];
    expect(filtrar(l, {})).toHaveLength(3);
    expect(filtrar(l, { sinal: "p" })).toHaveLength(2);
    expect(filtrar(l, { sinal: "p", soErros: true })).toHaveLength(1);
    expect(filtrar(l, { modulo: "F.06", sinal: "p" })).toHaveLength(0);
    expect(filtrar(l, { modulo: "F.06", soErros: true })).toHaveLength(1);
  });

  it("historicoValido recusa lixo", () => {
    expect(historicoValido([ev("p", "p", true)])).toBe(true);
    expect(historicoValido([{ ts: "x" }])).toBe(false);
    expect(historicoValido({})).toBe(false);
    expect(historicoValido([ev("p", "p", true, { conceitos: "p" })])).toBe(false);
    expect(historicoValido([ev("p", "p", true, { pergunta: 3 })])).toBe(false);
    expect(historicoValido([ev("p", "p", true, { pergunta: "pato" })])).toBe(true);
    expect(historicoValido([ev("p", "p", true, { modulo: null, passo: null })])).toBe(true);
    expect(historicoValido([ev("p", "p", true, { tipo: undefined })])).toBe(false);
    expect(historicoValido([ev("p", "p", true, { modulo: undefined })])).toBe(false);
    expect(historicoValido([ev("p", "p", true, { passo: 3 })])).toBe(false);
  });
});

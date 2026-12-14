import { describe, it, expect } from "vitest";
import { curso, contexto } from "../src/curso.js";
import { montarModulo, montarPasso, montarDesafioUnidade, montarNivelamento, montarReforco, montarPraticar, taxa, PASSOS, passosDe, passoMeta } from "../src/modulo.js";
import { tracar } from "../src/motor/index.js";
import { sinaisDe, nasal, itemOk, aplica, POSICAO } from "../src/palavras.js";

const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const TIPOS = ["som", "escolha"];
const F = curso.unidades[0];

describe("módulo", () => {
  it.each(F.modulos.map(m => [m.id, m]))("%s: passos com questões válidas", (_, m) => {
    const plano = montarModulo(m, { rng: rng(), limiteMs: 9000 });
    expect(plano.passos.length, m.id).toBeGreaterThanOrEqual(3);
    for (const passo of plano.passos.slice(1)) {
      const qs = plano.questoes[passo];
      expect(qs.length, `${m.id} ${passo}`).toBeGreaterThan(0);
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

describe("passos por tipo", () => {
  it("som, sinal, par e regra", () => {
    expect(passosDe({ tipo: "som" })).toEqual(["guia", "ver", "distinguir", "aplicar", "ritmo"]);
    expect(passosDe({ tipo: "sinal" })).toEqual(["guia", "ver", "distinguir", "montar", "escrever", "ritmo"]);
    expect(passosDe({ tipo: "par" })).toEqual(["guia", "distinguir", "montar", "escrever", "ritmo"]);
    expect(passosDe({ tipo: "regra" })).toEqual(["guia", "ver", "distinguir", "escrever", "ritmo"]);
    expect(passoMeta({ tipo: "som" })).toBe("aplicar");
    expect(passoMeta({ tipo: "par" })).toBe("escrever");
  });
});

const TIPOS_G = ["sinal", "parear", "ler", "contornar", "montar", "tela", "digitar", "escolha", "som", "regra"];
describe("módulos do Gregg", () => {
  const ms = curso.unidades.filter(u => !u.fonetica).flatMap(u => u.modulos.map(m => [m.id, m, u]));
  it.each(ms)("%s: passos com questões, sem repetir, e só sinais ensinados", (_, m) => {
    const { ensinados, cap, regras } = contexto(m);
    const plano = montarModulo(m, { rng: rng(), limiteMs: 9000 });
    expect(plano.passos.length, `${m.id} sem exercício`).toBeGreaterThanOrEqual(2);
    const todas = Object.values(plano.questoes).flat().map(q => JSON.stringify([q.tipo, q.sinal, q.modo, q.item?.palavra, q.pergunta, q.sinais]));
    expect(new Set(todas).size, `${m.id} repete questão`).toBe(todas.length);
    for (const passo of plano.passos.slice(1)) {
      const qs = plano.questoes[passo];
      expect(qs.length, `${m.id} ${passo}`).toBeGreaterThan(0);
      // nenhum sinal ainda não apresentado, nem como opção
      qs.forEach(q => [q.sinal, ...(["sinal", "contornar"].includes(q.tipo) ? q.opcoes : []), ...(q.sinais ?? [])].filter(Boolean)
        .forEach(x => expect(ensinados, `${m.id} ${passo}: ${x} não apresentado`).toContain(x)));
      qs.forEach(q => expect(TIPOS_G, `${m.id} ${passo} ${q.tipo}`).toContain(q.tipo));
      // abreviatura (item com `abrev`) é forma própria: não tem os sinais da palavra, só precisa desenhar
      qs.filter(q => q.item?.abrev).forEach(q => expect(tracar("gregg", q.item).montado, `${m.id}: ${q.item.palavra} sem desenho`).toBeTruthy());
      qs.filter(q => q.item && !q.item.abrev).forEach(q => sinaisDe(q.item.palavra, cap).filter(s => !POSICAO.has(s)).forEach(s =>
        expect(ensinados.map(x => (x.startsWith("S (") ? "S" : x)), `${m.id}: ${q.item.palavra}`).toContain(s.startsWith("S (") ? "S" : s)));
      // palavra de toda questão e opções do ler (as de escolha são frases, não palavras do Gregg)
      if (!m.itens?.some(i => i.abrev)) qs.forEach(q => [q.item?.palavra, ...(q.tipo === "ler" ? q.opcoes : [])].filter(Boolean)
        .forEach(w => expect(itemOk(w, cap, regras), `${m.id} ${q.tipo}: ${w} usa regra não ensinada`).toBe(true)));
      if (m.ensina && passo === "escrever") expect(qs.some(q => q.item && aplica(m.ensina, q.item.palavra)), `${m.id}: escrever sem palavra da regra`).toBe(true);
      qs.filter(q => q.tipo === "montar").forEach(q => expect(q.pecas, `${m.id} montar sem peças`).toBeTruthy());
      // em movimento, sinal e contornar viram Reconhecer: precisam de opções
      qs.filter(q => ["sinal", "contornar"].includes(q.tipo)).forEach(q => expect(q.opcoes?.length, `${m.id} ${q.tipo} sem opções`).toBeGreaterThanOrEqual(2));
      if (passo === "ver") qs.filter(q => q.tipo === "sinal").forEach(q => expect(q.opcoes).toHaveLength(2));
    }
  });
});

describe("itens explícitos (frases, números, iniciais, pontuação)", () => {
  const ms = curso.unidades.flatMap(u => u.modulos).filter(m => m.itens).map(m => [m.id, m]);
  it("há módulos com itens", () => expect(ms.length).toBeGreaterThan(0));
  it.each(ms)("%s: todo item só usa sinais e regras ensinados", (_, m) => {
    const { ensinados, cap, regras } = contexto(m), S = x => (x.startsWith("S (") ? "S" : x);
    expect(m.itens.length, `${m.id}: ler precisa de 2+ itens`).toBeGreaterThanOrEqual(2);
    m.itens.forEach(it => {
      const { palavra } = it;
      if (it.abrev) return expect(tracar("gregg", it).montado, `${m.id}: ${palavra} sem desenho`).toBeTruthy(); // abreviatura: forma própria, sem sinais ensinados
      const ids = sinaisDe(palavra, cap);
      expect(ids.length, `${m.id}: ${palavra} sem sinais`).toBeGreaterThan(0);
      ids.filter(s => !POSICAO.has(s)).forEach(s => expect(ensinados.map(S), `${m.id}: ${palavra} usa ${s}`).toContain(S(s)));
      expect(itemOk(palavra, cap, regras), `${m.id}: ${palavra} usa regra não ensinada`).toBe(true);
    });
    if (m.ensina) expect(m.itens.some(i => aplica(m.ensina, i.palavra)), `${m.id}: nenhum item da regra`).toBe(true);
  });
});

describe("nasal e reforço de som", () => {
  it("nasal(): grafia com vogal nasal", () => {
    ["manga", "canga", "amam", "lã", "além"].forEach(w => expect(nasal(w), w).toBe(true));
    ["cana", "nana", "mama"].forEach(w => expect(nasal(w), w).toBe(false));
  });
  it("reforço inválido não gasta vaga: F.04 com [K, G, p] recebe 1 extra de som", () => {
    const m = curso.unidades[0].modulos.find(x => x.id === "F.04");
    const qs = montarPasso(m, "distinguir", { rng: rng(), reforco: ["K", "G", "p"] });
    expect(qs.filter(q => q.reforco)).toHaveLength(1);
  });
});

describe("reforço de sinais", () => {
  it("par de sinais vira reconhecer só entre os dois", () => {
    const qs = montarReforco(["K", "G"], rng());
    expect(qs.length).toBe(8);
    qs.forEach(q => { expect(q.tipo).toBe("sinal"); expect([...q.opcoes].sort()).toEqual(["G", "K"]); });
  });
});

describe("módulos de som com variedade", () => {
  it.each(["F.01", "F.04", "F.11"])("%s: nenhum passo repete questão", id => {
    const m = F.modulos.find(x => x.id === id);
    for (const passo of PASSOS.slice(1)) for (const s of [1, 2, 3]) {
      const chaves = montarPasso(m, passo, { rng: rng(s) }).map(q => JSON.stringify([q.tipo, q.pergunta, q.modo, q.sons, q.alvo, q.palavra, q.ex]));
      expect(new Set(chaves).size, `${id} ${passo} semente ${s}`).toBe(chaves.length);
    }
  });
});

import { exemplosDe } from "../src/modulo.js";
import { sinaisDe as _sinaisDe } from "../src/palavras.js";
import cursoEx from "../src/trilhas/curso.json";
it("a guia mostra até 2 exemplos traçáveis do próprio módulo", () => {
  for (const u of cursoEx.unidades.filter(u => !u.fonetica)) for (const m of u.modulos) {
    const ex = exemplosDe(m);
    expect(ex.length).toBeLessThanOrEqual(2);
    for (const it of ex) if (!it.abrev && /^\p{Ll}+$/u.test(it.palavra)) expect(_sinaisDe(it.palavra, it.cap).length).toBeGreaterThan(0);
  }
});

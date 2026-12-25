import { describe, it, expect } from "vitest";
import { G, conteudo } from "../src/variantes.js";
import { curso, contexto } from "../src/curso.js";
import { FORMATOS, PARADAS, dificuldade } from "../src/progressao.js";
import { PRATICAS, acharPratica, montarPratica, semente } from "../src/praticas.js";
import { nivelEm } from "../src/nivel.js";
import { montarModulo } from "../src/modulo.js";
import { tracar } from "../src/motor/index.js";
import { itemOk, sinaisDe, POSICAO } from "../src/palavras.js";

const ms = curso.unidades.flatMap(u => u.modulos), S = x => (x.startsWith("S (") ? "S" : x);
describe("progressão", () => {
  it("todo formato existe e começa num módulo do curso; todo gerador está no curso", () => {
    const ids = new Set(ms.map(m => m.id));
    FORMATOS.forEach(f => { expect(G[f.id], f.id).toBeTypeOf("function"); expect(ids.has(f.desde), f.id).toBe(true); expect(!f.ate || ids.has(f.ate), f.id).toBe(true); });
    const usados = new Set([...FORMATOS.map(f => f.id), ...PARADAS.flatMap(p => acharPratica(p.treino)?.gera ?? [])]);
    expect(Object.keys(G).filter(g => !usados.has(g) && g !== "parear")).toEqual([]); // parear já é pergunta de base dos módulos
  });
  it("todo formato aparece de verdade nos módulos, e a dificuldade média sobe entre os passos", () => {
    const conta = {}, porPasso = {};
    // uma amostra basta: um módulo em cada seis, mais aqueles em que algum formato estreia tarde
    const extra = new Set(["F.11", "F.12", "XVI.05", "XVII.01", "XVII.02", "XVIII.01"]);
    for (const m of ms.filter((m, i) => i % 6 === 0 || extra.has(m.id))) for (const [passo, qs] of Object.entries(montarModulo(m, { rng: semente(m.id) }).questoes)) {
      if (passo !== "ritmo") expect(qs.filter(q => !q.reforco).map(dificuldade), `${m.id} ${passo}`).toEqual(qs.filter(q => !q.reforco).map(dificuldade).sort((a, b) => a - b));
      qs.forEach(q => { conta[q.variante] = (conta[q.variante] ?? 0) + 1; if (m.tipo !== "som") (porPasso[passo] ??= []).push(dificuldade(q)); });
    }
    expect(FORMATOS.filter(f => !conta[f.id]).map(f => f.id)).toEqual([]);
    const media = p => porPasso[p].reduce((a, b) => a + b, 0) / porPasso[p].length;
    const l = ["ver", "distinguir", "escrever", "usar"].map(media);
    expect(l).toEqual([...l].sort((a, b) => a - b));
  }, 120000);
});
describe("paradas", () => {
  it.each(PARADAS.map(p => [p.id, p]))("%s: existe e tem questões com o que já foi ensinado", (_, p) => {
    const t = acharPratica(p.treino), n = nivelEm(p.depois);
    expect(t, p.treino).toBeTruthy();
    const texto = p.treino.startsWith("texto-") && conteudo.textos.find(x => `texto-${x.id}` === p.treino);
    if (texto) {
      const sei = new Set(n.ensinados.map(S)), ws = texto.texto.toLowerCase().match(/\p{L}+/gu);
      expect(ws.filter(w => sinaisDe(w, n.cap).every(s => POSICAO.has(s) || sei.has(S(s))) && itemOk(w, n.cap, n.regras)).length / ws.length).toBeGreaterThan(0.85);
    }
    if (!t.gera) return;
    const qs = montarPratica(t, n, semente(p.id));
    expect(qs.length, p.id).toBeGreaterThanOrEqual(t.n === 1 ? 1 : 3);
    // nada além do que o curso já mostrou
    qs.filter(q => q.item && !q.item.abrev && /^\p{Ll}+$/u.test(q.item.palavra)).forEach(q => expect(sinaisDe(q.item.palavra, n.cap).filter(s => !POSICAO.has(s) && !n.ensinados.map(S).includes(S(s))), q.item.palavra).toEqual([]));
  });
  it("todo treino do catálogo está em alguma parada", () => {
    const usados = new Set(PARADAS.map(p => p.treino));
    expect(PRATICAS.map(p => p.id).filter(id => !usados.has(id))).toEqual([]);
  });
});
describe("endereço", () => {
  it("o desenho mostra os mesmos algarismos da resposta, com o zero do CEP", () => {
    const q = G.endereco(nivelEm("XVI.05"), semente("cep")), [, a, b] = q.resposta.match(/CEP (\d{5})-(\d{3})$/);
    expect(a[0]).toBe("0");
    expect(tracar("gregg", q.frase.at(-2)).rotulos.join("")).toBe(a);
    expect(q.frase.at(-1).palavra).toBe(b);
  });
});

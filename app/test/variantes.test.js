import { describe, it, expect } from "vitest";
import { G, conteudo } from "../src/variantes.js";
import { PRATICAS, montarPratica, montarDoDia, montarFoco, montarErros, semente } from "../src/praticas.js";
import { nivelDe } from "../src/nivel.js";
import { marcarModulo } from "../src/curso.js";
import { vazio } from "../src/progresso.js";
import { sinaisDe } from "../src/palavras.js";
import { tracar } from "../src/motor/index.js";

const NIVEIS = { inicio: nivelDe(vazio()), meio: nivelDe(marcarModulo(vazio(), "IX.04", { concluido: true })), tudo: nivelDe(vazio(), true) };
function valida(q, onde) {
  if (q.tipo === "opcao") {
    const ids = q.opcoes.map(o => o.id);
    expect(ids.length, onde).toBeGreaterThanOrEqual(2);
    expect(new Set(ids).size, `${onde} opção repetida ${ids}`).toBe(ids.length);
    expect(ids, onde).toContain(q.resposta);
    // nenhuma outra opção desenhada tem a mesma forma da resposta
    const f = o => (o.v.w ? sinaisDe(o.v.w, q.cap ?? q.item?.cap ?? 18).join(" ") : o.v.seq?.join(" "));
    const r = f(q.opcoes.find(o => o.id === q.resposta));
    if (r) expect(q.opcoes.filter(o => f(o) === r).length, `${onde} duas certas ${ids}`).toBe(1);
  }
  if (q.tipo === "tocar") { expect(q.certas.length, onde).toBeGreaterThan(0); q.certas.forEach(c => expect(q.pecas.map(p => p.id), onde).toContain(c)); }
  if (q.tipo === "ordenar") q.ordem.forEach(x => expect(q.pecas.map(p => p[q.chave]), onde).toContain(x));
  if (q.tipo === "baldes") expect(new Set(q.itens.map(i => i.balde)).size, onde).toBe(2);
  if (q.tipo === "sudoku") for (let i = 0; i < 4; i++) { expect(new Set(q.solucao.slice(i * 4, i * 4 + 4)).size).toBe(4); expect(new Set([0, 1, 2, 3].map(j => q.solucao[j * 4 + i])).size).toBe(4); }
  if (q.tipo === "labirinto") expect(q.grade[q.inicio]).toBe(q.seq[0]);
  if (q.item) expect(tracar("gregg", q.item).montado, `${onde} sem desenho ${q.item.palavra}`).toBeTruthy();
}
describe("treinos", () => {
  it.each(PRATICAS.filter(p => p.gera).map(p => [p.id, p]))("%s gera questões válidas nos três níveis", (_, p) => {
    for (const [nome, n] of Object.entries(NIVEIS)) for (const s of [1, 2]) {
      const qs = montarPratica({ ...p, n: Math.min(p.n ?? 6, 6), tempo: undefined, semErro: undefined, zen: undefined }, n, semente(`${p.id}${s}`));
      if (nome === "tudo") expect(qs.length, `${p.id} sem questões`).toBeGreaterThan(0);
      qs.forEach(q => valida(q, `${p.id}/${nome}`));
    }
  });
  it("quem começou agora já tem pelo menos 30 treinos", () => {
    expect(PRATICAS.filter(p => p.rota || montarPratica({ ...p, n: 1, tempo: undefined, semErro: undefined, zen: undefined, piramide: undefined }, NIVEIS.inicio, semente(p.id)).length).length).toBeGreaterThanOrEqual(30);
  });
  it("todo gerador está em algum treino", () => expect(Object.keys(G).filter(g => !PRATICAS.some(p => p.gera?.includes(g)) && !["digitar"].includes(g))).toEqual([]));
  it("treino do dia: igual o dia todo, outro no dia seguinte", () => {
    const a = montarDoDia(NIVEIS.meio, "2026-12-25");
    expect(a).toHaveLength(8);
    expect(JSON.stringify(montarDoDia(NIVEIS.meio, "2026-12-25").map(q => q.item))).toBe(JSON.stringify(a.map(q => q.item)));
    expect(JSON.stringify(montarDoDia(NIVEIS.meio, "2026-12-26").map(q => q.item))).not.toBe(JSON.stringify(a.map(q => q.item)));
  });
  it("foco e erros treinam o sinal pedido", () => {
    expect(montarFoco("K", NIVEIS.inicio, semente("k")).length).toBeGreaterThanOrEqual(6);
    const qs = montarErros(["p", "K", "Ê"], NIVEIS.meio, semente("e"));
    expect(qs.some(q => q.sinal === "K")).toBe(true);
    expect(qs.some(q => q.sons?.includes("p"))).toBe(true);
  });
});
describe("conteúdo próprio", () => {
  it("todo texto, tema e frase tem desenho, e a pergunta tem a resposta", () => {
    const ws = [...conteudo.temas.flatMap(t => t.palavras.split(" ")), ...conteudo.frases.flatMap(f => f.split(" ")), ...conteudo.textos.flatMap(t => t.texto.replace(/[.,]/g, "").split(" ")), ...conteudo.proverbios.flatMap(f => f.split(" ")), ...conteudo.familias.flat(), ...conteudo.afixos.map(a => a.join("")), ...conteudo.sufixos.map(a => a.join("")), ...conteudo.numeros];
    const ruins = [...new Set(ws)].filter(w => { const t = tracar("gregg", { palavra: w, cap: 18 }); return !t.montado || t.avisos.some(a => /^Sem/.test(a)); });
    expect(ruins).toEqual([]);
    conteudo.textos.forEach(t => expect(t.opcoes, t.id).toContain(t.resposta));
  });
});

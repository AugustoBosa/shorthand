// todos os módulos do Gregg, divididos em modulosGregg.1 a .4 só para rodarem ao mesmo tempo
import { describe, it, expect } from "vitest";
import { curso, contexto } from "../src/curso.js";
import { montarModulo, chave } from "../src/modulo.js";
import { tracar } from "../src/motor/index.js";
import { sinaisDe, itemOk, aplica, POSICAO } from "../src/palavras.js";

const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const TIPOS_G = ["sinal", "parear", "ler", "contornar", "montar", "tela", "digitar", "escolha", "som", "regra", "opcao", "tocar", "ordenar", "completar", "baldes", "cartao", "medir", "papel"];
export const testarModulos = (parte, partes) => describe(`módulos do Gregg ${parte + 1}/${partes}`, () => {
  const ms = curso.unidades.filter(u => !u.fonetica).flatMap(u => u.modulos.map(m => [m.id, m, u]));
  it.each(ms.filter((_, i) => i % partes === parte))("%s: passos com questões, sem repetir, e só sinais ensinados", (_, m) => {
    const { ensinados, cap, regras } = contexto(m);
    const plano = montarModulo(m, { rng: rng(), limiteMs: 9000 });
    expect(plano.passos.length, `${m.id} sem exercício`).toBeGreaterThanOrEqual(2);
    const todas = Object.values(plano.questoes).flat().map(chave);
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

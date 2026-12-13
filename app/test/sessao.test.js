import { describe, it, expect } from "vitest";
import { montarSessao, itensDa, itensSessao, pecasDe, rampa, semelhanca } from "../src/sessao.js";
import { tracar, tracarSinal } from "../src/motor/index.js";
import { trilhas as todas } from "../src/trilhas/index.js";
import { soSinais } from "./soSinais.js";
const trilhas = Object.fromEntries(Object.entries(todas).map(([k, t]) => [k, soSinais(t)]));

// gerador fixo para o teste dar sempre o mesmo resultado
const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

describe("sessão", () => {
  it("itensDa aceita texto e objeto", () => {
    expect(itensDa({ palavras: ["pato", { palavra: "cama", sinais: ["K"] }] }))
      .toEqual([{ palavra: "pato" }, { palavra: "cama", sinais: ["K"] }]);
  });

  it("rampa: ler, depois montar, depois escrever", () => {
    expect(rampa(3)).toEqual(["ler", "montar", "tela"]);
    expect(rampa(12)).toEqual(["ler", "ler", "ler", "ler", "montar", "montar", "montar", "montar", "tela", "papel", "tela", "papel"]);
  });

  it.each(Object.values(trilhas))("sessão em etapas na trilha $id", trilha => {
    trilha.licoes.forEach((licao, indice) => {
      const antiga = indice > 0 ? itensDa(trilha.licoes[0])[0] : null;
      const q = montarSessao(trilha, indice, rng(), 12, antiga ? [antiga] : []);
      const daLicao = itensSessao(licao).map(i => i.palavra);
      const ate = trilha.licoes.slice(0, indice + 1).flatMap(itensSessao).map(i => i.palavra);
      const revisoes = q.filter(x => x.revisao);
      expect(q.length).toBeGreaterThanOrEqual(12);
      // os cartões somam os sinais novos da lição, cada um uma vez
      expect(q.flatMap(x => x.novos ?? [])).toEqual(licao.sinaisNovos);
      // a revisão nunca é a 1ª nem a última questão, e vale 1 por sessão
      expect(revisoes).toHaveLength(antiga && !daLicao.includes(antiga.palavra) ? 1 : 0);
      revisoes.forEach(r => { const k = q.indexOf(r); expect(k).toBeGreaterThan(1); expect(k).toBeLessThan(q.length - 2); });
      q.filter(x => x.tipo === "som" && x.modo === "sons").forEach(x => expect(daLicao).toContain(x.palavra));
      q.filter(x => !x.revisao && !["sinal", "parear", "contornar", "som"].includes(x.tipo)).forEach(x => {
        expect(daLicao).toContain(x.item.palavra);
        if (x.tipo === "ler") {
          expect(new Set(x.opcoes).size).toBe(4);
          expect(x.opcoes).toContain(x.item.palavra);
          x.opcoes.forEach(o => expect(ate).toContain(o));
        }
      });
    });
  });

  it("na lição 1, cada etapa só cobra palavras com os sinais já ensinados", () => {
    const t = trilhas.gregg, q = montarSessao(t, 0, rng());
    const sabidos = new Set();
    q.forEach(x => {
      (x.novos ?? []).forEach(n => sabidos.add(n));
      if (["sinal", "parear", "contornar", "som"].includes(x.tipo)) return;
      tracar("gregg", x.item).rotulos.forEach(r => expect(sabidos.has(r), `${x.item.palavra}: ${r}`).toBe(true));
    });
  });

  it("cada etapa reconhece, pareia e contorna os sinais novos", () => {
    const q = montarSessao(trilhas.gregg, 0, rng());
    const por = tipo => q.filter(x => x.tipo === tipo);
    expect(por("sinal").length).toBe(por("contornar").length);
    por("sinal").concat(por("contornar")).forEach(x => { expect(x.opcoes).toContain(x.sinal); expect(new Set(x.opcoes).size).toBe(x.opcoes.length); });
    por("parear").forEach(x => { expect(x.sinais.length).toBeGreaterThanOrEqual(3); expect([...x.nomes].sort()).toEqual([...x.sinais].sort()); });
    expect(por("parear").flatMap(x => x.sinais)).toEqual(expect.arrayContaining(["A", "K", "M"]));
  });

  it("a lição 1 traz completar e digitar, e a 20 troca números por números", () => {
    const t = trilhas.gregg;
    const q1 = montarSessao(t, 0, rng());
    const c = q1.find(x => x.tipo === "completar");
    expect(c).toBeTruthy();
    expect(c.opcoes).toContain(tracar("gregg", c.item).rotulos[c.falta]);
    expect(q1.some(x => x.tipo === "digitar")).toBe(true);
    const q20 = montarSessao(t, t.licoes.findIndex(l => l.id === "gregg-20"), rng()).filter(x => x.tipo === "ler" && /\d/.test(x.item.palavra));
    q20.forEach(x => expect(x.opcoes.filter(o => /\d/.test(o)).length).toBeGreaterThan(1));
  });

  it("pecasDe traz os sinais certos, distratores parecidos primeiro e sem repetir o certo", () => {
    const p = pecasDe(["K", "A", "M", "A"], ["K", "G", "R", "L", "N", "M", "A", "Ê"], rng()).map(x => x.nome);
    expect(p.filter(n => n === "A")).toHaveLength(2);
    expect(p).toContain("G");
    expect(p).toContain("N");
    expect(p).toHaveLength(7);
  });

  it("toda palavra das lições tem peças com desenho e a resposta cabe no banco", () => {
    for (const licao of trilhas.gregg.licoes) for (const item of itensDa(licao)) {
      const { rotulos } = tracar("gregg", item);
      expect(rotulos.length, item.palavra).toBeGreaterThan(0);
      rotulos.forEach(r => expect(tracarSinal("gregg", r).montado, `${item.palavra}: ${r}`).not.toBeNull());
    }
  });
});

describe("semelhança entre palavras (distratores do ler)", () => {
  it("começo e fim iguais pesam mais; diferença de tamanho desconta", () => {
    expect(semelhanca("casa", "cama")).toBeGreaterThan(semelhanca("casa", "telefone"));
    expect(semelhanca("casa", "casas")).toBeGreaterThan(semelhanca("casa", "mala"));
  });
});

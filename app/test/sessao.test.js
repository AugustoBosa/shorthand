import { describe, it, expect } from "vitest";
import { montarSessao, itensDa, pecasDe, rampa } from "../src/sessao.js";
import { tracar, tracarSinal } from "../src/motor/index.js";
import { trilhas } from "../src/trilhas/index.js";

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
      const daLicao = itensDa(licao).map(i => i.palavra);
      const ate = trilha.licoes.slice(0, indice + 1).flatMap(itensDa).map(i => i.palavra);
      const revisoes = q.filter(x => x.revisao);
      expect(q.length).toBeGreaterThanOrEqual(12);
      // os cartões somam os sinais novos da lição, cada um uma vez
      expect(q.flatMap(x => x.novos ?? [])).toEqual(licao.sinaisNovos);
      // a revisão nunca é a 1ª nem a última questão, e vale 1 por sessão
      expect(revisoes).toHaveLength(antiga && !daLicao.includes(antiga.palavra) ? 1 : 0);
      revisoes.forEach(r => { const k = q.indexOf(r); expect(k).toBeGreaterThan(1); expect(k).toBeLessThan(q.length - 2); });
      q.filter(x => !x.revisao && x.tipo !== "sinal").forEach(x => {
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
      if (x.tipo === "sinal") return;
      tracar("gregg", x.item).rotulos.forEach(r => expect(sabidos.has(r), `${x.item.palavra}: ${r}`).toBe(true));
    });
  });

  it("cada sinal novo ganha uma questão de reconhecer, com 4 opções e a certa entre elas", () => {
    const q = montarSessao(trilhas.gregg, 0, rng());
    const sinais = q.filter(x => x.tipo === "sinal");
    expect(sinais.map(x => x.sinal).sort()).toEqual([...trilhas.gregg.licoes[0].sinaisNovos].sort());
    sinais.forEach(x => { expect(x.opcoes).toContain(x.sinal); expect(new Set(x.opcoes).size).toBe(x.opcoes.length); expect(x.opcoes.length).toBeGreaterThanOrEqual(2); });
  });

  it("lições de regra pedem a forma que segue a regra, e as duas formas diferem", () => {
    const t = trilhas.gregg;
    ["gregg-12", "gregg-13", "gregg-17", "gregg-18"].forEach(id => {
      const q = montarSessao(t, t.licoes.findIndex(l => l.id === id), rng()).filter(x => x.tipo === "regra");
      expect(q.length, id).toBeGreaterThan(0);
      q.forEach(x => {
        expect([...x.ordem].sort()).toEqual([0, 1]);
        expect(JSON.stringify(tracar("gregg", x.item).montado)).not.toBe(JSON.stringify(tracar("gregg", { ...x.item, cap: x.item.cap - 1 }).montado));
      });
    });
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

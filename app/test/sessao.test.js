import { describe, it, expect } from "vitest";
import { montarSessao, itensDa, pecasDe } from "../src/sessao.js";
import { tracar, tracarSinal } from "../src/motor/index.js";
import { trilhas } from "../src/trilhas/index.js";

// gerador fixo para o teste dar sempre o mesmo resultado
const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

describe("sessão", () => {
  it("itensDa aceita texto e objeto", () => {
    expect(itensDa({ palavras: ["pato", { palavra: "cama", sinais: ["K"] }] }))
      .toEqual([{ palavra: "pato" }, { palavra: "cama", sinais: ["K"] }]);
  });

  it.each(Object.values(trilhas))("10 questões alternadas na trilha $id", trilha => {
    trilha.licoes.forEach((licao, indice) => {
      const q = montarSessao(trilha, indice, rng());
      const daLicao = itensDa(licao).map(i => i.palavra);
      const ate = trilha.licoes.slice(0, indice + 1).flatMap(itensDa).map(i => i.palavra);
      expect(q).toHaveLength(10);
      q.forEach((x, k) => {
        expect(x.tipo).toBe(k % 2 === 0 ? "ler" : ["tela", "montar", "papel"][((k - 1) / 2) % 3]);
        expect(daLicao).toContain(x.item.palavra);
        if (x.tipo === "ler") {
          expect(new Set(x.opcoes).size).toBe(4);
          expect(x.opcoes).toContain(x.item.palavra);
          x.opcoes.forEach(o => expect(ate).toContain(o));
        }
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
  }, 60000);
});

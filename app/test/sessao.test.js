import { describe, it, expect } from "vitest";
import { montarSessao, itensDa } from "../src/sessao.js";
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
        expect(x.tipo).toBe(k % 2 === 0 ? "ler" : k % 4 === 1 ? "tela" : "papel");
        expect(daLicao).toContain(x.item.palavra);
        if (x.tipo === "ler") {
          expect(new Set(x.opcoes).size).toBe(4);
          expect(x.opcoes).toContain(x.item.palavra);
          x.opcoes.forEach(o => expect(ate).toContain(o));
        }
      });
    });
  });
});

import { describe, it, expect } from "vitest";
import { concluirLicao, liberada, nivelDe, nivelLiberado, vazio } from "../src/progresso.js";
import { montarSessao } from "../src/sessao.js";
import { secoesDe } from "../src/telas/Mapa.jsx";
import { trilhas } from "../src/trilhas/index.js";

const rng = (s = 3) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

describe("níveis da lição", () => {
  it("progresso antigo (só concluida) vale nível 1 e mantém a próxima lição liberada", () => {
    const t = { licoes: [{ id: "a" }, { id: "b" }] };
    const p = { ...vazio(), licoes: { a: { concluida: true, melhor: 9 } } };
    expect(nivelDe(p.licoes.a)).toBe(1);
    expect(liberada(t, p, 1)).toBe(true);
    expect(nivelLiberado(p, "a")).toBe(2);
  });

  it("concluir sobe o nível e nunca desce", () => {
    let p = concluirLicao(vazio(), "a", 8).progresso;
    expect(p.licoes.a.nivel).toBe(1);
    p = concluirLicao(p, "a", 7, undefined, 3).progresso;
    expect(p.licoes.a.nivel).toBe(3);
    p = concluirLicao(p, "a", 9, undefined, 2).progresso;
    expect(p.licoes.a.nivel).toBe(3);
    expect(nivelLiberado(p, "a")).toBe(3);
  });

  it("níveis 2 e 3 não trazem cartões e usam só palavras da lição", () => {
    const t = trilhas.gregg;
    t.licoes.forEach((l, i) => [2, 3].forEach(n => {
      const q = montarSessao(t, i, rng(), 12, [], n);
      expect(q).toHaveLength(10);
      q.forEach(x => { expect(x.novos).toBeUndefined(); expect(l.palavras.map(w => w.palavra ?? w)).toContain(x.item.palavra); });
    }));
  });

  it("as seções cobrem todas as lições, em ordem, a partir da primeira", () => {
    const t = trilhas.gregg;
    expect(t.secoes[0].de).toBe(t.licoes[0].id);
    expect(secoesDe(t).flatMap(s => s.licoes.map(([l]) => l.id))).toEqual(t.licoes.map(l => l.id));
    expect(secoesDe(t)).toHaveLength(t.secoes.length);
  });
});

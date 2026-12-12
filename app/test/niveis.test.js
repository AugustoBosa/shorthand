import { describe, it, expect } from "vitest";
import { concluirLicao, liberada, nivelDe, nivelLiberado, vazio } from "../src/progresso.js";
import { montarSessao, montarRevisao } from "../src/sessao.js";
import { secoesDe } from "../src/telas/Mapa.jsx";
import { trilhas as todas } from "../src/trilhas/index.js";
import { soSinais } from "./soSinais.js";
const trilhas = Object.fromEntries(Object.entries(todas).map(([k, t]) => [k, soSinais(t)]));
import { tracar } from "../src/motor/index.js";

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
      q.forEach(x => { expect(x.novos).toBeUndefined(); expect([...l.palavras, ...l.banco].map(w => w.palavra ?? w)).toContain(x.tipo === "som" ? x.palavra : x.item.palavra); });
    }));
  });

  it("as seções cobrem todas as lições, em ordem, a partir da primeira", () => {
    const t = trilhas.gregg;
    expect(t.secoes[0].de).toBe(t.licoes[0].id);
    expect(secoesDe(t).flatMap(s => s.licoes.map(([l]) => l.id))).toEqual(t.licoes.map(l => l.id));
    expect(secoesDe(t)).toHaveLength(t.secoes.length);
  });
});

describe("domínio por sinal", () => {
  it("acerto sobe a caixa, erro volta e conta; estados novo → aprendendo → dominado", async () => {
    const { registrarSinais, pendentesSinais, dominio, valido } = await import("../src/progresso.js");
    let p = vazio();
    expect(dominio(p, "gregg", "K")).toBe("novo");
    p = registrarSinais(p, ["K", "K", "A"], "gregg", true, "2026-01-01");
    expect(p.sinais["gregg:K"]).toEqual({ caixa: 1, proxima: "2026-01-02", acertos: 1, erros: 0 });
    expect(dominio(p, "gregg", "K")).toBe("aprendendo");
    for (const d of ["2026-01-02", "2026-01-04", "2026-01-08"]) p = registrarSinais(p, ["K"], "gregg", true, d);
    expect(dominio(p, "gregg", "K")).toBe("dominado");
    p = registrarSinais(p, ["K"], "gregg", false, "2026-01-09");
    expect(p.sinais["gregg:K"]).toMatchObject({ caixa: 0, erros: 1 });
    expect(dominio(p, "gregg", "K")).toBe("fraco");
    expect(pendentesSinais(p, "gregg", "2026-01-09")).toEqual(["A", "K"]);
    expect(valido(p)).toBe(true);
    expect(valido({ ...p, sinais: { K: { caixa: "x" } } })).toBe(false);
  });

  it("a revisão traz os sinais pendentes primeiro", () => {
    const t = trilhas.gregg;
    const q = montarRevisao(t, ["cama"], rng(), 10, ["K", "A"]);
    expect(q.slice(0, 2).map(x => x.tipo)).toEqual(["sinal", "sinal"]);
    expect(q.at(-1).item.palavra).toBe("cama");
  });
});

describe("desafio da seção", () => {
  it("mistura as palavras das lições da seção, sem cartões, e traz 12 questões", async () => {
    const { montarDesafio } = await import("../src/sessao.js");
    const t = trilhas.gregg, sec = secoesDe(t)[0];
    const [de, ate] = [sec.licoes[0][1], sec.licoes.at(-1)[1]];
    const q = montarDesafio(t, de, ate, rng());
    const doDesafio = t.licoes.slice(de, ate + 1).flatMap(l => [...l.palavras, ...l.banco].map(w => w.palavra ?? w));
    expect(q).toHaveLength(12);
    q.forEach(x => { expect(x.novos).toBeUndefined(); expect(doDesafio).toContain(x.tipo === "som" ? x.palavra : x.item.palavra); });
  });
});

it("a questão de regra só usa palavras com as duas formas desenháveis", () => {
  const t = trilhas.gregg;
  t.licoes.forEach((l, i) => [2].forEach(n => montarSessao(t, i, rng(i + n), 12, [], n).filter(x => x.tipo === "regra").forEach(x => {
    expect(tracar("gregg", x.item).montado, `${l.id} ${x.item.palavra}`).not.toBeNull();
    expect(tracar("gregg", { ...x.item, cap: x.item.cap - 1 }).montado, `${l.id} ${x.item.palavra} sem regra`).not.toBeNull();
  })));
}, 180000);

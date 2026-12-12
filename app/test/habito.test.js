import { describe, it, expect } from "vitest";
import { vazio, concluirLicao, sequenciaAtual, xpHoje, metaDe, definirMeta, registrarDitado, melhorVelocidade, valido } from "../src/progresso.js";

const fim = (p, dia, n = 5) => concluirLicao(p, null, n, dia).progresso;

describe("hábito", () => {
  it("meta: o XP do dia soma e zera no dia seguinte", () => {
    let p = fim(vazio(), "2026-02-01"); // 15
    p = fim(p, "2026-02-01"); // 30
    expect(xpHoje(p, "2026-02-01")).toBe(30);
    expect(xpHoje(p, "2026-02-02")).toBe(0);
    expect(metaDe(p)).toBe(20);
    expect(metaDe(definirMeta(p, 50))).toBe(50);
  });

  it("sete dias seguidos dão uma proteção, que cobre um dia perdido", () => {
    let p = vazio();
    for (let d = 1; d <= 7; d++) p = fim(p, `2026-03-0${d}`);
    expect(p.sequencia.dias).toBe(7);
    expect(p.protecoes).toBe(1);
    expect(sequenciaAtual(p, "2026-03-09")).toBe(7); // faltou o dia 8, a proteção cobre
    p = fim(p, "2026-03-09");
    expect(p.sequencia.dias).toBe(8);
    expect(p.protecoes).toBe(0);
  });

  it("sem proteção, perder um dia zera; as proteções nunca passam de 2", () => {
    let p = fim(fim(vazio(), "2026-04-01"), "2026-04-02");
    expect(sequenciaAtual(p, "2026-04-04")).toBe(0);
    expect(fim(p, "2026-04-04").sequencia.dias).toBe(1);
    p = vazio();
    for (let d = 1; d <= 21; d++) p = fim(p, `2026-05-${String(d).padStart(2, "0")}`);
    expect(p.protecoes).toBe(2);
  });

  it("ditado: guarda o histórico e a melhor velocidade com 80% ou mais", () => {
    let p = registrarDitado(vazio(), { sistema: "gregg", ppm: 20, acertos: 9, total: 10 }, "2026-06-01");
    p = registrarDitado(p, { sistema: "gregg", ppm: 30, acertos: 5, total: 10 }, "2026-06-02");
    p = registrarDitado(p, { sistema: "gregg", ppm: 30, acertos: 8, total: 10 }, "2026-06-03");
    expect(melhorVelocidade(p, "gregg")).toBe(30);
    expect(melhorVelocidade(p, "maron")).toBe(0);
    expect(valido(p)).toBe(true);
    expect(valido({ ...p, meta: -1 })).toBe(false);
  });
});

import { semanasDeDitado, segundaDe } from "../src/progresso.js";
it("registro semanal agrupa por semana (segunda a domingo)", () => {
  expect(segundaDe("2026-12-12")).toBe("2026-12-07"); // sábado
  expect(segundaDe("2026-12-07")).toBe("2026-12-07");
  let p = vazio();
  p = registrarDitado(p, { sistema: "gregg", ppm: 20, acertos: 9, total: 10 }, "2026-12-07");
  p = registrarDitado(p, { sistema: "gregg", ppm: 30, acertos: 9, total: 10 }, "2026-12-13");
  p = registrarDitado(p, { sistema: "gregg", ppm: 40, acertos: 3, total: 10 }, "2026-12-14");
  expect(semanasDeDitado(p, "gregg")).toEqual([{ semana: "2026-12-14", ditados: 1, melhor: 0 }, { semana: "2026-12-07", ditados: 2, melhor: 30 }]);
});

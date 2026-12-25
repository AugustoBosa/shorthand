import { describe, it, expect } from "vitest";
import { vazio, hoje, carregar, salvar, concluirLicao, sequenciaAtual, exportar, importar } from "../src/progresso.js";

const armazem = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

describe("progresso", () => {
  it("hoje usa a data local", () => expect(hoje(new Date(2026, 0, 5))).toBe("2026-01-05"));

  it("carregar sem dados ou com lixo devolve vazio", () => {
    const a = armazem();
    expect(carregar(a)).toEqual(vazio());
    a.setItem("taquigrafia:v1", "{lixo");
    expect(carregar(a)).toEqual(vazio());
  });

  it("salvar e carregar", () => {
    const a = armazem(), p = { ...vazio(), xp: 7 };
    salvar(p, a);
    expect(carregar(a)).toEqual(p);
  });

  it("concluir soma XP e marca a lição com o melhor resultado", () => {
    let { progresso, xpGanho } = concluirLicao(vazio(), "maron-1", 8, "2026-12-10");
    expect(xpGanho).toBe(18);
    expect(progresso.xp).toBe(18);
    ({ progresso } = concluirLicao(progresso, "maron-1", 5, "2026-12-10"));
    expect(progresso.licoes["maron-1"]).toEqual({ concluida: true, melhor: 8, nivel: 1 });
  });

  it("sequência: mesmo dia mantém, dia seguinte soma, dia pulado volta a 1", () => {
    let p = concluirLicao(vazio(), "a", 0, "2026-11-30").progresso;
    expect(p.sequencia.dias).toBe(1);
    p = concluirLicao(p, "a", 0, "2026-11-30").progresso;
    expect(p.sequencia.dias).toBe(1);
    p = concluirLicao(p, "a", 0, "2026-12-01").progresso; // virada de mês
    expect(p.sequencia.dias).toBe(2);
    p = concluirLicao(p, "a", 0, "2026-12-03").progresso;
    expect(p.sequencia.dias).toBe(1);
  });

  it("sequenciaAtual mostra 0 depois de um dia sem lição", () => {
    const p = concluirLicao(vazio(), "a", 0, "2026-12-01").progresso;
    expect(sequenciaAtual(p, "2026-12-02")).toBe(1);
    expect(sequenciaAtual(p, "2026-12-03")).toBe(0);
  });

  it("exportar e importar ida e volta; importar recusa forma errada", () => {
    const p = concluirLicao(vazio(), "maron-1", 3, "2026-12-10").progresso;
    expect(importar(exportar(p))).toEqual(p);
    expect(() => importar('{"xp":"muito"}')).toThrow("inválido");
    expect(() => importar("[]")).toThrow();
    expect(() => importar("não é json")).toThrow();
  });
});

import { registrarSinais, registrarEscrita, dominio } from "../src/progresso.js";
describe("revisão dos sinais", () => {
  const x = (p, dia, ok = true) => registrarSinais(p, ["K"], "gregg", ok, dia), K = p => p.sinais["gregg:K"];
  it("dominar pede acertos em 3 dias distintos", () => {
    let p = vazio();
    for (let i = 0; i < 5; i++) p = x(p, "2026-01-05");
    expect(dominio(p, "gregg", "K")).toBe("aprendendo");
    p = x(x(p, "2026-01-06"), "2026-01-08");
    expect(dominio(p, "gregg", "K")).toBe("dominado");
    expect(K(p).acertos).toBe(7);
  });
  it("quem erra muito revê antes", () => {
    let facil = vazio(), dificil = vazio();
    for (const d of ["2026-01-01", "2026-01-02"]) { dificil = x(x(dificil, d, false), d, false); }
    for (const d of ["2026-01-05", "2026-01-06", "2026-01-08"]) { facil = x(facil, d); dificil = x(dificil, d); }
    expect(K(facil).proxima).toBe("2026-01-12");
    expect(K(dificil).proxima < K(facil).proxima).toBe(true);
  });
  it("escrita por minuto sobrevive a exportar e importar", () => {
    expect(importar(exportar(registrarEscrita(vazio(), 12, "2026-01-05"))).escritas).toEqual([{ ppm: 12, data: "2026-01-05" }]);
  });
});

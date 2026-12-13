import { describe, it, expect } from "vitest";
import { curso, acharModulo, marcarModulo, marcarUnidade, moduloLiberado, unidadeLiberada, unidadeFeita, limiteMs, estado, contexto, SINAIS_DO_CURSO } from "../src/curso.js";
import { SONS, ARMADILHAS } from "../src/fonetica/sons.js";
import { REGRAS } from "../src/regras.js";
import { vazio, valido } from "../src/progresso.js";

describe("curso", () => {
  it("ids únicos, sons e armadilhas existem", () => {
    const ms = curso.unidades.flatMap(u => u.modulos);
    expect(new Set(ms.map(m => m.id)).size).toBe(ms.length);
    ms.forEach(m => (m.sons ?? []).forEach(s => expect(SONS[s], `${m.id}: ${s}`).toBeTruthy()));
    ms.forEach(m => (m.armadilhas ?? []).forEach(l => expect(ARMADILHAS.some(a => a.letra === l), `${m.id}: ${l}`).toBe(true)));
    ms.forEach(m => (m.perguntas ?? []).forEach(p => expect(p.opcoes).toContain(p.resposta)));
  });

  it("acharModulo e índice global", () => {
    expect(acharModulo("F.03")).toMatchObject({ iu: 0, j: 2, indice: 2 });
    expect(acharModulo("nada")).toBe(null);
  });

  it("liberação linear dentro da unidade; unidade opcional sempre livre", () => {
    const u = curso.unidades[0];
    let p = vazio();
    expect(moduloLiberado(u, p, 0)).toBe(true);
    expect(moduloLiberado(u, p, 1)).toBe(false);
    p = marcarModulo(p, "F.01", { concluido: true });
    expect(moduloLiberado(u, p, 1)).toBe(true);
    expect(unidadeLiberada(p, 0)).toBe(true);
    expect(unidadeFeita(u, p)).toBe(false);
  });

  it("estado entra no progresso e continua válido", () => {
    const p = marcarUnidade(marcarModulo(vazio(), "F.01", { guiaVista: true }), "F", { desafio: true });
    expect(estado(p, "F.01")).toEqual({ guiaVista: true });
    expect(valido(p)).toBe(true);
    expect(valido({ ...p, curso: "lixo" })).toBe(false);
  });

  it("limite de tempo cai ao longo do curso, até 5 s", () => {
    expect(limiteMs(0)).toBe(12000);
    expect(limiteMs(10)).toBeLessThan(limiteMs(0));
    expect(limiteMs(500)).toBe(5000);
  });
});

describe("contexto do módulo", () => {
  it("acumula os sinais ensinados até o módulo, inclusive", () => {
    const u = curso.unidades.find(x => x.id === "I");
    const c = contexto(u.modulos.find(m => m.id === "I.04"));
    expect(c.ensinados).toEqual(expect.arrayContaining(["A", "K", "M"]));
    expect(c.ensinados).not.toContain("G");
    expect(c.cap).toBe(1);
    expect(c.foco).toEqual(["M"]);
  });
  it("SINAIS_DO_CURSO tem os sinais ensinados e só eles", () => {
    expect(SINAIS_DO_CURSO.has("K")).toBe(true);
    expect(SINAIS_DO_CURSO.has("Z (inexistente)")).toBe(false); // não é sinal do motor, então nenhuma unidade o ensina
  });
});

import { tracarSinal } from "../src/motor/index.js";
describe("Unidade I", () => {
  const u = () => curso.unidades.find(x => x.id === "I");
  it("existe, com 21 módulos e cap. 1", () => {
    expect(u()).toBeTruthy();
    expect(u().cap).toBe(1);
    expect(u().modulos).toHaveLength(21);
  });
  it("todo sinal do curso existe no motor (todas as unidades do Gregg)", () => {
    curso.unidades.filter(x => !x.fonetica).flatMap(x => x.modulos).flatMap(m => [...(m.sinais ?? []), ...(m.par ?? [])]).forEach(s => expect(tracarSinal("gregg", s).montado, s).toBeTruthy());
  });
  it("todo ensina existe em REGRAS e os ids de módulo seguem o padrão", () => {
    const ms = curso.unidades.filter(x => !x.fonetica).flatMap(x => x.modulos);
    ms.forEach(m => expect(m.id).toMatch(/^[IVX]+\.\d{2}$/));
    ms.filter(m => m.ensina).forEach(m => expect(REGRAS[m.ensina], m.id).toBeTruthy());
  });
  it("par só usa sinais já ensinados antes dele", () => {
    u().modulos.filter(m => m.par).forEach(m => {
      const c = contexto(m);
      m.par.forEach(s => expect(c.ensinados, `${m.id}: ${s}`).toContain(s));
    });
  });
});

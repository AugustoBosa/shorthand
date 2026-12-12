import { describe, it, expect } from "vitest";
import { silabas } from "../src/motor/fala.js";
import { motorMaron } from "../src/motor/maron.js";
import { montar } from "../src/motor/montar.js";
import { tracar, tracarSinal, tabelas } from "../src/motor/index.js";

describe("tracarSinal", () => {
  it.each(["maron", "gregg"])("todo sinal de %s monta sozinho, com dica e ficha", sistema => {
    for (const [nome] of tabelas[sistema].flatMap(g => g[2])) {
      const s = tracarSinal(sistema, nome);
      expect(s.montado, nome).not.toBeNull();
      expect(s.dica.length, nome).toBeGreaterThan(0);
      expect(s.ficha, nome).not.toBeNull();
    }
  });
});

describe("base da pauta", () => {
  it.each([["gregg", "K"], ["gregg", "G"]])("%s: sinal solto %s tem base numérica", (sistema, nome) => {
    const { base, postos } = tracarSinal(sistema, nome).montado;
    expect(Number.isFinite(base)).toBe(true);
    expect(base).toBe(postos[0].inicio[1]);
  });
  it("palavra montada também traz base", () => {
    expect(Number.isFinite(tracar("gregg", { palavra: "casa" }).montado.base)).toBe(true);
  });
});

const sil = w => silabas(w).map(s => s.on.join("") + s.v + (s.nas ? "~" : "") + s.coda).join("-");
const rotulos = w => motorMaron(w).itens.map(i => i.rotulo).join(" ");

describe("sílabas", () => {
  it.each(Object.entries({
    pato: "pa-to", carro: "ka-rro", prato: "pra-to", festa: "fes-ta", porta: "por-ta", dente: "de~-te",
    queijo: "kei-jo", chave: "xa-ve", casa: "ka-za", razão: "rra-zão~", dia: "di-a", saída: "sa-i-da", bom: "bo~",
  }))("%s", (palavra, esperado) => expect(sil(palavra)).toBe(esperado));
});

describe("motor Maron", () => {
  it.each([
    ["meta", "M T"], ["menino", "M N N"], ["falar", "F L -ar -er -ir"],
    ["mar", "M terminal R inclinado"], ["ação", "A -ção -são"],
  ])("%s", (palavra, esperado) => expect(rotulos(palavra)).toBe(esperado));

  it("montar nunca quebra", () => {
    const palavras = "a é eu arte estado algo antes cantor tarde gosto bolas compro aflito sigla argola urso arma alto emulsão coração foram mensão exame táxi banho palha guerra quilo hoje psicologia apto Brasil São 123".split(" ");
    for (const w of [...palavras, ""]) {
      const m = montar(motorMaron(w));
      if (m) expect(m.caixa.every(Number.isFinite), w).toBe(true);
    }
  });
});

describe("tracar", () => {
  it("Maron usa o motor", () => {
    const t = tracar("maron", { palavra: "meta" });
    expect(t.rotulos).toEqual(["M", "T"]);
    expect(t.montado).not.toBeNull();
  });
  it("Gregg usa a lista de sinais", () => {
    const t = tracar("gregg", { palavra: "cama", sinais: ["K", "A", "M", "A"] });
    expect(t.rotulos).toEqual(["K", "A", "M", "A"]);
    expect(t.avisos).toEqual([]);
    expect(t.montado.caixa.every(Number.isFinite)).toBe(true);
  });
  it("Gregg avisa sinal desconhecido", () => {
    expect(tracar("gregg", { palavra: "x", sinais: ["Q"] }).avisos).toEqual(["Sem desenho para Q."]);
  });
});

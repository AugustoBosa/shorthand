import { describe, it, expect } from "vitest";
import { tipoDe } from "../src/exercicios/tipo.js";

describe("tipoDe", () => {
  it("escolha e som passam direto", () => {
    expect(tipoDe({ tipo: "escolha" }, false)).toBe("escolha");
    expect(tipoDe({ tipo: "som" }, true)).toBe("som");
  });
  it("em movimento, tela com peças vira montar e contornar vira sinal", () => {
    expect(tipoDe({ tipo: "tela", pecas: [] }, true)).toBe("montar");
    expect(tipoDe({ tipo: "contornar" }, true)).toBe("sinal");
  });
  it("montar sem peças vira papel (trilha antiga)", () => {
    expect(tipoDe({ tipo: "montar", pecas: null }, false)).toBe("papel");
  });
});

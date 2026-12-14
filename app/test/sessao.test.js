import { describe, it, expect } from "vitest";
import { pecasDe, semelhanca } from "../src/sessao.js";

// gerador fixo para o teste dar sempre o mesmo resultado
const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

describe("peças e distratores", () => {
  it("pecasDe traz os sinais certos, distratores parecidos primeiro e sem repetir o certo", () => {
    const p = pecasDe(["K", "A", "M", "A"], ["K", "G", "R", "L", "N", "M", "A", "Ê"], rng()).map(x => x.nome);
    expect(p.filter(n => n === "A")).toHaveLength(2);
    expect(p).toContain("G");
    expect(p).toContain("N");
    expect(p).toHaveLength(7);
  });
  it("semelhança: começo e fim iguais pesam mais; diferença de tamanho desconta", () => {
    expect(semelhanca("casa", "cama")).toBeGreaterThan(semelhanca("casa", "telefone"));
    expect(semelhanca("casa", "casas")).toBeGreaterThan(semelhanca("casa", "mala"));
  });
});

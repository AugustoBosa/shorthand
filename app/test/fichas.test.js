import { describe, it, expect } from "vitest";
import fichas from "../src/motor/fichas.json";
import { maron, gregg } from "../src/motor/sinais.js";

const nomes = tabela => tabela.flatMap(g => g[2]).map(s => s[0]);

describe.each([["maron", maron], ["gregg", gregg]])("fichas %s", (sistema, tabela) => {
  it("uma ficha por sinal, nem mais nem menos", () => {
    expect(Object.keys(fichas[sistema]).sort()).toEqual(nomes(tabela).sort());
  });
  it("ficha completa", () => {
    for (const [nome, f] of Object.entries(fichas[sistema])) {
      expect(["revisado", "rascunho", "divergente"], nome).toContain(f.status);
      expect(f.fonte.length, nome).toBeGreaterThan(3);
      expect(f.nota.length, nome).toBeGreaterThan(3);
    }
  });
});

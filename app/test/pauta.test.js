import { describe, it, expect } from "vitest";
import { tracar } from "../src/motor/index.js";

describe("pauta (base)", () => {
  it("vogal-círculo inicial não define a linha: vale a consoante seguinte", () => {
    for (const p of ["amo", "ela", "ilha"]) {
      const { montado } = tracar("gregg", { palavra: p });
      const c = montado.postos.find(q => !["A", "Ê", "É", "I", "AI"].includes(q.rotulo));
      expect(montado.base).toBe(c.inicio[1]);
    }
  });
  it("palavra que começa por consoante não muda", () => {
    const { montado } = tracar("gregg", { palavra: "mapa" });
    expect(montado.base).toBe(montado.postos[0].inicio[1]);
  });
});

import { describe, it, expect } from "vitest";
import { vazio } from "../src/progresso.js";
import { vocabulario, marcarModulo, curso, contexto } from "../src/curso.js";
import { sinaisDe } from "../src/palavras.js";

describe("vocabulário do ditado e da escrita livre", () => {
  it("sem módulo do Gregg concluído, nada; os sons não contam", () => {
    expect(vocabulario(vazio())).toEqual([]);
    expect(vocabulario(marcarModulo(vazio(), "F.01", { concluido: true }))).toEqual([]);
  });
  it("vem do último módulo concluído e só usa sinais ensinados até ele", () => {
    const m = curso.unidades.find(u => u.id === "II").modulos.at(-1);
    const v = vocabulario(marcarModulo(marcarModulo(vazio(), "I.04", { concluido: true }), m.id, { concluido: true }));
    const { ensinados, cap } = contexto(m);
    expect(v.length).toBeGreaterThan(20);
    for (const it of v) expect(sinaisDe(it.palavra, cap).every(s => ensinados.includes(s) || s.startsWith("S ("))).toBe(true);
  });
});

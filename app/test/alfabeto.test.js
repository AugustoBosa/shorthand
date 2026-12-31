import { expect, test } from "vitest";
import { GRUPOS, DITONGOS } from "../src/fonetica/alfabeto.js";
import { SONS } from "../src/fonetica/sons.js";

test("o alfabeto traz todos os sons do curso, sem símbolo repetido no grupo e com as letras do som marcadas", () => {
  const geral = GRUPOS.filter(g => !g.variante).flatMap(g => g.sons.map(s => s.ipa));
  expect(new Set(geral).size).toBe(geral.length);
  for (const [id, s] of Object.entries(SONS)) if (s.grupo !== "duplo") expect(geral, id).toContain(s.ipa); // ks são dois sons
  for (const s of GRUPOS.flatMap(g => g.sons)) for (const ex of s.exemplos) expect(ex, s.ipa).toMatch(/^\p{L}*\[\p{L}+\]\p{L}*$/u);
  for (const s of [...GRUPOS.flatMap(g => g.sons.map(s => s.simples)), ...DITONGOS.map(d => d[1])]) expect(s).toMatch(/^[a-záéêóôãõ]+$/); // só letras comuns
  for (const g of GRUPOS) expect(new Set(g.sons.map(s => s.ipa)).size, g.id).toBe(g.sons.length);
});

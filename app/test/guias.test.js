import { test, expect } from "vitest";
import { curso, contexto } from "../src/curso.js";
import { sinaisDe } from "../src/palavras.js";

// os exemplos escritos nas guias (“tampa” = T, A, M, P, A) têm de sair iguais do motor, no capítulo do módulo.
// O U átono (água, suar) aparece no motor como sinal e na guia como risco: fica de fora
const nome = s => s.trim().replace(/ (acima da linha|deitado|esquerda|esquerdo|com risco embaixo)$| \(.*\)$/, "").replace(/[ÊÉ]$/, "E").replace(/^[ÓÔ]$/, "O");
test("exemplos das guias = motor", () => {
  let n = 0;
  for (const m of curso.unidades.filter(u => !u.fonetica).flatMap(u => u.modulos)) for (const { texto } of m.guia.textos) for (const [, palavra, lista] of texto.matchAll(/“(\p{Ll}+)” = ([\p{Lu}, -]+(?:\(círculo\)[\p{Lu}, ]*)?(?:(?:esquerdo|deitado|esquerda)[\p{Lu}, -]*)?)(?=[.;)]| \()/gu)) {
    if (["água", "suar"].includes(palavra) || !lista.includes(",")) continue;
    n++;
    expect(sinaisDe(palavra, contexto(m).cap).map(nome).join(" "), `${m.id} ${palavra}`).toBe(lista.split(",").map(nome).join(" "));
  }
  expect(n).toBeGreaterThan(180);
});

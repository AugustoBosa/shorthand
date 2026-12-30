import { describe, it, expect } from "vitest";
import { notaDe, criarNota, mudarNota, lerNotas, paraMd } from "../src/notas.js";

const armazem = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };
const questao = { tipo: "montar", item: { palavra: "festa", cap: 4, estrito: true } };

describe("log de correções", () => {
  it("a nota leva o que o app usou: som, sinais, módulo e exercício", () => {
    const n = notaDe({ questao, onde: { modulo: "I.05", passo: "montar" }, tela: "#/modulo/I.05", tipo: "pronuncia", comentario: " falo com ê " });
    expect(n).toMatchObject({ palavra: "festa", modulo: "I.05", passo: "montar", exercicio: "montar", comentario: "falo com ê", capitulo: 4, resolvida: false });
    expect(n.som).toBe("/f/ /ɛ/ /s/ /t/ /a/");
    expect(n.sinais).toContain("É");
  });
  it("tela sem exercício: palavra digitada, ou nenhuma", () => {
    expect(notaDe({ tela: "#/vocabulario", tipo: "sinal", palavra: "Casa " }).palavra).toBe("casa");
    expect(notaDe({ tela: "#/", tipo: "outro", comentario: "x" })).toMatchObject({ palavra: null, exercicio: null });
  });
  it("guarda, muda e sobrevive a armazenamento cheio ou estragado", () => {
    const a = armazem(), n = notaDe({ questao, tipo: "sinal" });
    expect(criarNota(n, a)).toBe(true);
    mudarNota(n.id, { dada: ["F", "Ê"], resolvida: true }, a);
    expect(lerNotas(a)).toMatchObject([{ id: n.id, dada: ["F", "Ê"], resolvida: true }]);
    expect(criarNota(n, { getItem: () => null, setItem: () => { throw new Error("cheio"); } })).toBe(false);
    expect(lerNotas({ getItem: () => "{ruim" })).toEqual([]);
  });
  it("o arquivo separa por tipo, põe as resolvidas no fim e traz o JSON de volta", () => {
    const l = [notaDe({ questao, tipo: "sinal", comentario: "traço\ntorto" }), { ...notaDe({ questao, tipo: "pronuncia" }), resolvida: true }], md = paraMd(l);
    expect(md).toContain("Em aberto: 1. Resolvidas: 1.");
    expect(md).toContain("**festa**: traço torto");
    expect(md.indexOf("## Sinal")).toBeLessThan(md.indexOf("## Já resolvidas"));
    expect(JSON.parse(md.split("````json\n")[1].split("\n````")[0])).toEqual(l);
  });
});

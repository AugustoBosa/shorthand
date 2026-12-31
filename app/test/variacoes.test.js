import { describe, it, expect } from "vitest";
import conteudo from "../src/trilhas/conteudo.json";
import curso from "../src/trilhas/curso.json";
import { tracar, variacoes, mesmaPalavra } from "../src/motor/index.js";
import { qualidades } from "../src/motor/gregg.js";
import { DUPLAS } from "../src/motor/timbre.js";
import { pronuncia, soaIgual, somIncerto } from "../src/fonetica/pronuncia.js";
import { qSons } from "../src/fonetica/questoes.js";
import { CANDIDATAS } from "../src/palavras.js";
import { SINAIS_DO_CURSO } from "../src/curso.js";
import { G } from "../src/variantes.js";

const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const item = (palavra, cap = 99) => ({ palavra, cap, estrito: true });
const troca = (w, de, para) => tracar("gregg", item(w)).rotulos.map(x => (x === de ? para : x));
const vale = (w, nomes) => mesmaPalavra(nomes, variacoes("gregg", item(w)));

// todo texto que a pessoa lê ou escreve em Gregg: só os campos de conteúdo, não as chaves do JSON
const c = conteudo, textos = [...Object.values(c.enderecos).flat(), ...c.temas.filter(t => t.id !== "siglas").map(t => t.palavras), ...c.frases, ...c.proverbios, ...c.travalinguas, ...c.praticos,
  ...c.textos.flatMap(t => [t.texto, ...t.opcoes]), ...c.familias.flat(), ...c.hiatos.ditongo, ...c.hiatos.hiato, ...c.mudas.map(m => m[0]),
  ...curso.unidades.flatMap(u => u.modulos.flatMap(m => [...(m.exemplos ?? []), ...(m.palavras ?? []), ...(m.itens ?? []).map(i => i.palavra)]))];
const TODAS = [...new Set([...CANDIDATAS, ...textos.join(" ").toLowerCase().match(/\p{Ll}{2,}/gu)])];
const ATONAS = /^(de|que|se|me|te|lhe|os|do|dos|no|nos|lhes|pro|ao|aos)$/, FORA = /^(kg|km|cep)$/;

describe("timbre de e/o", () => {
  it("ditongo: -oia e -oico são abertos, os outros ficam fechados", () => {
    for (const w of ["joia", "jiboia", "apoiam", "heroico", "paranoicas"]) expect(pronuncia(w), w).toContain("ó");
    for (const w of ["noite", "joio", "goiaba", "moinho"]) expect(pronuncia(w), w).not.toContain("ó");
    for (const w of ["ideia", "plateia"]) expect(pronuncia(w), w).toContain("é");
    for (const w of ["aldeia", "meia", "peixe"]) expect(pronuncia(w), w).toContain("ê");
  });
  it("palavra fora das listas avisa e diz como tirar a dúvida; as do app nunca avisam", () => {
    expect(somIncerto("prole")).toEqual({ letra: "O", aberto: "próle", fechado: "prôle" });
    for (const w of ["próle", "prôle", "mesa", "festa", "casa", "de", "outro", "340", "A.", "tempo"]) expect(somIncerto(w), w).toBe(null);
    expect(TODAS.filter(w => !FORA.test(w) && somIncerto(w))).toEqual([]);
  });
  it("toda palavra do app com e/o na sílaba forte tem o timbre conferido", () => {
    const sem = TODAS.filter(w => { const q = qualidades(w), k = q.tonica, l = q.letras; return !ATONAS.test(w) && !FORA.test(w) && "eo".includes(l[k]) && !/[eo][iu]/.test(w) && !q[k]; });
    expect(sem).toEqual([]);
  });
  it("palavras que saíam com o timbre errado (revisão de 2026-12-30)", () => {
    const tonica = w => { const q = qualidades(w); return q[q.tonica]; };
    for (const w of "perde parece aparece aparecem desce descem segue seguem repete repetem comece completa depressa alfabeto destas diferem tiver vier secam postergam empregam empregas verbo verbos".split(" ")) expect(tonica(w), w).toBe("É");
    for (const w of "escolhe ora amostra encosta olhe".split(" ")) expect(tonica(w), w).toBe("Ó");
    expect(tonica("pela")).toBe("Ê");
    for (const w of ["boa", "soa"]) expect(tonica(w), w).toBe("Ô");
    expect(pronuncia("pro")).toEqual(["p", "r", "u"]);
  });
});

describe("variações de pronúncia", () => {
  it("cada palavra de DUPLAS vale com os dois timbres", () => {
    for (const w of DUPLAS) {
      const v = variacoes("gregg", item(w, 1)); // cap. 1: sem abreviação que esconda a vogal
      expect(v.outra, w).toBeTruthy();
      expect(mesmaPalavra(tracar("gregg", item(w, 1)).rotulos, v), w).toBe(true);
      expect(mesmaPalavra(v.formas[0].rotulos, v), w).toBe(true);
    }
  });
  it("avó e avô, festa e mesa: o outro timbre continua errado", () => {
    expect(vale("avó", troca("avó", "Ó", "Ô"))).toBe(false);
    expect(vale("avô", troca("avô", "Ô", "Ó"))).toBe(false);
    expect(vale("festa", troca("festa", "É", "Ê"))).toBe(false);
    expect(vale("mesa", troca("mesa", "Ê", "É"))).toBe(false);
  });
  it("sílaba fraca aceita o sotaque; i e u escritos, não", () => {
    expect(vale("recado", troca("recado", "Ê", "É"))).toBe(true);
    expect(vale("leite", troca("leite", "I", "Ê"))).toBe(true);
    expect(vale("vida", troca("vida", "I", "Ê"))).toBe(false);
    expect(vale("mala", ["M", "A", "R", "A"])).toBe(false);
  });
  it("som: sotaque não conta como diferença, timbre fixo conta", () => {
    expect(soaIgual(["b", "ô", "l", "o"].map(x => (x === "o" ? "ô" : x)), "bolo")).toBe(true);
    expect(soaIgual(["é", "s", "t", "r", "a"], "extra")).toBe(true);
    expect(soaIgual(["f", "ê", "s", "t", "a"], "festa")).toBe(false);
  });
  it("completar e próximo não oferecem como erro um sinal que vale por sotaque", () => {
    const r = rng(7), n = { ensinados: [...SINAIS_DO_CURSO], cap: 1, regras: [], palavras: [...DUPLAS, "recado", "menino", "leite"].filter(w => w.length > 3) };
    let vistos = 0;
    for (let k = 0; k < 150; k++) for (const g of ["completar", "fechar"]) {
      const q = G[g](n, r); if (!q) continue;
      const v = variacoes("gregg", q.item), certo = tracar("gregg", q.item).rotulos[q.falta]; vistos++;
      expect(q.opcoes.filter(o => o !== certo && v.aceitos[q.falta].includes(o)), q.item.palavra).toEqual([]);
    }
    expect(vistos).toBeGreaterThan(50);
  });
  it("como soa: a opção errada nunca é a mesma palavra com sotaque", () => {
    const r = rng(3);
    expect(["bolo", "leite", "extra", "gosto", "casa", "rato"].map(w => qSons(w, r)).filter(Boolean).length).toBeGreaterThan(3);
    const q = qSons("bolo", r); if (q) expect(q.opcoes).not.toContain("/b/ /o/ /l/ /o/");
  });
});

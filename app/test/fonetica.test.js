import { describe, it, expect } from "vitest";
import { SONS, ARMADILHAS, SINAL_SOM, SINAL_SEQ } from "../src/fonetica/sons.js";
import { qOuvir, qSinal, qLetras, qArmadilha, qSons, questoesDeSom } from "../src/fonetica/questoes.js";
import { fonemas } from "../src/motor/fala.js";
import { gregg } from "../src/motor/sinais.js";
import { SINAIS_DO_CURSO } from "../src/curso.js";

const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const consoantes = Object.keys(SONS).filter(id => ["consoante"].includes(SONS[id].grupo));
const nomesGregg = gregg.flatMap(g => g[2].map(s => s[0]));

describe("tabela de sons", () => {
  it("toda grafia de consoante, lida por fonemas(), dá o som declarado", () => {
    consoantes.forEach(id => SONS[id].grafias.forEach(gr => {
      expect(fonemas(gr.ex), `${id}: ${gr.letras} em ${gr.ex}`).toContain(id);
      expect(gr.ex.normalize("NFD")).toContain(gr.letras.normalize("NFD")); // dá para destacar
    }));
  });

  it("armadilhas: a palavra de cada caso dá o som", () => {
    ARMADILHAS.filter(a => a.letra !== "x" && a.casos[0].sons.every(s => consoantes.includes(s))).forEach(a =>
      a.casos.filter(c => c.sons.length).forEach(c => expect(fonemas(c.ex), `${a.letra} em ${c.ex}`).toContain(c.sons[0])));
  });

  it("sinal → som: só sinais que existem, só sons que existem", () => {
    [...Object.entries(SINAL_SOM), ...Object.entries(SINAL_SEQ)].forEach(([sinal, ids]) => {
      expect(nomesGregg, sinal).toContain(sinal);
      ids.flat().forEach(id => expect(SONS[id], `${sinal}: ${id}`).toBeDefined());
    });
  });

  it("cada consoante do Gregg tem som e cada som de consoante tem sinal ou é escrito por outro", () => {
    ["K", "G", "R", "L", "N", "M", "T", "D", "P", "B", "F", "V", "J", "RR", "LH", "NH", "X (som de ch)"].forEach(s => expect(SINAL_SOM[s]).toHaveLength(1));
  });
});

describe("questões de som", () => {
  const todos = [...SINAIS_DO_CURSO];
  it("qOuvir: a resposta está nas opções, sem repetir", () => {
    Object.keys(SONS).forEach(id => { const q = qOuvir(id, rng()); expect(q.opcoes).toContain(id); expect(new Set(q.opcoes).size).toBe(q.opcoes.length); expect(q.opcoes.length).toBeGreaterThanOrEqual(3); });
  });
  it("qSinal: o sinal certo está nas opções e escreve só esse som", () => {
    const q = qSinal("k", todos, rng());
    expect(q.opcoes).toContain("K");
    expect(q.resposta).toBe("K");
    expect(qSinal("s", todos, rng())).toBeNull(); // dois sinais de S: ambíguo
  });
  it("qLetras: resposta é subconjunto das opções; a mesma letra de outro som não conta", () => {
    const q = qLetras("s", rng());
    q.resposta.forEach(r => expect(q.opcoes).toContain(r));
    expect(q.opcoes).not.toContain("qu (antes de e, i)"); // som K, não S
    expect(qLetras("p", rng())).toBeNull();
  });
  it("qArmadilha: x tem 4 respostas possíveis; h não pergunta", () => {
    const q = qArmadilha("x", rng());
    expect(q.opcoes).toHaveLength(4);
    expect(q.opcoes).toContain(q.resposta);
    expect(qArmadilha("h", rng())).toBeNull();
  });
  it("qSons: chave soa diferente de como se escreve; mala não gera pergunta", () => {
    const q = qSons("chave", rng());
    expect(q.resposta.startsWith("/ʃ/")).toBe(true);
    expect(q.opcoes.length).toBeGreaterThan(1); // lido letra a letra: c = k, h mudo
    expect(qSons("mala", rng())).toBeNull();
  });
  it("etapa: o sinal novo vira uma questão de som e a lição pede formas de escrever", () => {
    const q = questoesDeSom({ novos: ["P", "B", "F"], saber: ["K", "P", "B", "F", "M"], sons: ["x"], etapa: 0, rng: rng() });
    expect(q.length).toBeGreaterThanOrEqual(1);
    q.forEach(x => expect(x.tipo).toBe("som"));
  });
});

describe("sons dos sinais", () => {
  it("somDoSinal: o som no lugar do nome", async () => {
    const { somDoSinal } = await import("../src/fonetica/sons.js");
    expect(somDoSinal("K")).toBe("/k/");
    expect(somDoSinal("S (esquerdo)")).toBe("/s/ ou /z/");
    expect(somDoSinal("TEN")).toBe("/ten/ ou /den/"); // o mesmo sinal serve aos dois
  });
});

describe("pronúncia das palavras", () => {
  const soa = { fixo: "f i k s u", táxi: "t a k s i", próximo: "p ɾ ɔ s i m u", exame: "e z a m i", peixe: "p e i ʃ i", trânsito: "t ɾ ã z i t u", tranquilo: "t ɾ ã k u i l u", queijo: "k e i ʒ u",
    melhor: "m e ʎ ɔ ɾ", letra: "l e t ɾ a", festa: "f ɛ s t a", novo: "n o v u", novos: "n ɔ v u s", campo: "k ã p u", homem: "o m ẽ i", falam: "f a l ã u", caíram: "k a i ɾ ã u", limões: "l i m õ i s", mesmo: "m e z m u", muito: "m ũ i t u" };
  it.each(Object.entries(soa))("%s = %s", async (w, ipa) => {
    const { pronuncia } = await import("../src/fonetica/pronuncia.js"), { simbolo } = await import("../src/fonetica/sons.js");
    expect(pronuncia(w).map(x => simbolo(x).slice(1, -1)).join(" ")).toBe(ipa);
  });
  it("toda palavra do app com e/o tônico tem timbre definido", async () => {
    const { qualidades } = await import("../src/motor/gregg.js"), { CANDIDATAS } = await import("../src/palavras.js");
    expect(CANDIDATAS.filter(w => { const q = qualidades(w), v = w.match(/[aeiouáàâãéêíóôõúü]/g); return v.length === q.length && "eo".includes(v[q.tonica]) && !/[eo][iu]/.test(w) && !q[q.tonica]; })).toEqual([]);
  });
});

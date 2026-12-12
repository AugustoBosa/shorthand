import { describe, it, expect } from "vitest";
import { SONS, ARMADILHAS, SINAL_SOM, SINAL_SEQ } from "../src/fonetica/sons.js";
import { qOuvir, qSinal, qLetras, qArmadilha, qSons, questoesDeSom } from "../src/fonetica/questoes.js";
import { fonemas } from "../src/motor/fala.js";
import { gregg } from "../src/motor/sinais.js";
import { trilhas } from "../src/trilhas/index.js";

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

  it("armadilhas: a palavra de cada caso dá o som (o x de táxi é a exceção do motor)", () => {
    ARMADILHAS.filter(a => a.letra !== "x" && a.casos[0].sons.every(s => consoantes.includes(s))).forEach(a =>
      a.casos.filter(c => c.sons.length).forEach(c => expect(fonemas(c.ex), `${a.letra} em ${c.ex}`).toContain(c.sons[0])));
  });

  it("sinal → som: só sinais que existem, só sons que existem", () => {
    [...Object.entries(SINAL_SOM), ...Object.entries(SINAL_SEQ)].forEach(([sinal, ids]) => {
      expect(nomesGregg, sinal).toContain(sinal);
      ids.forEach(id => expect(SONS[id], `${sinal}: ${id}`).toBeDefined());
    });
  });

  it("cada consoante do Gregg tem som e cada som de consoante tem sinal ou é escrito por outro", () => {
    ["K", "G", "R", "L", "N", "M", "T", "D", "P", "B", "F", "V", "J", "RR", "LH", "NH", "X (som de ch)"].forEach(s => expect(SINAL_SOM[s]).toHaveLength(1));
  });
});

describe("questões de som", () => {
  const todos = [...new Set(trilhas.gregg.licoes.flatMap(l => l.sinaisNovos))];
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
    expect(q.opcoes).toContain("/k/ /a/ /v/ /e/"); // lido letra a letra: c = k, h mudo
    expect(qSons("mala", rng())).toBeNull();
  });
  it("etapa: o sinal novo vira uma questão de som e a lição pede formas de escrever", () => {
    const q = questoesDeSom({ novos: ["P", "B", "F"], saber: ["K", "P", "B", "F", "M"], sons: ["x"], etapa: 0, rng: rng() });
    expect(q.length).toBeGreaterThanOrEqual(1);
    q.forEach(x => expect(x.tipo).toBe("som"));
  });
});

describe("bloco de sons (antes dos sinais)", async () => {
  const { montarSessao, montarDesafio } = await import("../src/sessao.js");
  const { secoesDe } = await import("../src/telas/Mapa.jsx");
  const { liberada, vazio } = await import("../src/progresso.js");
  const t = trilhas.gregg, gen = (s = 3) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const fon = t.licoes.map((l, i) => [l, i]).filter(([l]) => l.fonetica);

  it("abre a trilha, numa seção só dele, sem sinais nem palavras", () => {
    expect(fon.length).toBeGreaterThan(0);
    expect(fon.map(([, i]) => i)).toEqual(fon.map((_, k) => k));
    expect(secoesDe(t)[0].licoes.map(([l]) => l.id)).toEqual(fon.map(([l]) => l.id));
    expect(secoesDe(t).flatMap(s => s.licoes.map(([l]) => l.id))).toEqual(t.licoes.map(l => l.id));
    fon.forEach(([l]) => { expect(l.sinaisNovos).toEqual([]); expect(l.palavras).toEqual([]); l.sons.forEach(id => expect(SONS[id], id).toBeDefined()); });
  });

  it("nível 1: cartões de cada som uma vez, e só questões de som", () => {
    fon.forEach(([l, i]) => {
      const q = montarSessao(t, i, gen());
      expect(q.flatMap(x => x.novosSons ?? [])).toEqual(l.sons);
      q.forEach(x => expect(x.tipo).toBe("som"));
      l.sons.forEach(id => expect(q.some(x => x.modo === "som" && x.resposta === id), `${l.id} ${id}`).toBe(true));
    });
  });

  it("níveis 2 e 3 e o desafio: 10 questões de som, sem cartões", () => {
    fon.forEach(([, i]) => [2, 3].forEach(n => {
      const q = montarSessao(t, i, gen(), 12, [], n);
      expect(q).toHaveLength(10);
      q.forEach(x => { expect(x.tipo).toBe("som"); expect(x.novosSons).toBeUndefined(); });
    }));
    const d = montarDesafio(t, 0, fon.length - 1, gen());
    expect(d).toHaveLength(10);
    d.forEach(x => expect(x.tipo).toBe("som"));
  });

  it("quem já fez uma lição continua com ela liberada, mesmo sem o bloco de sons", () => {
    const i = t.licoes.findIndex(l => l.id === "gregg-1");
    expect(liberada(t, vazio(), i)).toBe(false);
    expect(liberada(t, { ...vazio(), licoes: { "gregg-1": { concluida: true, melhor: 9, nivel: 1 } } }, i)).toBe(true);
  });

  it("nas lições de sinais o som volta: \"como soa?\" mesmo sem som pedido, e o montar alterna desenho e desenho + som", () => {
    const i = t.licoes.findIndex(l => l.id === "gregg-9");
    expect(t.licoes[i].sons ?? []).toEqual([]);
    const q = montarSessao(t, i, gen());
    expect(q.some(x => x.tipo === "som" && x.modo === "sons")).toBe(true);
    const m = q.filter(x => x.tipo === "montar");
    expect(new Set(m.map(x => x.comSom))).toEqual(new Set([true, false]));
  });

  it("somDoSinal: o som no lugar do nome", async () => {
    const { somDoSinal } = await import("../src/fonetica/sons.js");
    expect(somDoSinal("K")).toBe("/k/");
    expect(somDoSinal("S (esquerdo)")).toBe("/s/ ou /z/");
    expect(somDoSinal("TEN")).toBe("/ten/");
  });
});

import { describe, it, expect } from "vitest";
import { reconhecer, encaixar, semPontos, comprimento } from "../src/reconhecer.js";
import { LIMITE } from "../src/correcao.js";

const linha = (a, b, n = 21) => Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)]);
const arco = (cx, cy, r, de, ate, n = 21) => Array.from({ length: n }, (_, i) => { const t = de + (ate - de) * i / (n - 1); return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
const cand = (nome, linhas, sinal = true) => ({ nome, sinal, linhas: [linhas], comp: comprimento([linhas]) });

const N = cand("N", linha([76, 75], [124, 75])); // reta curta
const M = cand("M", linha([42, 75], [158, 75])); // reta longa
const T = cand("T", linha([82, 90], [120, 64]));
const U = cand("U", arco(100, 60, 30, Math.PI, 0).map(([x, y]) => [x, 120 - y]));
const todos = [N, M, T, U];
const tremer = l => l.map(([x, y], i) => [x, y + 1.5 * Math.sin(i / 2)]); // tremor suave, como a mão

describe("reconhecer", () => {
  it("traço tremido é reconhecido", () => {
    expect(reconhecer([tremer(U.linhas[0])], todos)[0].nome).toBe("U");
    expect(reconhecer([tremer(T.linhas[0])], todos)[0].nome).toBe("T");
  });

  it("o tamanho desempata reta curta e reta longa", () => {
    expect(reconhecer([tremer(linha([20, 100], [70, 100]))], todos)[0].nome).toBe("N");
    expect(reconhecer([tremer(linha([20, 100], [140, 100]))], todos)[0].nome).toBe("M");
  });

  it("rabisco não passa do limite", () => {
    const rabisco = [[0, 0], [60, 40], [10, 50], [70, 0], [20, 90], [80, 80]];
    expect(reconhecer([rabisco], todos)[0].distancia).toBeGreaterThan(LIMITE);
  });

  it("pontinhos do dedo são ignorados, e sem traço não há resultado", () => {
    expect(semPontos([[[5, 5], [6, 5]], linha([0, 0], [50, 0])])).toHaveLength(1);
    expect(reconhecer([[[5, 5], [6, 5]]], todos)).toEqual([]);
  });

  it("palavras não levam penalidade de tamanho", () => {
    const palavra = cand("pato", linha([0, 0], [300, 0]), false);
    expect(reconhecer([linha([10, 10], [40, 10])], [palavra])[0].nota).toBeCloseTo(0, 1);
  });
});

describe("encaixar", () => {
  it("leva a caixa do modelo para cima do desenho", () => {
    // modelo 0..100 × 0..0 desenhado em 50..250 × 100..100: escala 2, deslocado
    expect(encaixar([0, 0, 100, 0], [linha([50, 100], [250, 100])])).toBe("translate(50 100) scale(2)");
  });
});

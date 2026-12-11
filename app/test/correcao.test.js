import { describe, it, expect } from "vitest";
import { comparar, reamostrar } from "../src/correcao.js";

const linha = (a, b, n = 20) => Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)]);
const arco = (cx, cy, r, de, ate, n = 30) => Array.from({ length: n }, (_, i) => {
  const t = de + (ate - de) * i / (n - 1);
  return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
});
const tigela = arco(100, 60, 30, Math.PI, 0).map(([x, y]) => [x, 120 - y]); // ∪ da esquerda para a direita

describe("correção do desenho", () => {
  it("reamostrar dá n pontos igualmente espaçados", () => {
    const r = reamostrar([[0, 0], [10, 0]], 11);
    expect(r).toHaveLength(11);
    expect(r[5][0]).toBeCloseTo(5);
  });

  it("o mesmo traço confere", () => {
    expect(comparar([tigela], [tigela]).certo).toBe(true);
  });

  it("tamanho e posição não importam", () => {
    const grande = tigela.map(([x, y]) => [x * 3 + 40, y * 3 - 7]);
    expect(comparar([grande], [tigela]).certo).toBe(true);
  });

  it("tremido leve ainda confere", () => {
    const tremido = tigela.map(([x, y], i) => [x + (i % 3 - 1) * 1.5, y + (i % 2 ? 1.5 : -1.5)]);
    expect(comparar([tremido], [tigela]).certo).toBe(true);
  });

  it("horizontal não confere com vertical", () => {
    expect(comparar([linha([0, 0], [60, 0])], [linha([0, 0], [0, 60])]).certo).toBe(false);
  });

  it("a tigela não confere com uma reta", () => {
    expect(comparar([linha([70, 90], [130, 90])], [tigela]).certo).toBe(false);
  });

  it("sentido contrário não confere e é apontado", () => {
    const r = comparar([[...tigela].reverse()], [tigela]);
    expect(r.certo).toBe(false);
    expect(r.invertido).toBe(true);
  });

  it("desenho vazio não confere", () => {
    expect(comparar([], [tigela]).certo).toBe(false);
  });

  it("vários traços contam na ordem em que foram feitos", () => {
    const a = linha([0, 0], [50, 0]), b = linha([50, 0], [50, 50]);
    expect(comparar([a, b], [[...a, ...b]]).certo).toBe(true);
  });
});

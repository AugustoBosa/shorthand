import { describe, it, expect } from "vitest";
import { escreverGregg, ovalLigado, motorGregg, amostrar } from "../src/motor/gregg.js";
import { pontos, montar } from "../src/motor/montar.js";

const vogal = (ids, i) => escreverGregg(ids).itens[i];
const raioMedio = it => (it.oval[0] + it.oval[1]) / 2;
const centroRel = it => it.centro.map((v, k) => v - pontos(it.t[0])[0][k]); // centro relativo ao ponto de junção
const unit = v => v.map(x => x / Math.hypot(...v));
const paralelo = (u, v) => { const [a, b] = [unit(u), unit(v)]; return Math.abs(a[0] * b[1] - a[1] * b[0]) < 0.02 && a[0] * b[0] + a[1] * b[1] > 0; };
// pontos de um caminho M + C...: [início, c1, c2, fim, c1, c2, fim...]
const naOval = ([x, y], [cx, cy], a, b) => {
  const th = -30 * Math.PI / 180, dx = x - cx, dy = y - cy;
  const lx = dx * Math.cos(th) + dy * Math.sin(th), ly = -dx * Math.sin(th) + dy * Math.cos(th);
  return (lx / a) ** 2 + (ly / b) ** 2;
};

describe("ligações do Gregg", () => {
  it("sem traço seguinte, o laço fecha no ponto de junção", () => {
    const p = pontos(ovalLigado(24, 16, [1, 0], null, 1).d);
    expect(p[0]).toEqual([100, 70]);
    expect(p.at(-1)[0]).toBeCloseTo(100, 0);
    expect(p.at(-1)[1]).toBeCloseTo(70, 0);
  });

  it.each([[[1, -0.7], [1, 0], 1], [[1, 0], [1, 1], 1], [[0, 1], [1, 0], -1], [[1, 0], [1, -1], 1]])(
    "com traço seguinte, a vogal vira laço: entra na direção %j e sai noutro ponto na direção %j", (entrada, saida, lado) => {
      const { d } = ovalLigado(24, 16, entrada, saida, lado);
      const p = pontos(d);
      expect(paralelo([p[1][0] - p[0][0], p[1][1] - p[0][1]], entrada)).toBe(true); // entra sem quina
      expect(paralelo([p.at(-1)[0] - p.at(-2)[0], p.at(-1)[1] - p.at(-2)[1]], saida)).toBe(true); // sai sem quina
      expect(Math.hypot(p.at(-1)[0] - 100, p.at(-1)[1] - 70)).toBeGreaterThan(3); // não termina no mesmo ponto
    });

  it.each([[[1, 0], [1, 0.2], 1], [[1, 0], [0, 1], 1], [[1, 0], [-1, 0], 1], [[1, 0], [0, -1], 1]])(
    "o laço sempre dá a volta, para fechar a oval (entrada %j, saída %j)", (entrada, saida, lado) => {
      expect(ovalLigado(24, 16, entrada, saida, lado).volta).toBeGreaterThanOrEqual(200);
    });

  it("o laço corre pela borda da oval inclinada ~30°", () => {
    const { d, centro } = ovalLigado(24, 16, [1, -0.5], [1, 0.3], 1);
    pontos(d).filter((_, i) => i % 3 === 0).forEach(q => expect(naOval(q, centro, 24, 16)).toBeCloseTo(1, 1));
  });

  it("depois do K (curva por cima), o A fica dentro da curva: para dentro do arco", () => {
    const [cx] = centroRel(vogal(["K", "A", "M", "A"], 1));
    expect(cx).toBeLessThan(0); // o fim do K desce pela direita; o miolo do arco fica à esquerda
  });

  it("depois do R (curva por baixo), o A fica dentro da curva: acima", () => {
    const [, cy] = centroRel(vogal(["R", "A", "T", "A"], 1));
    expect(cy).toBeLessThan(0);
  });

  it("entre retas (D + A + M) o círculo gira em sentido horário", () => {
    expect(vogal(["D", "A", "M", "A"], 1).lado).toBe(1);
  });

  it("o A é uma oval de ~1/3 do L e ~2/3 do K, com largura de 2/3; o pequeno tem menos da metade", () => {
    expect(vogal(["K", "A"], 1).oval).toEqual([20, 13]);
    expect(vogal(["K", "Ê"], 1).oval).toEqual([11, 8]);
  });

  it("entre curva oblíqua e reta, o círculo fica fora do ângulo (§18): P + A + T fica embaixo, como um 6", () => {
    const [, cy] = centroRel(vogal(["P", "A", "T", "A"], 1));
    expect(cy).toBeGreaterThan(0);
  });

  it("entre curvas em sentido contrário, fora da primeira (§9): K + A + L fica à direita do fim do K", () => {
    const [cx] = centroRel(vogal(["K", "A", "L"], 1));
    expect(cx).toBeGreaterThan(0); // o K termina descendo; dentro dele seria à esquerda
  });

  it.each([["nação"], ["lição"], ["missão"]])("em %s a reta do ÇÃO não some dentro da oval", palavra => {
    const m = montar(motorGregg(palavra));
    const ov = m.postos.at(-2), cao = m.postos.at(-1);
    const c = [ov.centro[0] + ov.dx, ov.centro[1] + ov.dy];
    const [p0, p1] = pontos(cao.t[0]).map(([x, y]) => [x + cao.dx, y + cao.dy]);
    for (let k = 1; k <= 10; k++) {
      const q = [p0[0] + (p1[0] - p0[0]) * k / 10, p0[1] + (p1[1] - p0[1]) * k / 10];
      expect(naOval(q, c, ...ov.oval)).toBeGreaterThan(0.9);
    }
  });

  it.each([["casa"], ["massa"], ["mesa"]])("em %s os dois círculos não se sobrepõem", palavra => {
    const m = montar(motorGregg(palavra));
    const c = m.postos.filter(p => p.centro).map(p => [p.centro[0] + p.dx, p.centro[1] + p.dy, raioMedio(p)]);
    expect(c).toHaveLength(2);
    expect(Math.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1])).toBeGreaterThanOrEqual(c[0][2] + c[1][2]);
  });

  it.each([["pata"], ["vaca"], ["papa"], ["sapo"], ["tato"], ["dado"]])("em %s a oval não cobre as consoantes", palavra => {
    const m = montar(motorGregg(palavra));
    const ovais = m.postos.filter(p => p.centro);
    const tracos = m.postos.filter(p => !p.centro);
    tracos.forEach(t => {
      const pts = amostrar(t.t[0]).map(([x, y]) => [x + t.dx, y + t.dy]);
      const [ini, fim] = [pts[0], pts.at(-1)];
      const meio = pts.filter(p => Math.hypot(p[0] - ini[0], p[1] - ini[1]) > 10 && Math.hypot(p[0] - fim[0], p[1] - fim[1]) > 10);
      ovais.forEach(o => {
        const c = [o.centro[0] + o.dx, o.centro[1] + o.dy];
        expect(meio.filter(p => naOval(p, c, ...o.oval) < 1.4).length).toBeLessThanOrEqual(1);
      });
      // nem corre por cima de outra consoante; cruzar pode (Harter, §18: "bate", "pena")
      tracos.filter(u => u !== t).forEach(u => {
        const outros = amostrar(u.t[0]).map(([x, y]) => [x + u.dx, y + u.dy]);
        expect(meio.filter(p => outros.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 5)).length).toBeLessThanOrEqual(2);
      });
    });
  });

  it("a pena segue do fim do laço, não da marca do É", () => {
    const m = montar(escreverGregg(["T", "É", "L", "A"]));
    const [, e, l] = m.postos;
    const fim = pontos(e.t[0]).at(-1);
    expect(l.inicio[0]).toBeCloseTo(fim[0] + e.dx);
    expect(l.inicio[1]).toBeCloseTo(fim[1] + e.dy);
  });

  it("a oval não esconde a consoante vizinha (lapa, vaca)", () => {
    // fração de cada traço a mais de 6 unidades (espessura do traço + folga) de qualquer outro
    const visivel = w => {
      const { postos } = montar(motorGregg(w));
      const fino = d => amostrar(d).flatMap((p, i, l) => i ? [1, 2, 3, 4].map(s => [l[i - 1][0] + (p[0] - l[i - 1][0]) * s / 4, l[i - 1][1] + (p[1] - l[i - 1][1]) * s / 4]) : [p]);
      const pts = postos.map(p => fino(p.t[0]).map(([x, y]) => [x + p.dx, y + p.dy]));
      return pts.map((meus, i) => {
        const outros = pts.filter((_, j) => j !== i).flat();
        return meus.filter(a => !outros.some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < 6)).length / meus.length;
      });
    };
    expect(visivel("lapa")[2]).toBeGreaterThan(0.45); // P; antes ficava em 0,19
    expect(visivel("vaca")[2]).toBeGreaterThan(0.7); // K; antes 0,5
    expect(visivel("mapa")[2]).toBeGreaterThan(0.45); // P
  });
});

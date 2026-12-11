import { ponto } from "./sinais.js";

// copiado de docs/ferramentas/sinais.html
// ---------- montagem: liga o começo de cada sinal ao fim do anterior ----------
export function pontos(d) {
  let x = 0, y = 0;
  const pts = [];
  for (const [, c, n] of d.matchAll(/([MLCah])([^MLCah]*)/g)) {
    const v = n.match(/-?\d*\.?\d+/g).map(Number);
    if (c === "a") for (let i = 0; i < v.length; i += 7) {
      // caixa do arco: em volta do meio da corda (o centro, nas meias-ovais do Gregg), com o semi-eixo maior
      const r = Math.max(v[i], v[i + 1]), mx = x + v[i + 5] / 2, my = y + v[i + 6] / 2;
      pts.push([mx - r, my - r], [mx + r, my + r]);
      x += v[i + 5]; y += v[i + 6];
      pts.push([x, y]);
    } else if (c === "h") { x += v[0]; pts.push([x, y]); }
    else { for (let i = 0; i < v.length; i += 2) pts.push([v[i], v[i + 1]]); [x, y] = pts.at(-1); }
  }
  return pts;
}
export const caixa = pts => [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
export function montar({ itens, marcas, sublinha }) {
  let pena = [0, 0], tudo = null;
  const postos = [];
  for (const it of itens) {
    const pts = it.t.flatMap(pontos), s = it.s ?? 1, [x0, y0, x1, y1] = caixa(pts).map(n => n * s);
    const ini = pts[0].map(n => n * s), fim = pontos(it.t[it.fimNo ?? it.t.length - 1]).at(-1).map(n => n * s);
    let dx = pena[0] - ini[0], dy = pena[1] - ini[1];
    if (postos.length) {
      const ant = postos.at(-1).caixa;
      if (it.pos === "lado") dx = tudo[2] + 14 - x0;
      if (it.pos === "linha") { dx = tudo[2] + 6 - x0; dy = ant[1] - y0; } // ao lado, alinhado pelo topo (algarismos)
      if (it.pos === "acima") { dx = tudo[2] + 8 - x0; dy = ant[1] + 6 - y1; }
      if (it.pos === "abaixo") { dx = pena[0] - x0 - 4; dy = ant[3] + 10 - y0; }
      if (it.pos === "cruza") { dx = pena[0] - (x0 + x1) / 2; dy = pena[1] - (y0 + y1) / 2 - 4; }
    }
    const c = [x0 + dx, y0 + dy, x1 + dx, y1 + dy];
    postos.push({ ...it, s, dx, dy, caixa: c, inicio: [ini[0] + dx, ini[1] + dy] });
    pena = [fim[0] + dx, fim[1] + dy];
    tudo = tudo ? [Math.min(tudo[0], c[0]), Math.min(tudo[1], c[1]), Math.max(tudo[2], c[2]), Math.max(tudo[3], c[3])] : [...c];
  }
  if (!tudo) return null;
  const extras = [];
  for (const m of marcas) {
    const p = postos[Math.min(m.i, postos.length - 1)];
    const [x, y] = m.noInicio ? [p.inicio[0] + 8, p.inicio[1] - 2] : [(p.caixa[0] + p.caixa[2]) / 2 + 6, p.caixa[1] - 9];
    for (let k = 0; k < m.n; k++) extras.push(ponto(+(x + k * 9).toFixed(1), +y.toFixed(1)));
  }
  if (sublinha) extras.push(`M${tudo[0]} ${tudo[3] + 12} L${Math.max(tudo[2], tudo[0] + 20)} ${tudo[3] + 12}`);
  const todos = caixa([[tudo[0], tudo[1]], [tudo[2], tudo[3]], ...extras.flatMap(pontos)]);
  return { postos, extras, caixa: todos };
}

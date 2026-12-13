import { ponto } from "./sinais.js";

// ponytail: cópia das vogais-círculo de gregg.js (OVAL); importar de lá criaria ciclo
const CIRCULOS = new Set(["A", "AI", "AÍ", "AÉ", "EA", "IA", "AIA", "Ê", "É", "I", "EI", "IE", "IEI"]);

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

// pontos ao longo de M, L e C (curvas de Bézier amostradas); outros comandos usam os pontos de pontos()
export function amostrar(d) {
  if (!/^[MLC\d\s.,-]+$/.test(d)) return pontos(d);
  const v = d.match(/-?\d*\.?\d+/g).map(Number), out = [[v[0], v[1]]];
  const cmds = d.match(/[MLC]/g).slice(1);
  let k = 2;
  for (const c of cmds) {
    const p = out.at(-1);
    if (c === "L") {
      for (let s = 1; s <= 8; s++) out.push([p[0] + (v[k] - p[0]) * s / 8, p[1] + (v[k + 1] - p[1]) * s / 8]);
      k += 2;
      continue;
    }
    const [x1, y1, x2, y2, x, y] = v.slice(k, k + 6); k += 6;
    for (let s = 1; s <= 8; s++) {
      const t = s / 8, u = 1 - t;
      out.push([u * u * u * p[0] + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x, u * u * u * p[1] + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y]);
    }
  }
  return out;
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
      if (it.pos === "lado") dx = tudo[2] + (s < 1 ? 4 : 14) - x0;
      if (it.pos === "linha") { dx = tudo[2] + 6 - x0; dy = ant[1] - y0; } // ao lado, alinhado pelo topo (algarismos)
      if (it.pos === "acima") { dx = tudo[2] + 8 - x0; dy = ant[1] + 6 - y1; }
      if (it.pos === "abaixo") { dx = pena[0] - x0 - 4; dy = ant[3] + 10 - y0; }
      if (it.rotulo === "INICIAL") { // §138: os dois risquinhos ficam logo embaixo do ponto mais baixo do sinal da letra
        const a = postos.at(-1), baixo = a.t.flatMap(amostrar).map(p => [p[0] * a.s + a.dx, p[1] * a.s + a.dy]).reduce((m, p) => p[1] > m[1] ? p : m);
        dx = baixo[0] - (x0 + x1) / 2; dy = ant[3] + 5 - y0;
      }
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
  // base = linha de escrita: onde começa o 1º sinal que não é círculo de vogal (a vogal inicial fica pendurada na linha da consoante)
  const ancora = postos.find(q => !CIRCULOS.has(q.rotulo)) ?? postos[0];
  return { postos, extras, caixa: todos, base: ancora.inicio[1] };
}

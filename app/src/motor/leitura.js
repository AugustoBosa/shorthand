// Leitura do traço à mão. Duas perguntas, uma mesma medida de custo:
//   ler(tracos)            que sinais são estes? (sem saber a palavra)
//   diagnosticar(tracos,m) quais sinais desta palavra saíram certos, e o que houve com os outros?
// O traço vira uma lista de pontos a passo constante, em unidades do modelo. Programação dinâmica escolhe onde um sinal
// termina e o outro começa; cada pedaço é comparado com o sinal centrado (a posição no papel não conta; tamanho, forma e sentido contam).
// Marcas (ponto e risquinho) são traços soltos e pequenos: ficam fora do alinhamento e são conferidas pelo lugar.
import { gregg } from "./sinais.js";

// ---------- geometria ----------
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const compr = l => { let s = 0; for (let i = 1; i < l.length; i++) s += dist(l[i - 1], l[i]); return s; };

// arco SVG (rx ry rotação grande sentido dx dy) -> pontos; conversão de extremos para centro (especificação do SVG, F.6.5)
function arco([x0, y0], [rx, ry, rot, grande, sentido, dx, dy]) {
  const f = rot * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), hx = -dx / 2, hy = -dy / 2;
  const x1 = c * hx + s * hy, y1 = -s * hx + c * hy;
  const k = Math.max(1, Math.sqrt((x1 / rx) ** 2 + (y1 / ry) ** 2)); rx *= k; ry *= k;
  const q = Math.sqrt(Math.max(0, ((rx * ry) ** 2 - (rx * y1) ** 2 - (ry * x1) ** 2) / ((rx * y1) ** 2 + (ry * x1) ** 2))) * (grande === sentido ? -1 : 1);
  const cx1 = q * rx * y1 / ry, cy1 = -q * ry * x1 / rx, cx = c * cx1 - s * cy1 + x0 + dx / 2, cy = s * cx1 + c * cy1 + y0 + dy / 2;
  const a0 = Math.atan2((y1 - cy1) / ry, (x1 - cx1) / rx);
  let da = Math.atan2((-y1 - cy1) / ry, (-x1 - cx1) / rx) - a0;
  if (sentido && da < 0) da += 2 * Math.PI;
  if (!sentido && da > 0) da -= 2 * Math.PI;
  return Array.from({ length: 24 }, (_, i) => { const a = a0 + da * (i + 1) / 24, u = rx * Math.cos(a), v = ry * Math.sin(a); return [c * u - s * v + cx, s * u + c * v + cy]; });
}
// path (M, L, C, a, h: o que as tabelas de sinais usam) -> linha de pontos. Não precisa do DOM
export function linhaDoPath(d) {
  const out = [];
  for (const [, c, n] of d.matchAll(/([MLCah])([^MLCah]*)/g)) {
    const v = n.match(/-?\d*\.?\d+/g).map(Number), p = out.at(-1);
    if (c === "M") out.push([v[0], v[1]]);
    else if (c === "h") out.push([p[0] + v[0], p[1]]);
    else if (c === "L") for (let i = 0; i < v.length; i += 2) out.push([v[i], v[i + 1]]);
    else if (c === "a") for (let i = 0; i < v.length; i += 7) out.push(...arco(out.at(-1), v.slice(i, i + 7)));
    else for (let i = 0; i < v.length; i += 6) {
      const a = out.at(-1), [x1, y1, x2, y2, x, y] = v.slice(i, i + 6);
      for (let s = 1; s <= 12; s++) { const t = s / 12, u = 1 - t; out.push([u ** 3 * a[0] + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x, u ** 3 * a[1] + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y]); }
    }
  }
  return out;
}
// n pontos igualmente espaçados
function espacar(l, n) {
  const ac = [0];
  for (let i = 1; i < l.length; i++) ac.push(ac[i - 1] + dist(l[i - 1], l[i]));
  const total = ac.at(-1), out = [];
  for (let k = 0, j = 1; k < n; k++) {
    const alvo = total * k / (n - 1 || 1);
    while (j < l.length - 1 && ac[j] < alvo) j++;
    const t = l.length < 2 ? 0 : Math.min(1, Math.max(0, (alvo - ac[j - 1]) / ((ac[j] - ac[j - 1]) || 1))), a = l[j - 1], b = l[j] ?? a;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}
const meio = l => [l.reduce((s, p) => s + p[0], 0) / l.length, l.reduce((s, p) => s + p[1], 0) / l.length];

// linhas do desenho montado, traço a traço, na ordem de escrita (pontinhos ficam de fora)
export const linhasDe = m => m.postos.flatMap(p => p.t.map(d => linhaDoPath(d).map(([x, y]) => [x * p.s + p.dx, y * p.s + p.dy])).filter(l => compr(l) >= 3));

// ---------- modelo ----------
const NP = 12;           // pontos por pedaço comparado
const MARCA = 15;        // traço solto menor que isto (unidades do modelo) é ponto ou risquinho, não sinal
const RAIO = { A: 16.5, AI: 16.5, "AÍ": 16.5, "AÉ": 16.5, EA: 16.5, IA: 16.5, AIA: 16.5, "Ê": 9.5, "É": 9.5, I: 9.5, EI: 9.5, IE: 9.5, IEI: 9.5 };
// soma das viradas da linha, medida como no traço
function giroDe(l) {
  const q = espacar(l, Math.max(4, Math.round(compr(l) / 4) + 1));
  let v = 0;
  for (let i = 2; i < q.length; i++) { const a = [q[i - 1][0] - q[i - 2][0], q[i - 1][1] - q[i - 2][1]], b = [q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]]; v += Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]); }
  return v;
}
const alvoDe = (rotulo, l) => {
  const L = compr(l), pts = espacar(l, NP), c = meio(pts), hs = pts.map(p => dist(p, c)), h = hs.reduce((x, y) => x + y, 0) / NP;
  // círculo: mede o laço como ele sai na palavra (às vezes dá volta e meia para ligar)
  const circ = RAIO[rotulo] && { raio: (h + RAIO[rotulo]) / 2, torto: Math.sqrt(hs.reduce((x, y) => x + (y - h) ** 2, 0) / NP) / h, cauda: Math.max(...hs) / h };
  return { rotulo, L, raio: 0, ...circ, sigma: 4 + 0.075 * L, giro: giroDe(l), pts: pts.map(p => [p[0] - c[0], p[1] - c[1]]) };
};
// tipo da marca: ponto (toque) ou risco
const tipoMarca = l => (compr(l) < 5 ? "ponto" : "risco");
export function modeloDe(montado) {
  const partes = montado.postos.map((p, i) => {
    const ls = p.t.map(d => linhaDoPath(d).map(([x, y]) => [x * p.s + p.dx, y * p.s + p.dy]));
    const so = compr(ls[0]) < MARCA - 2 && !/^S |ÇÃO/.test(p.rotulo); // -ando, H, inicial: só marca
    return { i, rotulo: p.rotulo, ligada: p.pos === "liga" && i > 0, soMarca: so, linha: ls[0], alvo: so ? null : alvoDe(p.rotulo, ls[0]), giro: p.lado ?? 0,
      marcas: (so ? ls : ls.slice(1)).map(l => ({ tipo: tipoMarca(l), centro: meio(l), linha: l })) };
  });
  return { partes, L: partes.reduce((s, p) => s + (p.alvo?.L ?? 0), 0) };
}

// ---------- traço ----------
// separa os traços dos sinais das marcas. esc = px por unidade do modelo
function separar(tracos, esc, anel) {
  const linhas = [], marcas = [];
  tracos.forEach((t, k) => { if (!t.length) return; (compr(t) < MARCA * esc || (anel && k && compr(t) < 42 * esc && dist(t[0], t.at(-1)) < 9 * esc) ? marcas : linhas).push({ k, t }); });
  return { linhas, marcas };
}
// pontos a passo constante, em unidades do modelo, com as viradas acumuladas e onde a caneta levantou
function preparar(linhas, esc, passo) {
  const p = [], virada = [], quebra = [], dono = [];
  for (const { k, t } of linhas) {
    const l = t.map(([x, y]) => [x / esc, y / esc]), n = Math.max(3, Math.round(compr(l) / passo) + 1);
    // tremor do dedo: média móvel curta antes de medir direção
    const e = espacar(l, n), liso = e.map((q, i) => (i && i < n - 1 ? [(e[i - 1][0] + 2 * q[0] + e[i + 1][0]) / 4, (e[i - 1][1] + 2 * q[1] + e[i + 1][1]) / 4] : q));
    liso.forEach((q, i) => {
      let v = virada.at(-1) ?? 0;
      if (i > 1) { const a = liso[i - 2], b = liso[i - 1]; v += Math.atan2((b[0] - a[0]) * (q[1] - b[1]) - (b[1] - a[1]) * (q[0] - b[0]), (b[0] - a[0]) * (q[0] - b[0]) + (b[1] - a[1]) * (q[1] - b[1])); }
      p.push(q); virada.push(v); quebra.push(i === 0 && p.length > 1); dono.push([k, i / (n - 1)]);
    });
  }
  return { p, virada, quebra, dono, passo, pedacos: new Map() };
}
// pedaço [a, b] do traço, com NP pontos centrados, comprimento, raio e giro
function pedaco(D, a, b) {
  const chave = a * 4096 + b;
  let s = D.pedacos.get(chave);
  if (s) return s;
  const pts = [];
  for (let k = 0; k < NP; k++) { const x = a + (b - a) * k / (NP - 1), i = Math.min(b - 1, Math.floor(x)), t = x - i, u = D.p[i], v = D.p[i + 1]; pts.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); }
  const c = meio(pts);
  let raio = 0, cortes = 0, var2 = 0, longe = 0;
  for (const q of pts) { q[0] -= c[0]; q[1] -= c[1]; raio += Math.hypot(q[0], q[1]) / NP; }
  for (const q of pts) { const h = Math.hypot(q[0], q[1]); var2 += (h - raio) ** 2 / NP; longe = Math.max(longe, h); }
  for (let i = a + 1; i <= b; i++) if (D.quebra[i]) cortes++;
  s = { pts, L: (b - a) * D.passo, raio, torto: Math.sqrt(var2) / raio, cauda: longe / raio, giro: D.virada[b] - D.virada[Math.min(b, a + 1)], cortes };
  D.pedacos.set(chave, s);
  return s;
}
// acima do aceitável o erro cresce devagar: um sinal muito errado não deve empurrar o erro para os vizinhos
const suave = e => (e > 1 ? 2 * Math.sqrt(e) - 1 : e);
// erro médio (0 = igual; ~1 = no limite do aceitável) entre o pedaço e um sinal
function erro(s, alvo) {
  if (alvo.raio) { // círculo: o que vale é o tamanho e fechar a volta, não por onde começou
    const r = Math.log(s.raio / alvo.raio) / 0.28, falta = Math.max(0, 3.6 - Math.abs(s.giro)) / 1.1, sobra = Math.max(0, Math.abs(s.giro) - 11) / 2, torto = Math.max(0, s.torto - Math.max(0.24, alvo.torto + 0.08)) / 0.1, cauda = Math.max(0, s.cauda - Math.max(1.45, alvo.cauda + 0.12)) / 0.18; // cauda: reta presa ao círculo
    return suave(r * r + falta * falta + sobra * sobra + torto * torto + cauda * cauda);
  }
  let e = 0;
  for (let k = 0; k < NP; k++) { const dx = s.pts[k][0] - alvo.pts[k][0], dy = s.pts[k][1] - alvo.pts[k][1]; e += dx * dx + dy * dy; }
  e /= NP * alvo.sigma * alvo.sigma;
  // quanto a caneta virou: separa a reta curta de um pedaço de círculo do mesmo tamanho
  const volta = Math.max(0, Math.abs(s.giro - alvo.giro) - 0.7) / 0.9;
  return suave(e + volta * volta);
}
const peso = L => 1 + L / 30; // sinal comprido pesa mais que curto, sem dominar
const FALTA = 2.2, SOBRA = 2.6, CORTE = 1.2; // preço de sinal que falta, de traço a mais e de caneta levantada no meio de um sinal

// alinha o traço D com os sinais, na ordem (programação dinâmica). parcial: o traço pode parar no meio da palavra.
// Guarda os custos de ida (C) e de volta (V): com os dois, trocar um sinal por outro custa uma passada, não um alinhamento novo
const limites = (D, L) => [Math.max(2, Math.floor(L * 0.3 / D.passo)), Math.ceil(Math.max(L * 2.6, 40) / D.passo)];
const precoSobra = (D, n) => SOBRA * peso(n * D.passo) * (n > 2 ? 1 : 0.45);
const precoCorte = (D, s, a) => CORTE * (s.cortes - (D.quebra[a + 1] ? 1 : 0));
function alinhar(D, alvos, parcial) {
  const M = D.p.length - 1, N = alvos.length, nova = () => Array.from({ length: N + 1 }, () => new Float64Array(M + 1).fill(1e9));
  const C = nova(), V = nova(), de = Array.from({ length: N + 1 }, () => new Array(M + 1));
  // custo de cada pedaço para cada sinal, uma vez só
  const E = alvos.map(alvo => {
    const [min, max] = limites(D, alvo.L), t = new Float64Array((M + 1) * (M + 1)).fill(1e9);
    for (let a = 0; a <= M; a++) for (let b = a + min; b <= Math.min(M, a + max); b++) { const s = pedaco(D, a, b); t[a * (M + 1) + b] = erro(s, alvo) * peso(alvo.L) + precoCorte(D, s, a); }
    return { t, min, max };
  });
  C[0][0] = 0;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    if (i) {
      const { t, min, max } = E[i - 1], f = C[i - 1][j] + FALTA * peso(alvos[i - 1].L);
      if (f < C[i][j]) { C[i][j] = f; de[i][j] = ["falta", j]; }
      for (let a = Math.max(0, j - max); a <= j - min; a++) { const c = C[i - 1][a] + t[a * (M + 1) + j]; if (c < C[i][j]) { C[i][j] = c; de[i][j] = ["sinal", a]; } }
    }
    for (let a = 0; a < j; a++) { const c = C[i][a] + precoSobra(D, j - a); if (c < C[i][j]) { C[i][j] = c; de[i][j] = ["sobra", a]; } }
  }
  let fim = N;
  if (parcial) for (let i = 1; i <= N; i++) if (C[i][M] + 0.02 * (N - i) < C[fim][M]) fim = i;
  V[fim][M] = 0;
  for (let i = fim; i >= 0; i--) for (let j = M; j >= 0; j--) {
    if (i < fim) {
      const { t, min, max } = E[i], f = V[i + 1][j] + FALTA * peso(alvos[i].L);
      if (f < V[i][j]) V[i][j] = f;
      for (let b = j + min; b <= Math.min(M, j + max); b++) { const c = V[i + 1][b] + t[j * (M + 1) + b]; if (c < V[i][j]) V[i][j] = c; }
    }
    for (let b = j + 1; b <= M; b++) { const c = V[i][b] + precoSobra(D, b - j); if (c < V[i][j]) V[i][j] = c; }
  }
  const passos = [];
  for (let i = fim, j = M; i > 0 || j > 0;) {
    const [tipo, a] = de[i][j];
    passos.push({ tipo, i: tipo === "sobra" ? null : i - 1, a, b: j });
    j = a; if (tipo !== "sobra") i--;
  }
  // sobras vizinhas são um traço só
  const juntos = [];
  for (const p of passos.reverse()) p.tipo === "sobra" && juntos.at(-1)?.tipo === "sobra" ? (juntos.at(-1).b = p.b) : juntos.push(p);
  return { custo: C[fim][M], fim, passos: juntos, C, V };
}
// custo do melhor alinhamento em que o sinal i é, na verdade, `outro` (teto = nada abaixo dele)
function trocar(D, { C, V }, i, outro, teto) {
  const M = D.p.length - 1, [min, max] = limites(D, outro.L);
  let c = teto;
  for (let a = 0; a <= M; a++) if (C[i][a] < c) for (let b = a + min; b <= Math.min(M, a + max); b++) {
    const base = C[i][a] + V[i + 1][b];
    if (base >= c) continue;
    const s = pedaco(D, a, b), t = base + erro(s, outro) * peso(outro.L) + precoCorte(D, s, a);
    if (t < c) c = t;
  }
  return c;
}

// ---------- alfabeto para ler sem saber a palavra ----------
// a forma sem a marca: É e I são o círculo do Ê, RR é o R… a marca decide depois
export const BASE = { "É": "Ê", I: "Ê", EI: "Ê", IE: "Ê", IEI: "Ê", AI: "A", "AÍ": "A", "AÉ": "A", EA: "A", IA: "A", AIA: "A", RR: "R", LH: "L", NH: "N", "Ó": "O", "Ô": "O", "Ó (deitado)": "O (deitado)", "Ô (deitado)": "O (deitado)", "ÃO": "UM" };
export const base = r => BASE[r] ?? r;
const FORA = /^(U \(átono\)|R \(círculo\)|INICIAL|H \(ponto\)|-ANDO|EI \(oval\)|IA \(ângulo\)|AU \(gancho\)|HÍFEN|TRAVESSÃO|PONTO|VÍRGULA|INTERROGAÇÃO|PARÁGRAFO|.* PARÊNTESE|\d)$/;
export const ALFABETO = gregg.flatMap(g => g[2]).filter(([n]) => !BASE[n] && !FORA.test(n)).map(([n, , t]) => alvoDe(n, linhaDoPath(t[0])));

// ---------- marcas ----------
const PERTO = 26; // distância aceita entre a marca feita e a esperada
// marca -> sinal com marca, pela posição em relação ao sinal (acima, abaixo, dentro)
function comMarca(rotulo, seg, marcas) {
  if (!marcas.length) return rotulo;
  const ys = seg.map(p => p[1]), [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const lugar = m => (m.c[1] < y0 - 1 ? "cima" : m.c[1] > y1 + 1 ? "baixo" : "dentro");
  const tem = (tipo, onde) => marcas.some(m => m.tipo === tipo && lugar(m) === onde);
  if (rotulo === "Ê") return tem("ponto", "cima") ? (tem("risco", "cima") || tem("risco", "dentro") ? "IEI" : "EI") : tem("risco", "baixo") ? "I" : tem("ponto", "baixo") ? "É" : tem("risco", "cima") || tem("risco", "dentro") ? "IE" : rotulo;
  if (rotulo === "A") return tem("ponto", "dentro") ? "EA" : tem("risco", "dentro") ? "IA" : rotulo;
  if (/^O/.test(rotulo)) return (tem("ponto", "baixo") ? "Ó" : tem("risco", "baixo") ? "Ô" : "O") + rotulo.slice(1);
  return tem("ponto", "cima") ? { R: "RR", L: "LH", N: "NH" }[rotulo] ?? rotulo : rotulo;
}
const PASSO = 4;
const medir = tracos => tracos.reduce((s, t) => s + compr(t), 0);

// que sinais são estes? escala: px por unidade do modelo (1,07 no Quadro, cuja pauta tem 64 px para 60 unidades)
export function ler(tracos, { escalas = [0.8, 1.07, 1.4] } = {}) {
  let melhor = null;
  for (const esc of escalas) {
    const { linhas, marcas } = separar(tracos, esc);
    if (!linhas.length) continue;
    const D = preparar(linhas, esc, Math.max(PASSO, medir(linhas.map(l => l.t)) / esc / 170)), M = D.p.length - 1;
    const C = new Float64Array(M + 1).fill(1e9), de = [];
    C[0] = 0;
    for (let j = 2; j <= M; j++) for (let a = Math.max(0, j - Math.ceil(190 / D.passo)); a <= j - 2; a++) {
      if (C[a] >= C[j]) continue;
      const s = pedaco(D, a, j), cortes = s.cortes - (D.quebra[a + 1] ? 1 : 0);
      if (cortes) continue;
      for (const alvo of ALFABETO) {
        if (s.L < alvo.L * 0.45 || s.L > Math.max(alvo.L * 1.9, 30)) continue;
        const c = C[a] + (RAROS.has(alvo.rotulo) ? 1.5 : 1) + erro(s, alvo) * peso(Math.max(alvo.L, s.L));
        if (c < C[j]) { C[j] = c; de[j] = [a, alvo.rotulo, erro(s, alvo)]; }
      }
    }
    if (C[M] >= 1e9) continue;
    const nota = C[M] / peso(M * D.passo) + (Math.log(esc / 1.07) / 0.8) ** 2;
    if (melhor && nota >= melhor.nota) continue;
    const sinais = [];
    for (let j = M; j > 0; j = de[j][0]) sinais.push({ rotulo: de[j][1], a: de[j][0], b: j, erro: de[j][2] });
    melhor = { nota, custo: C[M], esc, D, marcas, sinais: sinais.reverse() };
  }
  if (!melhor) return { sinais: [], nota: Infinity, custo: Infinity };
  const { D, esc, sinais } = melhor;
  // cada marca vai para o sinal mais próximo
  const ms = melhor.marcas.map(m => ({ c: meio(m.t).map(v => v / esc), tipo: tipoMarca(m.t.map(([x, y]) => [x / esc, y / esc])) }));
  const pontosDe = s => D.p.slice(s.a, s.b + 1);
  const dono = ms.map(m => sinais.map((s, i) => [Math.min(...pontosDe(s).map(p => dist(p, m.c))) + dist(meio(pontosDe(s)), m.c) / 4, i]).sort((x, y) => x[0] - y[0])[0][1]);
  return { nota: melhor.nota, custo: melhor.custo, escala: esc, sinais: sinais.map((s, i) => ({ rotulo: comMarca(s.rotulo, pontosDe(s), ms.filter((_, k) => dono[k] === i)), erro: s.erro })) };
}

// ---------- diagnóstico de uma palavra conhecida ----------
const nome = r => r.replace(" (som de ch)", "").replace(/ \((átono|sub|ser)\)/, "");
const CURTO_LONGO = "K G,R L,N M,M MEN,T D,D TED,P B,F V,X (som de ch)|J,NG NK,TEN TEM,S (esquerdo)|P,S (vírgula)|F,Ê A".split(",").map(p => (p.includes("|") ? p.split("|") : p.split(" ")));
function motivo(parte, s, own, outro) {
  const { alvo, rotulo } = parte, b = base(rotulo), r = s.L / alvo.L;
  const contrario = !alvo.raio && erro({ ...s, pts: [...s.pts].reverse() }, alvo) < Math.min(1.5, own * 0.6);
  if (contrario) return { tipo: "sentido", texto: "traçado no sentido contrário" };
  // qual sinal este pedaço parece?
  const [e1, melhor] = ALFABETO.map(a => [erro(s, a), a.rotulo]).sort((x, y) => x[0] - y[0])[0];
  const parece = outro ?? (e1 < Math.min(1.2, own * 0.7) && letra(melhor) !== letra(rotulo) ? melhor : null);
  if (parece) {
    const par = CURTO_LONGO.find(p => p.includes(b) && p.includes(parece));
    if (par) return { tipo: "tamanho", parece, texto: par[0] === b ? `longo demais, ficou ${nome(parece)}` : `curto demais, ficou ${nome(parece)}` };
    return { tipo: "forma", parece, texto: `parece ${nome(parece)}` };
  }
  if (alvo.raio) return Math.abs(s.giro) < 3.4 ? { tipo: "forma", texto: "o círculo não fechou" } : s.raio > alvo.raio ? { tipo: "tamanho", texto: "círculo grande demais" } : { tipo: "tamanho", texto: "círculo pequeno demais" };
  if (r > 1.45) return { tipo: "tamanho", texto: "longo demais" };
  if (r < 0.65) return { tipo: "tamanho", texto: "curto demais" };
  return { tipo: "forma", texto: "a forma saiu diferente" };
}
const TEXTO_MARCA = { ponto: "faltou o ponto", risco: "faltou o risquinho" };
const MARGEM = 1.1; // quanto outro sinal tem de explicar melhor o traço para o sinal pedido ser dado como trocado
const RAROS = new Set(["TED", "DEF", "JENT", "SES", "US", "UM", "ÃO (esquerda)", "LD", "NG", "NK", "ÇÃO", "ENT", "TEN", "TEM", "MEN"]);
const letra = r => (/^S /.test(r) ? r : base(r).replace(/ \(.*/, "")); // O e O (deitado) contam como o mesmo sinal: muda só o giro
export const ACEITA = 1.25; // erro máximo de um sinal certo (calibrado em test/leitura.test.js: tremor, escala e troca de um sinal)

// partes: uma por sinal da palavra { rotulo, ok, texto, tipo, trecho: [linhas em px do quadro] | null }
export function diagnosticar(tracos, montado, { parcial = false, trocas = true, escala = 1.07, modelo = modeloDe(montado) } = {}) {
  const uteis = tracos.filter(t => t.length), alvos = modelo.partes.filter(p => p.alvo), anel = modelo.partes.some(p => p.rotulo === "AIA"); // o círculo de dentro do AIA é marca
  const vazio = { certo: false, custo: Infinity, partes: modelo.partes.map(p => ({ rotulo: p.rotulo, ok: false, tipo: "falta", texto: "não escrito", trecho: null })), sobras: [], avisos: [] };
  if (!uteis.length) return vazio;
  let melhor = null;
  const total = medir(uteis), feito = alvos.map(p => p.alvo), trocado = new Map(); // índice em alvos -> sinal que a pessoa fez
  if (alvos.length) {
    // escala: pelo comprimento total e, se faltou ou sobrou sinal, um pouco para os lados
    const s0 = parcial ? escala : total / modelo.L, telas = [];
    for (const f of parcial ? [0.7, 0.85, 1, 1.2, 1.45] : trocas ? [0.62, 0.75, 0.87, 1, 1.15, 1.35, 1.6] : [0.85, 1, 1.2]) {
      const esc = s0 * f, { linhas, marcas } = separar(uteis, esc, anel);
      if (linhas.length) telas.push({ esc, marcas, D: preparar(linhas, esc, Math.max(PASSO, total / esc / 110)), extra: (parcial ? 1.5 : 4) * Math.log(f) ** 2 + 0.4 * Math.log(esc / escala) ** 2 });
    }
    const medirTelas = () => telas.map(t => { const a = alinhar(t.D, feito, parcial); return { ...t, ...a, custo: a.custo + t.extra }; }).sort((x, y) => x.custo - y.custo);
    // hipóteses: enquanto trocar um sinal pedido por outro explicar bem melhor o traço, troca (é o que a pessoa escreveu)
    for (let volta = 0; volta <= alvos.length; volta++) {
      const rs = medirTelas();
      melhor = rs[0];
      if (!melhor || melhor.custo < MARGEM || volta === alvos.length || !trocas) break;
      let achado = null, teto = melhor.custo - MARGEM;
      for (const t of rs.slice(0, 3)) for (let i = 0; i < t.fim; i++) {
        if (trocado.has(i)) continue;
        for (const outro of ALFABETO) {
          if (letra(outro.rotulo) === letra(alvos[i].rotulo)) continue;
          const mais = t.extra + (RAROS.has(outro.rotulo) ? 0.8 : 0), c = trocar(t.D, t, i, outro, teto - mais) + mais;
          if (c < teto) { teto = c; achado = [i, outro]; }
        }
      }
      if (!achado) break;
      trocado.set(...achado); feito[achado[0]] = achado[1];
    }
    if (!melhor) return vazio;
  } else melhor = { custo: 0, esc: escala, passos: [], marcas: uteis.map((t, k) => ({ k, t })), fim: 0, D: null }; // só marcas (pontuação, H)
  const { D, esc, passos } = melhor, avisos = [];
  // pedaço do traço em px, por traço original (para pintar por cima do desenho)
  const trecho = (a, b) => {
    const out = [];
    for (let i = a; i <= b; i++) { const p = D.p[i].map(v => +(v * esc).toFixed(1)); if (i === a || D.quebra[i]) out.push([]); out.at(-1).push(p); }
    return out.filter(l => l.length > 1);
  };
  const partes = modelo.partes.map(p => ({ rotulo: p.rotulo, ok: false, tipo: "falta", texto: "faltou este sinal", trecho: null }));
  const deslocs = []; // onde cada sinal ficou, para saber onde esperar as marcas
  for (const { tipo, i, a, b } of passos) {
    if (tipo !== "sinal") continue;
    const parte = alvos[i], s = pedaco(D, a, b), out = partes[parte.i], e = erro(s, parte.alvo), outro = trocado.get(i)?.rotulo;
    // círculo ao contrário = vogal + R: só aí o lado do giro muda a leitura
    const inverso = parte.alvo.raio && parte.giro && Math.sign(s.giro) !== Math.sign(parte.giro);
    out.trecho = trecho(a, b);
    out.erro = +e.toFixed(2);
    Object.assign(out, !outro && e <= ACEITA ? { ok: true, tipo: null, texto: "" } : motivo(parte, s, e, outro));
    if (inverso && out.ok) { out.lado = true; }
    const cs = meio(D.p.slice(a, b + 1)), cm = meio(espacar(parte.linha, 12));
    deslocs[parte.i] = [cs[0] - cm[0], cs[1] - cm[1]];
    if (parte.ligada && D.quebra[a] && a > 0) avisos.push(`A caneta levantou antes do ${nome(parte.rotulo)}: estes sinais vão ligados.`);
  }
  if (parcial) for (let k = melhor.fim; k < alvos.length; k++) Object.assign(partes[alvos[k].i], { tipo: "espera", texto: "" });
  // marcas: cada esperada procura a feita mais próxima do lugar dela, do mesmo tipo
  const feitas = melhor.marcas.map(m => ({ k: m.k, c: meio(m.t).map(v => v / esc), tipo: tipoMarca(m.t.map(([x, y]) => [x / esc, y / esc])), t: m.t, usada: false }));
  modelo.partes.forEach((p, i) => {
    if (!p.marcas.length) return;
    let j = i; while (j > 0 && !deslocs[j]) j--;
    const d = deslocs[i] ?? deslocs[j] ?? deslocs.find(Boolean) ?? [0, 0], solta = p.soMarca && !p.ligada;
    for (const m of p.marcas) {
      const lugar = [m.centro[0] + d[0], m.centro[1] + d[1]];
      const [achada] = feitas.filter(f => !f.usada).map(f => [dist(f.c, lugar), f]).filter(([x]) => !alvos.length || x < (solta ? 60 : PERTO)).sort((x, y) => x[0] - y[0]);
      if (achada) {
        achada[1].usada = true;
        if (p.soMarca) Object.assign(partes[i], { ok: true, tipo: null, texto: "", trecho: [achada[1].t] });
        else if (achada[1].tipo !== m.tipo && partes[i].ok) Object.assign(partes[i], { ok: false, tipo: "marca", texto: m.tipo === "ponto" ? "a marca é um ponto, não um risquinho" : "a marca é um risquinho, não um ponto" });
      } else if (p.soMarca || partes[i].ok) {
        if (parcial) partes[i].marcaPendente = true;
        else Object.assign(partes[i], { ok: false, tipo: "marca", texto: TEXTO_MARCA[m.tipo] });
      }
    }
  });
  if (parcial) partes.forEach((p, i) => { if (modelo.partes[i].soMarca && !p.ok) Object.assign(p, { tipo: "espera", texto: "" }); });
  const sobras = passos.filter(p => p.tipo === "sobra" && (p.b - p.a) * D.passo > 14).map(p => trecho(p.a, p.b));
  // sinal sozinho: só o tamanho na pauta separa T de D, K de G…
  if (alvos.length === 1 && !parcial && partes[alvos[0].i].ok) {
    const b = base(alvos[0].rotulo), par = CURTO_LONGO.find(p => p.includes(b)), x = esc / escala;
    if (par && (par[0] === b ? x > 1.6 : x < 0.62)) { const o = par[0] === b ? par[1] : par[0]; Object.assign(partes[alvos[0].i], { ok: false, tipo: "tamanho", parece: o, texto: `${par[0] === b ? "longo" : "curto"} demais para a pauta, ficou ${nome(o)}` }); }
  }
  if (sobras.length) avisos.push("Há um traço a mais.");
  const certas = partes.filter(p => p.ok).length;
  return { certo: certas === partes.length && !sobras.length, custo: melhor.custo / Math.max(1, alvos.length), partes, sobras, avisos: [...new Set(avisos)], certas, escala: esc };
}

// ---------- tradução: que palavra (ou sinal) é esta? ----------
// distância entre a sequência lida e a de uma palavra; trocar curto por longo (K por G) custa metade
function distSinais(a, b) {
  let ant = b.map((_, j) => j + 1); ant.unshift(0);
  for (let i = 1; i <= a.length; i++) {
    const l = [i];
    for (let j = 1; j <= b.length; j++) {
      const x = a[i - 1], y = b[j - 1], t = x === y ? 0 : letra(x) === letra(y) ? 0.2 : CURTO_LONGO.some(p => p.includes(x) && p.includes(y)) ? 0.5 : 1;
      l.push(Math.min(ant[j] + 1, l[j - 1] + 1, ant[j - 1] + t));
    }
    ant = l;
  }
  return ant[b.length];
}
// vocab: [{ palavra, ids, montado() }]. Lê os sinais, escolhe as palavras de sequência mais próxima e confere cada uma
// traço a traço. Devolve { sinais, palavras: [{ palavra, custo, item }] } da mais provável para a menos
export function traduzir(tracos, vocab, { max = 4, conferir = 7 } = {}) {
  const lido = ler(tracos), a = lido.sinais.map(s => base(s.rotulo));
  if (!a.length) return { sinais: [], palavras: [] };
  const perto = vocab.map(v => [distSinais(a, v.ids.map(base)) / Math.max(a.length, v.ids.length), v]).filter(([d]) => d < 0.75).sort((x, y) => x[0] - y[0]).slice(0, conferir);
  const palavras = perto.map(([d, v]) => { const m = v.montado(); return m && { palavra: v.palavra, item: v.item, custo: diagnosticar(tracos, m, { trocas: false }).custo + d * 0.6 }; })
    .filter(p => p && p.custo < 2.6).sort((x, y) => x.custo - y.custo).slice(0, max);
  return { sinais: lido.sinais, palavras };
}

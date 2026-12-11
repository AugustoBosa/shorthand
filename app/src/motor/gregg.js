import { escrita } from "./escrita.js";
import { gregg } from "./sinais.js";
import { pontos } from "./montar.js";
import { fonemas } from "./fala.js";

const SINAL = Object.fromEntries(gregg.flatMap(g => g[2]).map(s => [s[0], s[2]]));
// semi-eixos [a, b] das ovais. Harter (§7–9, exercício geral): o A tem o comprimento do K (~0,4 do L)
// e largura de 2/3; o pequeno tem menos da metade do A
const OVAL = { A: [24, 16], "Ê": [11, 8], "É": [11, 8], I: [11, 8] };
const RAIO = Object.fromEntries(Object.entries(OVAL).map(([k, [a, b]]) => [k, (a + b) / 2])); // raio médio, para colisões
const ehCurva = t => /C/.test(t[0]);

// direção do traço no começo (fim = false) ou no fim (fim = true)
function tangente(d, fim) {
  const p = pontos(d);
  if (p.length < 2) return [1, 0];
  const [a, b] = fim ? [p.at(-2), p.at(-1)] : [p[0], p[1]];
  return [b[0] - a[0], b[1] - a[1]];
}
// 1 = a curva vira para a direita (horário na tela); -1 = para a esquerda
// soma das viradas ao longo do polígono de controle: estável mesmo em ganchos (começo e fim quase opostos)
function giro(t) {
  const p = pontos(t[0]);
  let s = 0;
  for (let i = 2; i < p.length; i++) {
    const a = [p[i - 1][0] - p[i - 2][0], p[i - 1][1] - p[i - 2][1]], b = [p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]];
    s += a[0] * b[1] - a[1] * b[0];
  }
  return Math.sign(s) || 1;
}

// Harter: as ovais têm a inclinação da escrita (eixo maior subindo ~30° para a direita), seja qual for o traço vizinho
export const INCLINACAO = -30;
const VOLTA_MIN = 200 * Math.PI / 180; // menos que isso a saída não fecha a oval: dá mais uma volta (laço)
// a vogal como a mão faz: um laço pela borda da oval inclinada. Entra no ponto de junção (100, 70) onde a borda
// já segue o traço que chega, dá a volta e sai onde a borda segue o traço seguinte (sem quina nas duas pontas).
// Sem traço seguinte, fecha na junção. lado 1 = sentido horário na tela, -1 = anti-horário
export function ovalLigado(a, b, entrada, saida, lado) {
  const th = INCLINACAO * Math.PI / 180, cos = Math.cos(th), sin = Math.sin(th), s = lado > 0 ? 1 : -1;
  // parâmetro t do ponto (a cos t, b sin t) cuja tangente (-a sin t, b cos t), no sentido do giro, aponta para u
  const tDe = ([ux, uy]) => {
    const lx = ux * cos + uy * sin, ly = -ux * sin + uy * cos;
    return s > 0 ? Math.atan2(-lx / a, ly / b) : Math.atan2(lx / a, -ly / b);
  };
  const t0 = tDe(entrada);
  let volta = 2 * Math.PI;
  if (saida) {
    const dt = (((s * (tDe(saida) - t0)) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    volta = dt < VOLTA_MIN ? dt + 2 * Math.PI : dt;
  }
  const local = (x, y) => [x * a * cos - y * b * sin, x * a * sin + y * b * cos]; // círculo unitário -> oval
  const j = local(Math.cos(t0), Math.sin(t0)), centro = [100 - j[0], 70 - j[1]];
  const P = (x, y) => { const [gx, gy] = local(x, y); return `${+(centro[0] + gx).toFixed(2)} ${+(centro[1] + gy).toFixed(2)}`; };
  // arcos de até 90° viram Béziers cúbicas (k = 4/3·tan(φ/4)); a transformação afim mantém a forma exata
  const n = Math.ceil(volta / (Math.PI / 2) - 1e-9), phi = (s * volta) / n, k = (4 / 3) * Math.tan(phi / 4);
  let d = "M100 70", t = t0;
  for (let i = 0; i < n; i++) {
    const t1 = t + phi, [c0, s0, c1, s1] = [Math.cos(t), Math.sin(t), Math.cos(t1), Math.sin(t1)];
    d += ` C${P(c0 - k * s0, s0 + k * c0)} ${P(c1 + k * s1, s1 - k * c1)} ${P(c1, s1)}`;
    t = t1;
  }
  const fim = local(Math.cos(t), Math.sin(t)).map((v, i) => centro[i] + v);
  return { d, centro, fim, volta: +(volta * 180 / Math.PI).toFixed(1) };
}

// quantos pontos do traço seguinte (começando em inicio, o fim do laço) atravessam o miolo da oval;
// roçar a borda não conta: é o que "dentro da curva" pede
function invade(prox, [cx, cy], [ix, iy], r) {
  if (!prox) return 0;
  const [x0, y0] = amostrar(prox[0])[0];
  return prox.flatMap(amostrar).filter(([x, y]) => Math.hypot(x - x0 + ix - cx, y - y0 + iy - cy) < r * 0.6).length;
}
// pontos ao longo de M, L e C (curvas de Bézier amostradas); outros comandos usam os pontos de pontos()
function amostrar(d) {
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

function marca(id, [cx, cy], r) {
  if (id === "É") return [`M${cx.toFixed(1)} ${(cy + r + 12).toFixed(1)}h0.1`];
  if (id === "I") return [`M${(cx - 5).toFixed(1)} ${(cy + r + 14).toFixed(1)} L${(cx + 2).toFixed(1)} ${(cy + r + 3).toFixed(1)}`];
  return [];
}

// ---------- palavra -> sinais (Harter, cap. I–IV) ----------
// ponytail: sem dicionário; e/o sem acento saem neutros (Ê e O), o -o final cai sempre, ão é aproximado
const CONS = { k: "K", g: "G", r: "R", rr: "RR", l: "L", lh: "LH", n: "N", nh: "NH", m: "M", t: "T", d: "D",
  p: "P", b: "B", f: "F", v: "V", x: "X (som de ch)", j: "J", s: "S", z: "S" };
const ACENTO = { "é": "É", "ê": "Ê", "ó": "Ó", "ô": "Ô" };
const VOGAIS = new Set(["A", "Ê", "É", "I", "O", "Ó", "Ô", "U"]);
const ehVogal = f => /^[aeiouãõIU]$/.test(f);

// qualidade de cada vogal escrita, na ordem em que fonemas() as devolve
function qualidades(palavra) {
  const w = palavra.toLowerCase().normalize("NFC").replace(/[^a-záàâãéêíóôõúüç]/g, "");
  const q = [];
  for (let i = 0; i < w.length; i++) {
    if (!/[aáàâãeéêiíoóôõuúüy]/.test(w[i])) continue;
    if (/[uü]/.test(w[i]) && /[qg]/.test(w[i - 1] ?? "") && /[eéêií]/.test(w[i + 1] ?? "")) continue;
    q.push(ACENTO[w[i]] ?? null);
  }
  return q;
}

export function sinaisGregg(palavra) {
  const q = qualidades(palavra), avisos = [];
  let f = fonemas(palavra);
  // §45: -ção, -são, -sião finais viram a reta pequena
  let k = f.length - 3;
  if (/^[iI]$/.test(f[k])) k--;
  const cao = f.at(-1) === "o" && f.at(-2) === "ã" && "sz".includes(f[k] ?? "-") && k >= 0;
  if (cao) f = f.slice(0, k);
  const out = [];
  let v = 0;
  f.forEach((c, i) => {
    if (ehVogal(c)) {
      const acento = q[v++], fim = i === f.length - 1 && !cao, base = c.toLowerCase();
      if (fim && !acento && base === "o" && f[i - 1] && !ehVogal(f[i - 1])) return; // §30: -o final cai
      if (base === "a" || base === "ã") out.push("A");
      else if (base === "e") out.push(acento ?? (fim ? "I" : "Ê"));
      else if (base === "o" || base === "õ") out.push(acento ?? "O");
      else out.push(base.toUpperCase());
      if ("ãõ".includes(base)) { out.push("N"); if (f[i + 1] && ehVogal(f[i + 1])) avisos.push(`${palavra}: ditongo nasal aproximado.`); }
      return;
    }
    const nasal = "mn".includes(c) && i > 0 && ehVogal(f[i - 1]) && !(f[i + 1] && ehVogal(f[i + 1]));
    if (nasal) return out.push("pb".includes(f[i + 1] ?? "") ? "M" : "N");
    out.push(CONS[c] ?? (avisos.push(`Sem sinal para ${c}.`), null));
  });
  if (cao) out.push("ÇÃO");
  // escolha do S: §42 (começa com so), §41 (só S e vogais), §40 (junto de X ou J) e §38 (gira com a curva vizinha)
  // ponytail: §39 (ângulo agudo com T, D, N, M) não entra; precisa medir o ângulo
  const ids = out.filter(Boolean).map((id, k, l) => {
    if (id !== "S") return id;
    const perto = passo => { let j = k + passo; while (VOGAIS.has(l[j])) j += passo; return l[j]; }; // pula círculos e ganchos
    const viz = [perto(-1), perto(1)];
    if (k === 0 && /^[OÓÔ]$/.test(l[1] ?? "")) return "S (vírgula)";
    if (l.every(x => x === "S" || VOGAIS.has(x))) return "S (vírgula)";
    if (viz.some(x => x === "X (som de ch)" || x === "J")) return "S (vírgula)";
    const curva = viz.map(x => SINAL[x]).find(t => t && ehCurva(t));
    return curva && giro(curva) < 0 ? "S (esquerdo)" : "S (vírgula)";
  });
  return { ids, avisos };
}

export function motorGregg(palavra) {
  const { ids, avisos } = sinaisGregg(palavra);
  const e = escreverGregg(ids);
  avisos.forEach(a => e.avisos.add(a));
  return e;
}

// ponytail: só as vogais-círculo seguem as regras de ligação de Harter; ganchos O/U e RR/LH/NH com ponto ligam direto
export function escreverGregg(ids) {
  const e = escrita(gregg);
  // a pena anda como em montar(): cada sinal começa onde o anterior terminou; guarda onde ficaram os círculos
  let pena = [0, 0];
  const circulos = [];
  const andar = () => {
    const it = e.itens.at(-1), ini = pontos(it.t[0])[0], fim = pontos(it.t[it.fimNo ?? it.t.length - 1]).at(-1);
    pena = [pena[0] + fim[0] - ini[0], pena[1] + fim[1] - ini[1]];
  };
  const noPapel = c => [pena[0] + c[0] - 100, pena[1] + c[1] - 70];
  const colide = (c, r) => circulos.some(o => Math.hypot(o.c[0] - noPapel(c)[0], o.c[1] - noPapel(c)[1]) < o.r + r + 2);
  ids.forEach((id, i) => {
    const r = RAIO[id];
    if (!r) { const n = e.itens.length; e.por(id, `sinal ${id}`); if (e.itens.length > n) andar(); return; }
    const ant = !RAIO[ids[i - 1]] && SINAL[ids[i - 1]], prox = !RAIO[ids[i + 1]] && SINAL[ids[i + 1]];
    const a = ant && tangente(ant[0], true), b = prox && tangente(prox[0], false);
    const ca = ant && ehCurva(ant), cp = prox && ehCurva(prox);
    const vira = a && b ? (a[0] * b[1] - a[1] * b[0]) / (Math.hypot(...a) * Math.hypot(...b)) : 0; // seno do ângulo na junção
    let lado, regra;
    if (ca && cp) [lado, regra] = [giro(prox), giro(ant) === giro(prox) ? "círculo dentro das curvas (§7)" : "círculo fora da primeira curva (§9)"];
    else if ((ca || cp) && Math.abs(vira) > 0.05) [lado, regra] = [-Math.sign(vira), "círculo fora do ângulo entre curva e reta (§7, §18)"];
    else if (ca) [lado, regra] = [giro(ant), "círculo dentro da curva anterior (§7)"];
    else if (cp) [lado, regra] = [giro(prox), "círculo dentro da curva seguinte (§7)"];
    else [lado, regra] = [1, "círculo em sentido horário (retas, §8)"];
    const entrada = a || b || [2, -1], saida = b || null; // sozinha: inclinada como a letra cursiva
    const [ea, eb] = OVAL[id];
    let o = ovalLigado(ea, eb, entrada, saida, lado);
    // se o traço seguinte atravessa a oval, ou ela cai em cima de outra, vai para o outro lado
    const custo = v => invade(prox, v.centro, v.fim, r) + (colide(v.centro, r) ? 10 : 0);
    const outro = ovalLigado(ea, eb, entrada, saida, -lado);
    if (custo(outro) < custo(o)) {
      [o, lado] = [outro, -lado];
      regra += "; trocado de lado para não se sobrepor ao traço vizinho";
    }
    circulos.push({ c: noPapel(o.centro), r });
    e.por([id, [o.d, ...marca(id, o.centro, ea)]], regra, { fimNo: 0, centro: o.centro, oval: [ea, eb], lado });
    andar(); // a pena segue do fim do laço
  });
  return e;
}

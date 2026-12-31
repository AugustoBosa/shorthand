import { escrita } from "./escrita.js";
import { gregg } from "./sinais.js";
import { pontos, caixa, amostrar } from "./montar.js";
export { amostrar };
import { fonemas, semAcento, U_SOA } from "./fala.js";
import { timbre } from "./timbre.js";

const SINAL = Object.fromEntries(gregg.flatMap(g => g[2]).map(s => [s[0], s[2]]));
// semi-eixos [a, b] das ovais. o A tem ~1/3 do L e ~2/3 do K ("placa", "cave")
// e largura de 2/3; o pequeno tem menos da metade do A
// AI, EA, IA e AIA são o círculo grande com uma marca dentro
const OVAL = { A: [20, 13], AI: [20, 13], "AÍ": [20, 13], "AÉ": [20, 13], EA: [20, 13], IA: [20, 13], AIA: [20, 13], "Ê": [11, 8], "É": [11, 8], I: [11, 8], EI: [11, 8], IE: [11, 8], IEI: [11, 8] };
const RAIO = Object.fromEntries(Object.entries(OVAL).map(([k, [a, b]]) => [k, (a + b) / 2])); // raio médio, para colisões
const ehCurva = t => /C/.test(t[0]);
const GANCHO_CURTO = "M100 70 C105 79 112 80 118 66";
// ponto e risco ficam logo embaixo do sinal, mas fora da tinta vizinha (em "lôba" o risco fica à esquerda do B)
const deslocar = (d, dx, dy) => d.replace(/([ML])\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/g, (_, c, x, y) => `${c}${+(+x + dx).toFixed(2)} ${+(+y + dy).toFixed(2)}`);
const AFASTAR = [[0, 0], [-6, 2], [6, 2], [-12, 2], [12, 2], [-18, 4], [18, 4], [0, 8], [-10, 8], [10, 8]];
function afastar(marcas, tinta, folga = 7, cands = AFASTAR) {
  const pts = marcas.flatMap(amostrar);
  const dist = (dx, dy) => Math.min(...pts.map(([x, y]) => Math.min(...tinta.map(([a, b]) => Math.hypot(x + dx - a, y + dy - b)))));
  let melhor = cands[0], md = -1;
  for (const c of cands) {
    const d = dist(...c);
    if (d >= folga) { melhor = c; break; }
    if (d > md) [melhor, md] = [c, d];
  }
  return marcas.map(m => deslocar(m, ...melhor));
}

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

// As ovais têm a inclinação da escrita (eixo maior subindo ~30° para a direita), seja qual for o traço vizinho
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

// distância normalizada de p à oval inclinada (1 = na borda, < 1 = dentro)
function norma([x, y], [cx, cy], a, b) {
  const th = INCLINACAO * Math.PI / 180, dx = x - cx, dy = y - cy;
  const lx = dx * Math.cos(th) + dy * Math.sin(th), ly = -dx * Math.sin(th) + dy * Math.cos(th);
  return (lx / a) ** 2 + (ly / b) ** 2;
}
const girar = ([x, y], g) => { const r = g * Math.PI / 180; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]; };
const QUINAS = [0, 30, -30, 60, -60]; // graus: a mão faz quina na junção quando a oval tangente cobriria o traço
// amostrar() com 4 vezes mais pontos: para medir o que fica escondido
const fino = d => amostrar(d).flatMap((p, i, l) => i ? [1, 2, 3, 4].map(s => [l[i - 1][0] + (p[0] - l[i - 1][0]) * s / 4, l[i - 1][1] + (p[1] - l[i - 1][1]) * s / 4]) : [p]);

function marca(id, [cx, cy], r) {
  const f = n => n.toFixed(1);
  if (id === "AÍ" || id === "AÉ") return [...marca("AI", [cx, cy], r), ...marca(id === "AÍ" ? "I" : "É", [cx, cy], 13)];
  if (id === "AI") return [`M${f(100 + (cx - 100) * 0.15)} ${f(70 + (cy - 70) * 0.15)} L${f(100 + (cx - 100) * 0.75)} ${f(70 + (cy - 70) * 0.75)}`]; // o traço entra no círculo
  // o texto diz risco para E e ponto para I, mas as figuras (Dea, Maria, Tiago) mostram o contrário,
  // como no É (ponto) e no I (risco); seguimos as figuras
  if (id === "EA") return [`M${f(cx)} ${f(cy)}h0.1`]; // ponto dentro
  if (id === "IA") return [`M${f(cx - 4)} ${f(cy + 2)} L${f(cx + 3)} ${f(cy - 2)}`]; // risco dentro
  if (id === "AIA") return [`M${f(cx - 1.8)} ${f(cy - 3.6)} a6 4 -26.6 0 1 3.6 7.2 a6 4 -26.6 0 1 -3.6 -7.2`]; // círculo pequeno dentro
  // o E antes do círculo vira ponto, o I vira risco
  const pto = `M${f(cx + 1)} ${f(cy - 14)}h0.1`, risco = `M${f(cx - 12)} ${f(cy - 8)} L${f(cx - 7)} ${f(cy - 17)}`;
  if (id === "EI") return [pto];
  if (id === "IE") return [risco];
  if (id === "IEI") return [risco, `M${f(cx + 4)} ${f(cy - 14)}h0.1`];
  if (id === "É") return [`M${cx.toFixed(1)} ${(cy + r + 12).toFixed(1)}h0.1`];
  if (id === "I") return [`M${(cx - 5).toFixed(1)} ${(cy + r + 14).toFixed(1)} L${(cx + 2).toFixed(1)} ${(cy + r + 3).toFixed(1)}`];
  return [];
}

// ---------- palavra -> sinais ----------
// ponytail: sem dicionário; timbre e -o final por regras e listas curtas, hiato sem acento ("sair") vira ditongo
const CONS = { k: "K", g: "G", r: "R", rr: "RR", l: "L", lh: "LH", n: "N", nh: "NH", m: "M", t: "T", d: "D",
  p: "P", b: "B", f: "F", v: "V", x: "X (som de ch)", j: "J", s: "S", z: "S" };
const ACENTO = { "é": "É", "ê": "Ê", "ó": "Ó", "ô": "Ô" };
const VOGAIS = new Set(["U (átono)", "R (círculo)", "SEPARA", "DESUNE", "SOBE", "ALINHA", "A", "AI", "AÍ", "AÉ", "EA", "IA", "AIA", "EI", "IE", "IEI", "O (deitado)", "Ó (deitado)", "Ô (deitado)", "U (deitado)", "Ê", "É", "I", "O", "Ó", "Ô", "U"]);
const ehVogal = f => /^[aeiouãõIU]$/.test(f);
// o -o final fica depois de N, R, L ou S quando sem ele a palavra igualaria outra (rol, rolo).
// ponytail: lista curta de palavras comuns, sem dicionário; aumentar quando aparecer outro par
const SEM_O = new Set(["rol", "sol", "cal", "mal", "gel", "mel", "fel", "gol", "mil", "til", "cor", "for", "por", "mor",
  "par", "mar", "lar", "bar", "ser", "ver", "dar", "ler", "tour", "cais", "gas", "mes", "pus", "nos", "vos", "atlas"]);

// palavras que começam como um prefixo desunido sem ser composta ("antigo" não é ant- + igo). Lista curta, sem dicionário
const SEM_PREFIXO = /^(antig[oa]s?|anten[as]?|antílopes?|antologias?|antártida|antônio|antonieta|paraíso|paraguai|parabéns|paradas?|parados?|para(?:r|ram|ria|riam|rão|rei|rá|mos|ndo|va|vam|vas|sse|ssem)|post[aeo]s?)$/; // parar, posto: não são para-, pos-

// substantivos e adjetivos em -ar (não verbos): o A final fica (a queda do A vale só para verbo). Lista curta, sem dicionário
const NAO_VERBO = /^(lugar|altar|azar|açúcar|avatar|popular|particular|singular|vulgar|polar|lunar|exemplar|familiar|similar|peculiar|escolar|muscular|pilar|molar|colar)(es)?$/;

// qualidade de cada vogal escrita, na ordem em que fonemas() as devolve
export function qualidades(palavra) {
  const w = palavra.toLowerCase().normalize("NFC").replace(/[^a-záàâãéêíóôõúüç]/g, "");
  const q = [], pos = [], uSoa = U_SOA.test(semAcento(w));
  for (let i = 0; i < w.length; i++) {
    if (!/[aáàâãeéêiíoóôõuúüy]/.test(w[i])) continue;
    if (!uSoa && /[uü]/.test(w[i]) && /[qg]/.test(w[i - 1] ?? "") && /[eéêií]/.test(w[i + 1] ?? "")) continue;
    q.push(ACENTO[w[i]] ?? null);
    pos.push(i);
  }
  q.letras = pos.map(p => w[p]);
  q.pos = pos; // onde cada vogal está na palavra
  // q.tonica: índice da vogal tônica (o risco só vale para U átono)
  const acentuada = [/[áâéêíóôú]/, /[ãõ]/].map(r => pos.findIndex(p => r.test(w[p]))).find(k => k >= 0);
  if (acentuada !== undefined) return Object.assign(q, { tonica: acentuada }); // o acento já diz a tônica e a qualidade
  // sem acento: acha a tônica (oxítona se termina em r, l, z, x, i, u, im, um; senão paroxítona)
  // e dá o timbre: primeiro a lista conferida (timbre.js); fora dela, só as regras que quase não têm exceção. O resto fica neutro.
  const nucleos = []; // índices em q; ai, ei, oi, ou… (i/u depois de vogal) ficam no mesmo núcleo
  pos.forEach((p, k) => (k && p === pos[k - 1] + 1 && /[iu]/.test(w[p]) ? nucleos.at(-1) : nucleos[nucleos.push([]) - 1]).push(k));
  const oxitona = /([rlzx]|[iu]s?|[iu][mn]s?)$/.test(w);
  const k = (oxitona ? nucleos.at(-1) : nucleos.at(-2) ?? nucleos.at(-1))?.[0];
  q.tonica = oxitona && /[iu][rlz]$/.test(w) ? nucleos.at(-1).at(-1) : k; // sair, possuir: hiato, o i é a tônica
  const t = w[pos[k]];
  if (t !== "e" && t !== "o") return q;
  const fixo = timbre(w, t);
  if (fixo) { q[k] = fixo; return q; }
  const fechada = /^(m|n)/.test(w.slice(pos[k] + 1)) || /(or|er|ez|eza|esa|oso)$/.test(w);
  const aberta = /(ol|el|ela|ola|osa|osas|osos|oi(a|as|am|c[oa]s?))$/.test(w); // jiboia, heroico: sempre aberto
  if (fechada) q[k] = t === "e" ? "Ê" : "Ô";
  else if (aberta) q[k] = t === "e" ? "É" : "Ó";
  return q;
}

// duas consoantes num só traço; o E do meio some. Devolve [sinal, fonemas consumidos]
// ponytail: só o E some; às vezes outra vogal também poderia sumir
const td = x => x === "t" || x === "d";
function combinada(c, a, b, d) {
  if ((c === "j" || c === "p") && a === "e" && b === "n" && td(d)) return ["JENT", 4];
  if (td(c) && (a === "e" || a === "i") && (b === "f" || b === "v")) return ["DEF", 3]; // def, dev, tiv
  if (td(c) && a === "e" && td(b)) return ["TED", 3];
  if (td(c) && a === "e" && (b === "n" || b === "m")) return [b === "n" ? "TEN" : "TEM", 3];
  if (c === "m" && a === "e" && (b === "n" || b === "m")) return ["MEN", 3];
  if ((c === "s" || c === "z") && a === "e" && (b === "s" || b === "z")) return ["SES", 3];
  return null;
}

// forca { k, v }: a vogal k da palavra sai com o timbre v (outra pronúncia da mesma palavra; ver variacoes em index.js)
// ate: último capítulo cujas regras valem (as lições passam o seu; a tela Escrever usa todos)
export function sinaisGregg(palavra, { ate = 99, estrito = false, forca = null } = {}) {
  const inteira = qualidades(palavra);
  // prefixo desunido, escrito acima; o resto da palavra vai embaixo, à direita
  let prefixo = null, junta;
  if (ate >= 11) {
    const w0 = palavra.toLowerCase().normalize("NFC"), p = !SEM_PREFIXO.test(w0) && DESUNIDOS.find(([r]) => r.test(w0));
    const m = p && w0.match(p[0])[0];
    if (p && w0.length > m.length) [prefixo, palavra, junta] = [p[1], w0.slice(m.length), p[2] === "lado" ? "SEPARA" : "DESUNE"];
  }
  if (ate >= 9) palavra = semRadical(palavra);
  const q = qualidades(palavra), avisos = [];
  // o timbre é o da palavra inteira, não o do pedaço que sobra do corte (transporto não é "porto")
  const tonica = q.length - (inteira.length - inteira.tonica);
  if (tonica >= 0 && inteira[inteira.tonica]) q[tonica] = inteira[inteira.tonica];
  const alvo = forca ? forca.k - (inteira.length - q.length) : -1;
  if (alvo >= 0) q[alvo] = forca.v;
  let f = fonemas(palavra);
  // no plural de -ão só se acrescenta S, ainda que o ditongo mude (ões, ães)
  const plural = f.at(-1) === "s" && ["õe", "ãe", "ão"].includes(f.at(-3) + f.at(-2));
  if (plural) f = [...f.slice(0, -3), "ã", "o"];
  // -ão átono (verbo em -am, ou palavra com outro acento: órfão) é só N
  const w = palavra.toLowerCase().normalize("NFC");
  const atono0 = f.at(-1) === "o" && f.at(-2) === "ã" && (/am$/.test(w) || /[áéíóúâêô]/.test(w));
  // modo estrito: antes da lição 5 o -am se escreve completo (A + N), sem o glide
  const atono = atono0 && (!estrito || ate >= 5);
  if (atono0 && !atono) f = f.slice(0, -1);
  // -ção, -são, -sião finais viram a reta pequena
  let k = f.length - 3;
  if (/^[iI]$/.test(f[k])) k--;
  const cao = !atono0 && f.at(-1) === "o" && f.at(-2) === "ã" && "sz".includes(f[k] ?? "-") && k >= 0;
  if (cao) f = f.slice(0, k);
  else if (atono) f = [...f.slice(0, -2), "N"];
  // -ando/-endo/-indo = ponto ao lado; -ado/-ido = D; -mente/-mento = M; -agem = J (palavras com raiz de 2+ sons)
  let sufixo = null;
  const fim = (...l) => l.every((x, j) => x.includes(f[f.length - l.length + j] ?? "-"));
  // sufixos unidos. tira() apaga os sons do fim mantendo q (qualidade das vogais) alinhado
  const tira = (...posicoes) => posicoes.map(j => f.length + j).sort((a, b) => b - a).forEach(j => {
    if (ehVogal(f[j])) { const k = f.slice(0, j).filter(ehVogal).length; q.splice(k, 1); if (q.tonica > k) q.tonica--; }
    f.splice(j, 1);
  });
  // consoante de som leve some (admirar, advogado, adjetivo, digno, capturar); antes dos sufixos,
  // para não pegar pares que o corte junta ("Bragança")
  if (ate >= 13) f = f.filter((c, j) => !(j > 0 && ((c === "d" && /^[mvj]$/.test(f[j + 1] ?? "")) || (c === "g" && f[j + 1] === "n") || (c === "p" && f[j + 1] === "t"))));
  const antes = f.length;
  // R falado entre vogais sempre se escreve, mesmo que o sufixo perca a vogal e o encoste numa consoante (arável, morando, coragem: §§49, 50 e 118).
  // Os sufixos só cortam depois dele, então o índice continua valendo; N = -am átono
  const inteiros = [...f], rFalado = i => inteiros[i] === "r" && ehVogal(inteiros[i - 1] ?? "-") && (ehVogal(inteiros[i + 1] ?? "-") || inteiros[i + 1] === "N");
  // sufixos desunidos, escritos ao lado (SEPARA) ou acima (SOBE) do resto
  let semCao = false;
  if (ate >= 15 && !atono && !plural && f.length >= 5) {
    const S15 = [
      [["b", "i", "l", "i", "d", "a", "d", "e"], ["SEPARA", "B"]], [["g", "r", "a", "m", "a"], ["SEPARA", "G"]],
      [["aeiouIU", "r", "i", "d", "a", "d", "e"], ["SEPARA", "R"]], [["aeiouIU", "l", "i", "d", "a", "d", "e"], ["SEPARA", "L"]],
      [["aeiouIU", "sz", "i", "d", "a", "d", "e"], ["SEPARA", "S"]],
      [["s", "t", "i", "k", "oa"], ["SEPARA", "S", "T"]], [["t", "i", "k", "oa"], ["SEPARA", "A"]],
      [["aiI", "k", "u", "l", "o"], ["SEPARA", "K"]], [["i", "k", "a", "l"], ["SEPARA", "K"]],
      [["l", "o", "j", "i", "k", "oa"], ["SEPARA", "O (deitado)"]], [["l", "o", "g", "oa"], ["SEPARA", "O (deitado)"]],
      [["o", "g", "r", "a", "f", "oa"], ["SEPARA", "O"]], [["eiI", "g", "r", "a", "f", "oa"], ["SOBE", "I"]],
      [["i", "g", "r", "a", "f", "i", "a"], ["SOBE", "I"]], [["f", "i", "k", "a"], ["F"]], // fica, ligado = F (nota)
    ];
    const s15 = !cao && S15.find(([fs]) => fim(...fs) && f.length > fs.length && (!fs.join("").includes("tik") || /[áéíóúâêô]/.test(w))); // -tico sem acento é verbo (pratica) // "lógico" fica inteiro
    if (cao && fim("f", "i", "k", "a")) [sufixo, f, semCao] = [["SEPARA", "F"], f.slice(0, -4), true]; // ficação = F
    else if (s15) [sufixo, f] = [s15[1], f.slice(0, -s15[0].length)];
    else if (!cao && fim("u", "l", "ao") && f.length > 4 && !ehVogal(f.at(-4))) tira(-2, -1); // ul = U (modula)
    else if (!cao && fim("u", "l", "a", "r") && f.length > 5 && !ehVogal(f.at(-5))) tira(-3, -2); // ular = U R
  }
  if (ate >= 14 && !sufixo && !semCao && !atono && !plural && f.length >= 4) {
    if (cao && fim("p", "u", "t", "a")) tira(-2, -1); // putação = PU + ção
    else if (cao && fim("p", "o", "sz", "iI")) tira(-2, -1); // posição = PO + ção
    else if (cao && fim("s", "k", "r", "i")) tira(-1); // scrição = SKR + ção
    else if (!cao) {
      if (fim("ai", "n", "t", "e") && f.length >= 6) f[f.length - 4] = "e"; // ante, inte = ENT (como ente)
      else if (fim("a", "d", "o", "r")) [sufixo, f] = ["O", f.slice(0, -4)]; // ador = O
      else if (fim("ei", "d", "o", "r")) [sufixo, f] = [["Ê", "O"], f.slice(0, -4)]; // idor, edor = EO
      else if ((fim("a", "n", "s", "a") && /ança$/.test(w)) || (fim("a", "n", "s", "i", "a") && /ância$/.test(w))) { tira(...fim("i", "a") ? [-2, -1] : [-1]); tira(-3); } // ança, ância = NS
      else if (fim("eiI", "n", "s", "a") && /ença$/.test(w)) tira(-1); // ença = ENS
      else if (fim("eiI", "n", "s", "i", "a") && /[êí]ncia$/.test(w)) tira(-2, -1); // ência, íncia = ENS
      else if (fim("a", "r", "i", "oa") && /ári[oa]s?$/i.test(palavra)) tira(-4, -1); // ário, ária = RI
      else if (fim("a", "v", "e", "l")) [sufixo, f] = ["V", f.slice(0, -4)]; // ável = V
      else if (fim("iI", "v", "e", "l")) tira(-2, -1); // ível = IV
      else if (fim("t", "u", "d", "e")) tira(-3, -2, -1); // tude = T
      else if (fim("t", "u", "r", "ao")) tira(-3); // tur = TR
      else if (fim("uU", "r", "ao") && !ehVogal(f.at(-4))) tira(-2); // ur = U (puro, ternura)
      else if (fim("uU", "r", "i", "ao")) tira(-3); // úria, úrio
      else if (fim("iI", "s", "i", "m", "oa")) tira(-5, -3, -1); // íssimo = SM
      else if (fim("a", "l") && f.length >= 5) tira(-2); // al = L
    }
  }
  if (ate >= 4 && !sufixo && !cao && !atono && !plural) {
    if (f.length > 5 && fim("aeiI", "n", "d", "o")) [sufixo, f] = ["-ANDO", f.slice(0, -4)];
    else if (f.length > 4 && fim("aiI", "d", "o")) [sufixo, f] = ["D", f.slice(0, -3)];
    else if (f.length > 6 && fim("m", "e", "n", "t", "eo")) [sufixo, f] = ["M", f.slice(0, -5)];
    else if (f.length > 5 && fim("a", "j", "e", "m")) [sufixo, f] = ["J", f.slice(0, -4)];
  }
  // nas terminações dos verbos em -ar o A cai (calar, calamos, calava, calavam).
  // ponytail: sem dicionário não se sabe o que é verbo; só terminações quase sempre verbais, e a raiz precisa de
  // 2 consoantes ("mar", "amar" ficam). "lugar" também perde o A: vale onde não confunde
  const raiz = n => f.slice(0, -n).filter(x => !ehVogal(x)).length >= 2;
  if (ate >= 9 && !sufixo && !cao && !plural && !NAO_VERBO.test(w)) {
    const VERBO = [[["a", "v", "a", "m", "o", "s"], ["V", "M"]], [["a", "v", "N"], ["V", "N"]], [["a", "v", "a", "s"], ["V", "S"]],
      [["a", "v", "a"], ["V"]], [["a", "m", "o", "s"], ["M"]], [["a", "r"], ["R"]]];
    const v86 = VERBO.find(([fs]) => fim(...fs) && raiz(fs.length) && !ehVogal(f[f.length - fs.length - 1])); // "pentear": o EA fica
    if (v86) [sufixo, f] = [v86[1], f.slice(0, -v86[0].length)];
  }
  const out = [];
  let v = 0;
  for (let i = 0; i < f.length; i++) {
    const c = f[i], n1 = f[i + 1], n2 = f[i + 2];
    if (c === "N") { out.push("N"); continue; } // -ão átono
    // prefixos unidos no começo da palavra
    if (ate >= 10 && i === 0) {
      const f3 = f[3] ?? "-";
      // com, con antes de vogal, R ou L = KM, KN (o O cai); can antes de D = K
      if (c === "k" && n1 === "o" && "mn".includes(n2 ?? "-") && (ehVogal(f3) || /^(r|rr|l)$/.test(f3))) { out.push("K", n2 === "m" ? "M" : "N"); i = 2; v++; continue; }
      if (c === "k" && n1 === "a" && n2 === "n" && f3 === "d") { out.push("K"); i = 2; v++; continue; }
      if (c === "f" && n1 === "o" && n2 === "r" && !ehVogal(f3)) { out.push("F"); i = 2; v++; continue; } // for = F
      // sub = S; antes de vogal o S fica desligado (nota b); antes de R, L, X, J ou gancho, ao contrário (nota a)
      if (c === "s" && n1 === "u" && n2 === "b") { out.push(..."aeiI".includes(f3) ? ["S", "SEPARA"] : ["S (sub)"]); i = 2; v++; continue; }
      if (c === "d" && "ei".includes(n1 ?? "-") && n2 === "s" && !ehVogal(f3) && /^d[ei][sz]/.test(w)) { out.push("D", "S"); i = 2; v++; continue; } // des, dis
    }
    // per, pro, por no começo = PR (só com resto de 4+ sons: "porta", "perto" ficam)
    if (ate >= 13 && i === 0 && c === "p" && ((/^[eo]$/.test(n1 ?? "") && n2 === "r") || (n1 === "r" && n2 === "o"))
      && f[3] && !ehVogal(f[3]) && f.length >= 7) { out.push("P", "R"); i = 2; v++; continue; }
    // sar, ser, sir antes de reta = o S escrito ao contrário (a vogal e o R somem)
    if (ate >= 7 && "sz".includes(c) && "aei".includes(n1 ?? "-") && n2 === "r" && RETA[CONS[f[i + 3]]]) { out.push("S (ser)"); i += 2; v++; continue; }
    if (ate >= 7 && c === "r") {
      // depois do radical pode vir o sufixo (admir-ar): ele é o próximo traço
      const vog = out.at(-1), ant = out.at(-2), prox = n1 && !ehVogal(n1) ? CONS[n1] : !n1 && sufixo ? [].concat(sufixo)[0] : null;
      const some = !rFalado(i) || prox === "R"; // dois R seguidos viram um (admirar, horário)
      // R depois de O ou U, antes de consoante, não se escreve
      if (some && /^[OÓÔU]/.test(vog ?? "") && prox) continue;
      if (CIRCULO_R.has(vog) && (prox || !n1)) {
        const [da, dp] = [RETA[ant], RETA[prox]];
        // círculo ao contrário = vogal + R. (a) antes ou depois de reta, ou entre retas no mesmo sentido;
        // (b) entre horizontal e traço que sobe; (c) entre traço que desce e T, D, N ou M
        const r71 = (!ant && dp) || (da && !prox && !n1) || (da && da === dp) || (HORIZ.test(ant ?? "") && dp === "sobe")
          || (DESCE.has(ant) && /^(T|D|N|M)$/.test(prox ?? ""));
        if (r71) { out.push("R (círculo)"); continue; }
        if (some && ant && prox) continue; // no meio da palavra, depois do círculo, o R some
      }
    }
    // con-, com- = K antes de consoante
    if (ate >= 4 && i === 0 && c === "k" && n1 === "o" && "mn".includes(n2 ?? "-") && f[3] && !ehVogal(f[3])) { out.push("K"); i = 2; v++; continue; }
    const comb = !ehVogal(c) && combinada(c, n1, n2, f[i + 3]);
    if (comb) {
      out.push(comb[0]);
      for (let j = 1; j < comb[1]; j++) if (ehVogal(f[i + j])) v++;
      i += comb[1] - 1;
      continue;
    }
    if (ehVogal(c)) {
      const acento = q[v++], fim = i === f.length - 1 && !cao && !sufixo, base = c.toLowerCase();
      if (c === "e" && n1 === "n" && td(n2)) continue; // ent, end (o E some)
      if (ate >= 10 && i === 0 && "uU".includes(c) && n1 === "l" && n2 && !ehVogal(n2)) { out.push("U"); i++; continue; } // ul = U
      // ox, aux = O S
      if (ate >= 10 && i === 0 && (/^ox/.test(w) || /^aux/.test(w))) { out.push("O", "S"); i += 2; v += c === "o" ? 0 : 1; continue; }
      // U átono antes de outra vogal, no meio da palavra = risco embaixo da vogal seguinte
      if (ate >= 5 && c === "u" && i > 0 && v - 1 !== q.tonica && n1 && ehVogal(n1)) { out.push("U (átono)"); continue; }
      if (ate >= 4 && i === 0 && c === "e" && n1 === "s" && n2 && !ehVogal(n2)) continue; // E inicial antes de S + consoante cai
      if (ate >= 4 && i === 0 && "ei".includes(c) && "mn".includes(n1 ?? "-") && n2 && !ehVogal(n2) && !(ate >= 10 && "mn".includes(n2))) continue; // im-, in-, em-, en- sem vogal (com vogal antes de N ou M)
      // us sem ângulo no começo, depois de traço que desce ou de K/G
      if (ate >= 4 && c === "u" && "sz".includes(n1 ?? "-") && (i === 0 || DESCE.has(out.at(-1)) || /^(K|G)$/.test(out.at(-1)))) { out.push("US"); i++; continue; }
      // um, un (fim de palavra, com ou sem S, e uma/umas) = meio U
      if (ate >= 4 && c === "u" && "mn".includes(n1 ?? "-") && (!n2 || (n2 === "s" && !f[i + 3]) || /umas?$/.test(w) && i === f.length - (w.endsWith("s") ? 4 : 3))) { out.push("UM"); i++; continue; }
      if (fim && !acento && c === "e" && td(f[i - 1]) && f[i - 2] === "n") continue; // -nte, -nde: o -e final cai (ente, dente, gente)
      const par = /[nrls]$/.test(w.slice(0, -1)) && SEM_O.has(w.slice(0, -1).normalize("NFD").replace(/[̀-ͯ]/g, ""));
      if ((!estrito || ate >= 3) && fim && !acento && base === "o" && f[i - 1] && !ehVogal(f[i - 1]) && !par) continue; // -o final cai
      // ei, ie e iei num círculo só (menos o ie de -ente, que vira ENT)
      const g58 = [["i", "e", "i"], ["e", "i"], ["i", "e"]].find(g => g.every((x, j) => f[i + j] === x));
      if (g58 && !(f[i + g58.length] === "n" && td(f[i + g58.length + 1]))) {
        out.push(g58.join("").toUpperCase()); i += g58.length - 1; v += g58.length - 1; continue;
      }
      if (c === "a" || c === "ã") {
        if (c === "ã" && n1 === "o") { out.push(/^(L|R|RR|LH)$/.test(out.at(-1)) ? "ÃO (esquerda)" : "ÃO"); i++; v++; continue; } // para a esquerda depois de L ou R
        // aí e aé (hiato) = o círculo do AI com a marca do I ou do É embaixo
        if (ate >= 5 && c === "a" && (n1 === "I" || (n1 === "e" && q[v] === "É"))) { out.push(n1 === "I" ? "AÍ" : "AÉ"); i++; v++; continue; }
        if (n1 === "i" || (c === "ã" && n1 === "e")) { // (i átono: sem acento) e 
          const aia = n2 === "a";
          out.push(aia ? "AIA" : "AI", ...(c === "ã" ? ["N"] : [])); i += aia ? 2 : 1; v += aia ? 2 : 1; continue;
        }
      }
      if ((c === "e" || c === "i") && !acento && n1 === "a") { out.push(c === "e" ? "EA" : "IA"); i++; v++; continue; }
      if (base === "a" || base === "ã") out.push("A");
      else if (base === "e") out.push(acento ?? (fim ? "I" : "Ê"));
      else if (base === "o" || base === "õ") out.push(acento ?? "O");
      else out.push(base.toUpperCase());
      if ("ãõ".includes(base)) {
        out.push("N");
        // "põe", "compõe": o método não trata o õe singular; adaptação nossa, igual ao ãe: o N já traz o glide, o -e final não se escreve
        if (base === "õ" && n1 === "e" && !n2) { i++; v++; }
        else if (n1 && ehVogal(n1)) avisos.push(`${palavra}: ditongo nasal aproximado.`);
      }
      continue;
    }
    // um M ou N que ficou no fim porque o sufixo foi cortado não é nasal ("amável")
    const nasal = "mn".includes(c) && i > 0 && ehVogal(f[i - 1]) && !(n1 && ehVogal(n1)) && !(!n1 && f.length < antes);
    if (nasal && c === "n" && td(n1)) { out.push("ENT"); i++; continue; } // ent, end
    if (ate >= 4 && nasal && c === "n" && (n1 === "g" || n1 === "k")) { out.push(n1 === "g" ? "NG" : "NK"); i++; continue; }
    if (nasal) { out.push(n1 && "pb".includes(n1) ? "M" : "N"); continue; }
    if (ate >= 3 && c === "l" && n1 === "d") { out.push("LD"); i++; continue; }
    out.push(CONS[c] ?? (avisos.push(`Sem sinal para ${c}.`), null));
  }
  if (cao && !semCao) out.push("ÇÃO");
  if (sufixo) out.push(...[].concat(sufixo));
  if (plural) out.push("S");
  // escolha do S: (começa com so), (só S e vogais), (junto de X ou J), (ângulo agudo com reta)
  // e (gira com a curva vizinha)
  const oposto = { "S (esquerdo)": "S (vírgula)", "S (vírgula)": "S (esquerdo)" };
  const contraSub = id => /^(R|L|RR|LH|LD|X \(som de ch\)|J|[OÓÔU])/.test(id ?? "");
  const resolve = lista => lista.map((id, k, l) => id === "S (ser)" || (id === "S (sub)" && contraSub(l[k + 1])) ? oposto[escolheS(k, l)]
    : /^S( \(sub\))?$/.test(id) ? escolheS(k, l) : id);
  const ids = resolve(deitar(out.filter(Boolean), ate));
  return { ids: prefixo ? [...resolve(prefixo), junta, ...ids] : ids, avisos };

  function escolheS(k, l) {
    const perto = passo => { let j = k + passo; while (VOGAIS.has(l[j])) j += passo; return l[j]; }; // pula círculos e ganchos
    const viz = [perto(-1), perto(1)];
    if (k === 0 && /^[OÓÔ]( \(deitado\))?$/.test(l[1] ?? "")) return "S (vírgula)";
    if (l.every(x => x === "S" || VOGAIS.has(x))) return "S (vírgula)";
    if (viz.some(x => x === "X (som de ch)" || x === "J")) return "S (vírgula)";
    // junto de T, D, N ou M, o S que faz a volta mais fechada (direções quase opostas na junção)
    // aqui só o círculo pode ficar entre o S e a reta; o gancho não ("doce")
    const viz39 = [-1, 1].map(passo => { let j = k + passo; while (OVAL[l[j]]) j += passo; return l[j]; });
    const reta = x => ate >= 4 && /^(T|D|N|M|NH|TED|MEN|NG|NK)$/.test(x ?? "");
    if (reta(viz39[0]) || reta(viz39[1])) {
      const cos = (a, b) => (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b));
      const volta = nome => (reta(viz39[0]) ? cos(tangente(SINAL[viz39[0]][0], true), tangente(SINAL[nome][0], false)) : 0)
        + (reta(viz39[1]) ? cos(tangente(SINAL[nome][0], true), tangente(SINAL[viz39[1]][0], false)) : 0);
      return volta("S (esquerdo)") < volta("S (vírgula)") ? "S (esquerdo)" : "S (vírgula)";
    }
    const curva = viz.map(x => SINAL[x]).find(t => t && ehCurva(t));
    return curva && giro(curva) < 0 ? "S (esquerdo)" : "S (vírgula)";
  }
}

// ganchos deitados. O antes de N, M, R, L, menos depois de traço que desce (fome, somo);
// nem antes de R ou L depois de um círculo (teor). U depois de N ou M, e entre K/G e R/L
// prefixos desunidos. A vogal depois do TR (ou CL) vai junto com o prefixo
const V = "[aeiouáéíóúâêô]";
const DESUNIDOS = [
  [new RegExp(`^constr${V}`), ["K", "S"]], [new RegExp(`^(contr${V}|cont[eé]r)`), ["K"]],
  [new RegExp(`^(extr${V}|excl${V}|ext[eé]r)`), ["Ê", "S"]], [new RegExp(`^instr${V}`), ["N", "S"]],
  [new RegExp(`^(intr${V}|int[eé]r|entre|ent[eé]r|intel)`), ["N"]], [new RegExp(`^restr${V}`), ["R", "S"]],
  [new RegExp(`^retr${V}`), ["R"]], [new RegExp(`^(destr|distr)${V}`), ["D", "S"]], [new RegExp(`^detr${V}`), ["D"]],
  [new RegExp(`^el[eé]tr${V}`), ["Ê", "L"]], [/^alt[eé]r/, ["A", "L"]], [/^ultra/, ["U"]], [new RegExp(`^centr${V}`), ["S", "N"]],
  // lição 12. ponytail: "ant", "para", "pos" pedem resto de 3+ letras ("antes", "parar" ficam inteiras)
  [/^agr/, ["A"]], [/^ant(?=.{3})/, ["A"]], [/^incl/, ["I"]], [/^multi/, ["M", "U"]], [/^magn/, ["M"]],
  [/^decl/, ["D", "Ê"]], [/^recl/, ["R", "Ê"]], [/^para(?=.{3})/, ["P"]], [/^(post|pos(?=[ptc]))(?=.{2})/, ["P"], "lado"],
  [/^circum?/, ["S (esquerdo)"]], [/^sobre(?=.{2})/, ["S", "O"]], [/^(super|supr)/, ["S (vírgula)"]], [/^susp/, ["S", "S"]],
  [/^tran?s(?=.{2})/, ["T"]],
];

// dizer perde o IZ, fazer o ZE (ou o Ç), poder o OD, UD ou OSS, nas formas do verbo
// ponytail: só as formas listadas nas regex; "fazenda", "dissertar", "podre" ficam fora
function semRadical(palavra) {
  const w = palavra.toLowerCase().normalize("NFC");
  return w.replace(/^diz(?=(er|endo|es|emos|eis|em|ia|ias|íamos|iam|ido)$)/, "d")
    .replace(/^diss(?=(e|er|este|emos|eram|esse|essem)$)/, "ds")
    .replace(/^faze(?=(r|ndo|mos|is|m)$)/, "fa").replace(/^faç(?=(o|a|as|amos|am)$)/, "fa")
    .replace(/^p(?:od|ud|oss)(?=(er|e|es|emos|em|ia|iam|ido|endo|a|as|am|era|eram|esse|essem|este)$)/, "p");
}

// direção das retas, para o círculo ao contrário
const RETA = { T: "sobe", D: "sobe", TED: "sobe", ENT: "sobe", N: "horiz", M: "horiz", NH: "horiz", MEN: "horiz", NG: "horiz", NK: "horiz", "X (som de ch)": "desce", J: "desce" };
const HORIZ = /^(K|G|R|L|N|M|RR|LH|NH)$/;
const CIRCULO_R = new Set(["A", "Ê", "É", "I"]);
const DESCE = new Set(["P", "B", "F", "V", "X (som de ch)", "J", "S", "S (ser)", "S (sub)", "JENT", "DEF"]);
const RL = /^(R|L|RR|LH|LD)$/;
function deitar(l, ate) {
  if (ate < 3) return l;
  return l.map((id, k) => {
    const ant = l[k - 1] ?? "", prox = l[k + 1] ?? "";
    if (/^[OÓÔ]$/.test(id) && /^(N|M|NH|MEN|ENT|NG|NK)$|^(R|L|RR|LH|LD)$/.test(prox) && !DESCE.has(ant) && !(OVAL[ant] && RL.test(prox))) return `${id} (deitado)`;
    if (id === "U" && (/^(N|M|NH|MEN)$/.test(ant) || (/^(K|G)$/.test(ant) && RL.test(prox)))) return "U (deitado)";
    return id;
  });
}

// frases. o, um, este, aquele… e os pronomes ligam-se à palavra seguinte; a, de, para,
// por e os auxiliares ligam-se ao infinitivo, que perde a terminação; se antes do verbo = S vírgula ligado,
// depois (planta-se) = o S do lado contrário. ponytail: fora as listas de frases
const LIGA = new Set(["o", "a", "os", "as", "um", "uma", "este", "esta", "esse", "essa", "aquele", "aquela", "aquilo",
  "eu", "tu", "nós", "vós", "ele", "eles", "ela", "elas", "se", "de", "para", "por"]);
const AUX = /^(deve|devo|devemos|pode|posso|podemos|vou|vai|vamos|quer|quero|queremos)$/;
const INFINITIVO = /[aeiô]r$/;
// intersecção. Locuções próprias.
// A 1ª letra da 2ª palavra corta o fim da 1ª. ponytail: lista curta; aumentar só com locução de uso real
export const INTERSECCAO = { "custo de vida": ["K", "CRUZA", "V"], "nota fiscal": ["N", "CRUZA", "F"],
  "mercado de trabalho": ["M", "CRUZA", "T"], "taxa de juros": ["T", "CRUZA", "J"] };
// pontuação. Quebra de linha = fim de parágrafo; " - ", "--" e "–" = travessão; hífen só entre letras
const PONTUACAO = { ".": "PONTO", "¶": "PARÁGRAFO", "—": "TRAVESSÃO", "-": "HÍFEN", "?": "INTERROGAÇÃO", ",": "VÍRGULA",
  "(": "ABRE PARÊNTESE", ")": "FECHA PARÊNTESE" };
const TOKEN = /\p{Lu}\.|\d+(?:[.,]\d+)*%?|\p{L}+(?:-se(?!\p{L}))?|\n+|—|–|--|\s-\s|-(?=\p{L})|[.?,()]/gu;
export function frasesGregg(texto) {
  // iniciais (A.), maiúscula inicial (Maria) e números ficam como vieram; o resto em minúsculas
  const ws = (texto.match(TOKEN) ?? []).map(w => /^\n/.test(w) ? "¶" : /^(–|--|\s-\s)$/.test(w) ? "—"
    : /^\p{Lu}(\.|\p{Ll}*)$/u.test(w) ? w : w.toLowerCase()), out = [];
  // a marca é da maiúscula de nome; a do começo da frase não se marca
  ws.forEach((w, k) => { if ((!k || /^[.?¶]$/.test(ws[k - 1])) && /^\p{Lu}\p{Ll}*$/u.test(w)) ws[k] = w.toLowerCase(); });
  const locucao = i => [3, 2].map(n => ws.slice(i, i + n).join(" ")).find(s => INTERSECCAO[s]);
  for (let i = 0; i < ws.length; i++) {
    const loc = locucao(i);
    if (loc) { out.push(loc); i += loc.split(" ").length - 1; continue; }
    const u = [ws[i]];
    if (/^\d/.test(ws[i]) && UNIDADE[ws[i + 1]]) u.push(ws[++i]); // a unidade vai junto do número
    // palavra com maiúscula fica sozinha: a marca do vai embaixo dela
    while (!/^\d/.test(u[0]) && i + 1 < ws.length && !/^\p{Lu}/u.test(ws[i + 1]) && !locucao(i + 1) && !PONTUACAO[ws[i + 1]] && (LIGA.has(u.at(-1)) || (AUX.test(u.at(-1)) && INFINITIVO.test(ws[i + 1])))) u.push(ws[++i]);
    out.push(u.join(" "));
  }
  return out;
}
const OPOSTO = { "S (esquerdo)": "S (vírgula)", "S (vírgula)": "S (esquerdo)" };
function sinaisFrase(texto, opcoes) {
  const ws = texto.split(" "), ids = [], avisos = [];
  ws.forEach((w, k) => {
    let palavra = w, depois = [];
    if (w.endsWith("-se")) { palavra = w.slice(0, -3); const s = sinaisGregg(palavra + "s", opcoes).ids.at(-1); depois = [OPOSTO[s] ?? s]; }
    // o plural já dito pelo artigo dispensa o S (as escova). ponytail: só os/as + palavra em -as/-os
    if (k > 0 && /^(os|as)$/.test(ws[k - 1]) && /[^ãõ][ao]s$/.test(palavra)) palavra = palavra.slice(0, -1);
    if (k > 0 && (/^(a|de|para|por)$/.test(ws[k - 1]) || AUX.test(ws[k - 1])) && INFINITIVO.test(palavra) && palavra.length > 4) palavra = palavra.slice(0, -2);
    const r = w === "se" ? { ids: ["S (vírgula)"], avisos: [] } : sinaisGregg(palavra, opcoes);
    ids.push(...r.ids, ...depois); avisos.push(...r.avisos);
  });
  return { ids, avisos };
}

// lição 17. inicial = sinal da letra + dois risquinhos embaixo. algarismos lado a lado; zeros redondos
// viram N (cento) e I (mil) embaixo do último algarismo e M (milhão) ao lado. unidades junto do número
const INICIAIS = { A: ["A"], B: ["B"], C: ["S (vírgula)", "Ê"], D: ["D"], E: ["Ê"], F: ["F"], G: ["G"], H: ["H (ponto)"], I: ["I"],
  J: ["J"], K: ["K"], L: ["L"], M: ["M"], N: ["N"], O: ["O"], P: ["P"], Q: ["K", "Ê"], R: ["R"], S: ["S (vírgula)"], T: ["T"],
  U: ["U"], V: ["V"], W: ["U", "U"], X: ["X (som de ch)"], Y: ["IA"], Z: ["S (esquerdo)", "Ê"] };
// C, Q, W e Z seguem o nome da letra em português (cê, quê, dáblio = dois U, zê); Y = IA vem do (teste). Conferido, sem mudança
// reais/real: adaptação nossa; o R embaixo do algarismo era o de réis
const UNIDADE = { "réis": ["DESUNE", "R"], reais: ["DESUNE", "R"], real: ["DESUNE", "R"], horas: ["SEPARA", "R"], hora: ["SEPARA", "R"], kg: ["SEPARA", "K", "I"],
  quilos: ["SEPARA", "K", "I"], quilo: ["SEPARA", "K", "I"], litros: ["SEPARA", "L", "I"], litro: ["SEPARA", "L", "I"], metros: ["SEPARA", "M", "Ê"],
  metro: ["SEPARA", "M", "Ê"], escudos: ["SEPARA", "U"], contos: ["SEPARA", "K"], centavos: ["SOBE", "S (vírgula)"], centavo: ["SOBE", "S (vírgula)"] };
const ESCALA_NUMERO = 0.4;
function sinaisNumero(texto) {
  const [num, unidade] = texto.split(" ");
  if (/^0\d+$/.test(num)) return { ids: [...num].flatMap((d, k) => (k ? ["ALINHA", d] : [d])), avisos: [] }; // código (CEP): algarismo por algarismo, sem perder o zero
  let n = Number(num.replace(/\D/g, "")), fim = [];
  if (n >= 1e6 && n % 1e6 === 0) [n, fim] = [n / 1e6, ["SEPARA", "M"]];
  else if (n >= 1000 && n % 1000 === 0) [n, fim] = [n / 1000, ["DESUNE", "I"]];
  if (n >= 100 && n % 100 === 0) [n, fim] = [n / 100, ["DESUNE", "N", ...fim]];
  const digitos = String(n).split("").flatMap((d, k) => k ? ["ALINHA", d] : [d]);
  const extra = num.endsWith("%") ? ["SEPARA", "S (vírgula)"] : UNIDADE[unidade] ?? [];
  return { ids: [...digitos, ...fim, ...extra], avisos: [] };
}

// ids do motor para um item do curso (palavra, frase, inicial, número ou pontuação), com as marcas de posição
export function idsGregg(palavra, opcoes) {
  const ate = opcoes?.ate ?? 99, p = palavra.trim();
  const frase = /[\s-]/.test(p) && ate >= 16;
  const { ids, avisos } = PONTUACAO[p] ? { ids: [PONTUACAO[p]], avisos: [] }
    : ate >= 17 && /^\p{Lu}\.$/u.test(p) ? { ids: [...INICIAIS[p[0]] ?? [], "DESUNE", "INICIAL"], avisos: [] }
    : ate >= 17 && /^\d/.test(p) ? sinaisNumero(p)
    : frase && INTERSECCAO[p.toLowerCase()] ? { ids: [...INTERSECCAO[p.toLowerCase()]], avisos: [] }
    : frase ? sinaisFrase(p.toLowerCase(), opcoes) : sinaisGregg(palavra, opcoes);
  // maiúscula inicial = sinal igual ao hífen (os dois risquinhos da inicial) embaixo da palavra
  if (/^\p{Lu}\p{Ll}/u.test(p)) ids.push("DESUNE", "INICIAL");
  return { ids, avisos };
}

export function motorGregg(palavra, opcoes) {
  const ate = opcoes?.ate ?? 99, p = palavra.trim();
  const { ids, avisos } = idsGregg(palavra, opcoes);
  const e = escreverGregg(ids);
  // junto dos algarismos, N, I, M, K, R… são escritos pequenos 
  if (ate >= 17 && /^\d/.test(p)) e.itens.forEach(it => { if (!/^\d$/.test(it.rotulo)) it.s = ESCALA_NUMERO; });
  avisos.forEach(a => e.avisos.add(a));
  return e;
}

// ponytail: só as vogais-círculo seguem as regras de ligação; ganchos O/U e RR/LH/NH com ponto ligam direto
// cada vogal escolhe o melhor laço para si (guloso). Se alguma oval acaba em cima de outra, refaz vogal a vogal
// olhando adiante: para cada candidato, escreve o resto da palavra e fica com o menor custo total
export function escreverGregg(todos) {
  // "U (átono)" não é um traço; vira um risco embaixo da vogal seguinte
  // "R (círculo)" também não é traço: o círculo anterior gira ao contrário
  const sob = new Set(), inv = new Set(), solto = new Set(), baixo = new Set(), acima = new Set(), linha = new Set(), cruza = new Set(), ids = [];
  for (const id of todos) {
    if (id === "SOBE") acima.add(ids.length);
    else if (id === "ALINHA") linha.add(ids.length);
    else if (id === "U (átono)") sob.add(ids.length);
    else if (id === "DESUNE") baixo.add(ids.length);
    else if (id === "SEPARA") solto.add(ids.length);
    else if (id === "CRUZA") cruza.add(ids.length);
    else if (id === "R (círculo)") inv.add(ids.length - 1);
    else ids.push(id);
  }
  const escrever = (ids, fixos, teto) => escreverUm(ids, fixos, sob, inv, solto, baixo, acima, linha, cruza, teto);
  let e = escrever(ids, {});
  if (!e.colisao) return e;
  const fixos = {};
  ids.forEach((id, i) => {
    if (!OVAL[id]) return;
    let melhor = null;
    for (const troca of [false, true]) for (const gi of QUINAS) for (const gs of QUINAS) {
      const t = escrever(ids, { ...fixos, [i]: [troca, gi, gs] }, melhor ? melhor.custo - 1e-9 : Infinity);
      if (t && (!melhor || t.custo < melhor.custo - 1e-9)) [melhor, fixos[i]] = [t, [troca, gi, gs]];
    }
    e = melhor;
  });
  return e;
}

// fixos: índice da vogal -> [troca de lado?, quina na entrada, quina na saída] já decididos
// teto: o custo só cresce; se chegar nele, a tentativa já perdeu e devolve null sem escrever o resto
function escreverUm(ids, fixos, sob = new Set(), inv = new Set(), solto = new Set(), baixo = new Set(), acima = new Set(), linha = new Set(), cruza = new Set(), teto = Infinity) {
  const pos = i => cruza.has(i) ? { pos: "cruza" } : solto.has(i) ? { pos: "lado" } : baixo.has(i) ? { pos: "abaixo" } : acima.has(i) ? { pos: "acima" } : linha.has(i) ? { pos: "linha" } : {};
  const e = escrita(gregg);
  e.custo = 0; e.colisao = 0;
  // a pena anda como em montar(): cada sinal começa onde o anterior terminou; guarda onde ficaram os círculos
  let pena = [0, 0];
  const circulos = [], tinta = []; // tinta: pontos já desenhados, no papel
  const andar = () => {
    const it = e.itens.at(-1), ini = pontos(it.t[0])[0], fim = pontos(it.t[it.fimNo ?? it.t.length - 1]).at(-1);
    amostrar(it.t[0]).forEach(([x, y]) => tinta.push([pena[0] + x - ini[0], pena[1] + y - ini[1]]));
    pena = [pena[0] + fim[0] - ini[0], pena[1] + fim[1] - ini[1]];
  };
  const noPapel = c => [pena[0] + c[0] - 100, pena[1] + c[1] - 70];
  // quanto (em px) a oval invade outra já escrita; 0 = não encosta
  const colide = (c, r) => Math.max(0, ...circulos.map(o => o.r + r + 2 - Math.hypot(o.c[0] - noPapel(c)[0], o.c[1] - noPapel(c)[1])));
  ids.forEach((id, i) => {
    if (e.custo >= teto) return;
    const r = RAIO[id];
    if (id === "-ANDO") { e.por(id, "-ando, -endo, -indo: ponto ao lado", { pos: "lado" }); return; }
    // o 1º traço é o sinal; ponto e risco são marcas: a pena segue do fim do traço, não da marca
    const risco = ([x0, , x1, y1]) => `M${(x0 + x1) / 2 - 7} ${y1 + 9} h14`;
    if (!r) {
      // depois de P ou B a própria curva já faz o lado esquerdo do gancho; ele só vira para cima (pó, bota)
      const curto = /^[OÓÔ]$/.test(id) && /^(P|B)$/.test(ids[i - 1]);
      const n = e.itens.length, t = curto ? [GANCHO_CURTO, ...{ O: [], "Ó": ["M108 86h0.1"], "Ô": ["M103 95 L108 85"] }[id]] : SINAL[id];
      let tt = t;
      if (t && t.length > 1 && /^[OÓÔ]/.test(id)) { // marca do gancho: longe da tinta já escrita e do traço seguinte
        const ini = pontos(t[0])[0], fimH = pontos(t[0]).at(-1), px = SINAL[ids[i + 1]] && !RAIO[ids[i + 1]] ? amostrar(SINAL[ids[i + 1]][0]) : [];
        const tinta2 = [...tinta.map(([x, y]) => [x - pena[0] + ini[0], y - pena[1] + ini[1]]), ...px.map(([x, y]) => [x - px[0][0] + fimH[0], y - px[0][1] + fimH[1]]), ...amostrar(t[0])];
        // antes de traço que desce (lôba, povo) a marca vai à esquerda dele
        tt = [t[0], ...afastar(t.slice(1), tinta2, 7, DESCE.has(ids[i + 1]) ? [[-10, 2], ...AFASTAR] : AFASTAR)];
      }
      e.por(tt ? [id, sob.has(i) ? [...tt, risco(caixa(pontos(tt[0])))] : tt] : id, `sinal ${id}`, { fimNo: 0, ...pos(i) });
      if (e.itens.length > n) andar(); return;
    }
    const ant = !RAIO[ids[i - 1]] && SINAL[ids[i - 1]], prox = !RAIO[ids[i + 1]] && SINAL[ids[i + 1]];
    const a = ant && tangente(ant[0], true), b = prox && tangente(prox[0], false);
    const ca = ant && ehCurva(ant), cp = prox && ehCurva(prox);
    const vira = a && b ? (a[0] * b[1] - a[1] * b[0]) / (Math.hypot(...a) * Math.hypot(...b)) : 0; // seno do ângulo na junção
    let lado, regra;
    if (ca && cp) [lado, regra] = [giro(prox), giro(ant) === giro(prox) ? "círculo dentro das curvas" : "círculo fora da primeira curva"];
    else if ((ca || cp) && Math.abs(vira) > 0.05) [lado, regra] = [-Math.sign(vira), "círculo fora do ângulo entre curva e reta"];
    else if (ca) [lado, regra] = [giro(ant), "círculo dentro da curva anterior"];
    else if (cp) [lado, regra] = [giro(prox), "círculo dentro da curva seguinte"];
    else [lado, regra] = [1, "círculo em sentido horário (retas)"];
    if (inv.has(i)) [lado, regra] = [-lado, "círculo ao contrário = vogal + R"];
    const entrada = a || b || [2, -1], saida = b || null; // sozinha: inclinada como a letra cursiva
    const [ea, eb] = OVAL[id];
    // candidatos: lado da regra ou o oposto, entrada e saída tangentes ou com quina. Custo = pontos de tinta
    // (já desenhada ou do traço seguinte) que caem dentro ou rente à oval; trocar de lado e fazer quina custam um pouco
    const antes = tinta.map(([x, y]) => [x - pena[0] + 100, y - pena[1] + 70]).filter(p => Math.hypot(p[0] - 100, p[1] - 70) > 10);
    const depois = prox ? prox.flatMap(amostrar) : [];
    // a borda da oval colada à consoante vizinha esconde a consoante ("mapa", "lapa"): fração escondida, 0 a 1
    const fimAnt = ant && pontos(ant[0]).at(-1);
    const vizAnt = ant ? fino(ant[0]).map(([x, y]) => [x - fimAnt[0] + 100, y - fimAnt[1] + 70]) : [];
    const vizProx = prox ? fino(prox[0]) : [];
    const perto = (p, q) => { const x = p[0] - q[0], y = p[1] - q[1]; return x * x + y * y < 36; }; // a menos de 6
    const escondida = (pts, junta, borda) => {
      const longe = pts.filter(p => Math.hypot(p[0] - junta[0], p[1] - junta[1]) > 6);
      return longe.length ? longe.filter(p => borda.some(q => perto(p, q))).length / longe.length : 0;
    };
    const cobre = (pts, v) => pts.filter(p => norma(p, v.centro, ea, eb) < 1.4).length;
    // as parcelas baratas primeiro: todas são positivas, então quem já passou do melhor não precisa das caras
    const custo = (v, l, gi, gs, melhor) => {
      const barato = cobre(antes, v) + colide(v.centro, r) * 3 + (l !== lado ? 2 : 0) + (Math.abs(gi) + Math.abs(gs)) / 30;
      if (barato >= melhor) return Infinity;
      const seg = depois.map(([x, y]) => [x - depois[0][0] + v.fim[0], y - depois[0][1] + v.fim[1]]).filter(p => Math.hypot(p[0] - v.fim[0], p[1] - v.fim[1]) > 10);
      const rente = seg.filter(p => antes.some(q => perto(p, q))).length; // traço seguinte por cima de um anterior
      const borda = fino(v.d), px = vizProx.map(([x, y]) => [x - vizProx[0][0] + v.fim[0], y - vizProx[0][1] + v.fim[1]]);
      const some = escondida(vizAnt, [100, 70], borda) + escondida(px, v.fim, borda);
      return cobre(antes, v) + cobre(seg, v) + rente + some * 20 + colide(v.centro, r) * 3 + (l !== lado ? 2 : 0) + (Math.abs(gi) + Math.abs(gs)) / 30;
    };
    let o, melhor = Infinity, quina = false, trocou = false;
    const lados = inv.has(i) ? [lado] : fixos[i] ? [fixos[i][0] ? -lado : lado] : [lado, -lado];
    for (const l of lados) for (const gi of fixos[i] ? [fixos[i][1]] : QUINAS) for (const gs of !saida ? [0] : fixos[i] ? [fixos[i][2]] : QUINAS) {
      const v = ovalLigado(ea, eb, girar(entrada, gi), saida && girar(saida, gs), l), c = custo(v, l, gi, gs, melhor);
      if (c < melhor - 1e-9) [o, melhor, quina, trocou] = [v, c, gi !== 0 || gs !== 0, l !== lado];
    }
    e.custo += melhor;
    e.colisao += colide(o.centro, r);
    if (trocou) { lado = -lado; regra += "; trocado de lado para não se sobrepor ao traço vizinho"; }
    if (quina) regra += "; com quina na junção para não cobrir o traço";
    circulos.push({ c: noPapel(o.centro), r });
    const sobU = sob.has(i) ? [risco([o.centro[0] - ea, 0, o.centro[0] + ea, o.centro[1] + eb + (marca(id, o.centro, ea).length && /[ÉÍI]$/.test(id) ? 14 : 0)])] : [];
    if (sob.has(i)) regra += "; risco embaixo: U átono antes";
    if (solto.has(i)) regra += "; desligado do prefixo";
    let marcas = marca(id, o.centro, ea);
    if (/^[ÉI]$/.test(id)) { // ponto/risco embaixo do círculo: fora da tinta vizinha (mirra, guilha)
      const seg = depois.map(([x, y]) => [x - depois[0][0] + o.fim[0], y - depois[0][1] + o.fim[1]]);
      marcas = afastar(marcas, [...antes, ...seg, ...fino(o.d)]);
    }
    e.por([id, [o.d, ...marcas, ...sobU]], regra, { ...pos(i), fimNo: 0, centro: o.centro, oval: [ea, eb], lado });
    andar(); // a pena segue do fim do laço
  });
  return e.custo >= teto ? null : e;
}

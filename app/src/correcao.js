// correção do desenho na tela: compara a linha feita com a do modelo, ponto a ponto, na ordem do traçado
// ponytail: junta os traços numa linha só e mede a distância média; sem reconhecimento de forma
const N = 32;
// reta × tigela dá 0,17; tremido leve, 0,03. 0,15 vem da simulação em tools/calibrar-limite.js (80 sinais Gregg, 2026-12-12):
// de 0,13 para 0,15 o tremido forte rejeitado cai de 13,8% para 10,5% e o sinal errado aceito sobe de 5,6% para 6,7%.
// O errado aceito é sobretudo par que só difere em tamanho ou posição (K×G), que a correção ignora de propósito.
// Simulação, não uso real: se o tremido de verdade for outro, rode de novo.
export const LIMITE = 0.15;

export function reamostrar(pts, n = N) {
  if (pts.length < 2) return pts.length ? Array(n).fill(pts[0]) : [];
  const acum = [0];
  for (let i = 1; i < pts.length; i++) acum.push(acum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = acum.at(-1) || 1, out = [];
  for (let k = 0, j = 1; k < n; k++) {
    const alvo = (total * k) / (n - 1);
    while (j < pts.length - 1 && acum[j] < alvo) j++;
    const t = Math.min(1, Math.max(0, (alvo - acum[j - 1]) / ((acum[j] - acum[j - 1]) || 1)));
    out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t]);
  }
  return out;
}

// centra no meio e escala pelo lado maior: tamanho e posição não contam, a proporção conta
function normalizar(pts) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const cx = xs.reduce((a, b) => a + b) / pts.length, cy = ys.reduce((a, b) => a + b) / pts.length;
  const lado = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1;
  return pts.map(([x, y]) => [(x - cx) / lado, (y - cy) / lado]);
}

const media = (a, b) => a.reduce((s, p, i) => s + Math.hypot(p[0] - b[i][0], p[1] - b[i][1]), 0) / a.length;

export function comparar(desenho, modelo) {
  const d = desenho.flat(), m = modelo.flat();
  if (d.length < 2 || m.length < 2) return { certo: false, invertido: false, distancia: Infinity };
  const a = normalizar(reamostrar(d)), b = normalizar(reamostrar(m));
  const distancia = media(a, b), contraria = media([...a].reverse(), b);
  return { certo: distancia < LIMITE, invertido: distancia >= LIMITE && contraria < LIMITE, distancia };
}

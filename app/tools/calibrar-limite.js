// Calibra LIMITE de src/correcao.js por simulação. Precisa de navegador (linhasDe mede os paths do SVG).
// Uso: com `npm run dev` rodando, abrir o app e, no console:  (await import("/tools/calibrar-limite.js")).varrer()
// Simula traços com tremido suave (média móvel de ruído, em fração do lado maior do sinal) e mede:
//   rejeita certo  = traço certo com tremido que a correção recusa (quanto menor, melhor)
//   aceita errado  = outro sinal aceito como se fosse este (quanto menor, melhor)
// É calibração por simulação, não por uso real: o tremido de mão de verdade pode ser outro.
import { comparar } from "/src/correcao.js";
import { linhasDe } from "/src/reconhecer.js";
import { tracarSinal, tabelas } from "/src/motor/index.js";

const LIMITES = [0.06, 0.08, 0.1, 0.12, 0.13, 0.15, 0.17, 0.2];

function gerador(semente = 7) {
  let s = semente;
  return () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5;
}

function tremer(linhas, sigma, rnd) {
  const pts = linhas.flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const lado = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1;
  const bruto = pts.map(() => [rnd() * 4 * sigma * lado, rnd() * 4 * sigma * lado]);
  return [pts.map((p, i) => {
    const a = bruto[Math.max(0, i - 1)], b = bruto[i], c = bruto[Math.min(bruto.length - 1, i + 1)];
    return [p[0] + (a[0] + b[0] + c[0]) / 3, p[1] + (a[1] + b[1] + c[1]) / 3];
  })];
}

const pct = (xs, ok) => (100 * xs.filter(ok).length / xs.length).toFixed(1) + "%";

export function varrer() {
  const rnd = gerador();
  const nomes = tabelas.gregg.flatMap(g => g[2]).map(s => s[0]);
  const modelos = nomes.map(n => [n, linhasDe(tracarSinal("gregg", n).montado)]).filter(([, l]) => l?.flat().length > 1);
  const saida = { sinais: modelos.length, rejeitaCerto: {}, aceitaErrado: {} };
  for (const sigma of [0.02, 0.04, 0.06]) {
    const d = [];
    for (const [, l] of modelos) for (let k = 0; k < 5; k++) d.push(comparar(tremer(l, sigma, rnd), l).distancia);
    saida.rejeitaCerto[sigma] = Object.fromEntries(LIMITES.map(L => [L, pct(d, x => x >= L)]));
  }
  const outros = [];
  for (const [a, la] of modelos) for (const [b, lb] of modelos) if (a !== b) outros.push(comparar(tremer(la, 0.03, rnd), lb).distancia);
  saida.aceitaErrado = Object.fromEntries(LIMITES.map(L => [L, pct(outros, x => x < L)]));
  return saida;
}

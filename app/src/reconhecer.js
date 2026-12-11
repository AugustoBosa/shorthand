// reconhece o que foi desenhado: compara com cada sinal e palavra conhecidos e devolve os mais parecidos
import { comparar } from "./correcao.js";
import { tabelas, tracar, tracarSinal } from "./motor/index.js";
import { itensDa } from "./sessao.js";

const NS = "http://www.w3.org/2000/svg";
const PESO_TAMANHO = 0.1; // sinais soltos só diferem no tamanho (N × M, T × D, K × G): peso pequeno, só desempata

// pontos do modelo, traço a traço, na ordem de escrita; pontinhos (marcas) ficam de fora. Precisa do DOM.
export function linhasDe(m) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("style", "position:absolute;width:0;height:0;visibility:hidden");
  document.body.append(svg);
  const linhas = [];
  for (const p of m.postos) for (const d of p.t) {
    const el = document.createElementNS(NS, "path");
    el.setAttribute("d", d);
    svg.append(el);
    const total = el.getTotalLength();
    if (total < 3) continue;
    linhas.push(Array.from({ length: 21 }, (_, i) => {
      const q = el.getPointAtLength((total * i) / 20);
      return [q.x * p.s + p.dx, q.y * p.s + p.dy];
    }));
  }
  svg.remove();
  return linhas;
}

export const comprimento = linhas => linhas.reduce((s, l) => s + l.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0), 0);

// toques e pontinhos do dedo não são traço
export const semPontos = tracos => tracos.filter(t => comprimento([t]) >= 8);

// candidatos: { nome, sinal?: true, montado, linhas, comp }; ordenados do mais parecido ao menos
export function reconhecer(tracos, candidatos) {
  const d = semPontos(tracos);
  if (!d.length) return [];
  const tam = comprimento(d);
  return candidatos
    .map(c => {
      const { distancia } = comparar(d, c.linhas);
      return { ...c, distancia, nota: distancia + (c.sinal ? PESO_TAMANHO * Math.abs(Math.log(tam / c.comp)) : 0) };
    })
    .sort((a, b) => a.nota - b.nota);
}

// onde pôr o traçado limpo para cobrir o desenho: escala pela maior dimensão do modelo e centra
export function encaixar([x0, y0, x1, y1], tracos) {
  const pts = semPontos(tracos).flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const [ux0, ux1, uy0, uy1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [lm, am] = [x1 - x0, y1 - y0], s = (lm >= am ? (ux1 - ux0) / lm : (uy1 - uy0) / am) || 1;
  const tx = (ux0 + ux1) / 2 - s * ((x0 + x1) / 2), ty = (uy0 + uy1) / 2 - s * ((y0 + y1) / 2);
  return `translate(${+tx.toFixed(2)} ${+ty.toFixed(2)}) scale(${+s.toFixed(4)})`;
}

// ---- candidatos prontos (só no navegador): guardados para não refazer ----
const guardados = new Map();
const guardar = (chave, fazer) => {
  if (!guardados.has(chave)) guardados.set(chave, fazer());
  return guardados.get(chave);
};
const candidato = (nome, montado, sinal) => {
  if (!montado) return null;
  const linhas = linhasDe(montado);
  return linhas.length ? { nome, sinal, montado, linhas, comp: comprimento(linhas) } : null;
};

export const candidatoSinal = nome => guardar(`s:${nome}`, () => candidato(nome, tracarSinal("gregg", nome).montado, true));
export const candidatoPalavra = (item, sistema = "gregg") => guardar(`p:${item.palavra}:${item.cap ?? ""}`, () => candidato(item.palavra, tracar(sistema, item).montado, false));
export const todosSinais = () => tabelas.gregg.flatMap(g => g[2]).map(s => candidatoSinal(s[0])).filter(Boolean);
export const palavrasDas = (licoes, sistema) => licoes.flatMap(itensDa).map(i => candidatoPalavra(i, sistema)).filter(Boolean);

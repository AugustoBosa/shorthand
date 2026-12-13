import { qOuvir, qLetras, qArmadilha, qSons, armadilhaDo } from "./fonetica/questoes.js";
import { SONS } from "./fonetica/sons.js";
import { embaralhar } from "./util.js";

// Passos de um módulo (spec, seção 3.1). Módulo "som": guia → ver → distinguir → aplicar (meta) → ritmo.
// Fase 3 acrescenta os passos de "sinal", "par" e "regra" (montar, escrever) aqui mesmo.
export const PASSOS = ["guia", "ver", "distinguir", "aplicar", "ritmo"];
export const PASSO_META = "aplicar";
export const META = 0.8;
const TAMANHO = { ver: 5, distinguir: 7, aplicar: 6, ritmo: 8 };

const escolha = (p, rng) => ({ tipo: "escolha", ...p, opcoes: embaralhar(p.opcoes, rng) });
// "que som é?" só entre o som e outro (o par, se houver)
const ouvirEntre = (id, outra, rng) => ({ ...qOuvir(id, rng), opcoes: embaralhar([id, outra], rng) });
const ouvir2 = (id, rng) => { const q = qOuvir(id, rng); return ouvirEntre(id, SONS[id].par ?? q.opcoes.find(o => o !== id), rng); };

// geradores: cada um devolve uma questão nova (ou null quando o som não rende aquele tipo)
function geradores(m, passo, rng) {
  const sons = m.sons ?? [], ps = m.perguntas ?? [], ex = m.exemplos ?? [];
  const arm = [...(m.armadilhas ?? []), ...sons.map(armadilhaDo)].filter((x, i, a) => x && a.indexOf(x) === i);
  const comoSoa = () => embaralhar(ex, rng).map(w => qSons(w, rng)).find(Boolean) ?? null;
  if (passo === "ver") return [...sons.map(id => () => ouvir2(id, rng)), ...ps.slice(0, 2).map(p => () => escolha(p, rng))];
  if (passo === "distinguir") return [...sons.map(id => () => qOuvir(id, rng)), ...arm.map(l => () => qArmadilha(l, rng)), ...ps.map(p => () => escolha(p, rng))];
  if (passo === "aplicar") return [comoSoa, ...sons.map(id => () => qLetras(id, rng)), ...ps.slice(2).map(p => () => escolha(p, rng))];
  if (passo === "ritmo") return [...geradores(m, "distinguir", rng), ...geradores(m, "aplicar", rng)];
  return [];
}
// roda os geradores em ordem até ter n questões (desiste depois de 30 nulos seguidos)
function colher(gs, n) {
  const qs = [];
  for (let k = 0, nulos = 0; qs.length < n && gs.length && nulos < 30; k++) {
    const q = gs[k % gs.length]();
    if (q) { qs.push(q); nulos = 0; } else nulos++;
  }
  return qs;
}

export function montarPasso(m, passo, { rng = Math.random, reforco = [], limiteMs = null } = {}) {
  const n = TAMANHO[passo];
  if (!n) return []; // guia não tem questões
  let qs = colher(geradores(m, passo, rng), n);
  if (qs.length < n) qs = [...qs, ...colher(geradores(m, "distinguir", rng), n - qs.length)]; // som sem "como soa" nem "letras" (a, i, u)
  if (passo === "ritmo") return embaralhar(qs, rng).map(q => ({ ...q, limiteMs }));
  const extra = reforco.filter(id => SONS[id]).slice(0, 2).map(id => ({ ...(passo === "ver" ? ouvir2(id, rng) : qOuvir(id, rng)), reforco: true }));
  return [...qs, ...extra];
}

// desafio: 1 de distinguir e 1 de aplicar por módulo, embaralhadas, até 12, com tempo
export const montarDesafioUnidade = (u, { rng = Math.random, limiteMs = null } = {}) =>
  embaralhar(u.modulos.flatMap(m => [...colher(geradores(m, "distinguir", rng), 1), ...colher(geradores(m, "aplicar", rng), 1)]), rng)
    .slice(0, 12).map(q => ({ ...q, limiteMs }));

// nivelamento: 2 questões de cada módulo; acertar as duas marca o módulo como feito
export const montarNivelamento = (u, rng = Math.random) =>
  u.modulos.flatMap(m => colher(geradores(m, "distinguir", rng), 2).map(q => ({ ...q, modulo: m.id })));

// reforço de um par confundido: só os dois sons como opção, 4 de cada
export const montarReforco = ([a, b], rng = Math.random) =>
  embaralhar([a, a, a, a, b, b, b, b].map(id => ouvirEntre(id, id === a ? b : a, rng)), rng);

// praticar meus erros: os sons fracos, ouvir e letras
export const montarPraticar = (conceitos, rng = Math.random) =>
  conceitos.filter(id => SONS[id]).slice(0, 5).flatMap(id => [qOuvir(id, rng), qLetras(id, rng) ?? qOuvir(id, rng)]);

// acertos na 1ª tentativa, sem os itens fáceis que a Rodada põe depois de 2 erros e sem o reforço de outros módulos
export const taxa = resultados => { const r = resultados.filter(x => !x.q.facil && !x.q.reforco); return r.length ? r.filter(x => x.certo).length / r.length : 1; };

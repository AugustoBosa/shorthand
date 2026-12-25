import { qOuvir, qLetras, qArmadilha, qSons, armadilhaDo } from "./fonetica/questoes.js";
import { SONS } from "./fonetica/sons.js";
import { embaralhar } from "./util.js";
import { perguntaSinal, perguntaParear, perguntaPalavra } from "./sessao.js";
import { palavrasCom } from "./palavras.js";
import { REGRAS } from "./regras.js";
import { contexto } from "./curso.js";
import { G } from "./variantes.js";

// Passos de um módulo (spec, seção 3.1). Módulo "som": guia → ver → distinguir → aplicar (meta) → ritmo.
// Fase 3 acrescenta os passos de "sinal", "par" e "regra" (montar, escrever) aqui mesmo.
export const PASSOS = ["guia", "ver", "distinguir", "aplicar", "ritmo"];
export const PASSO_META = "aplicar";
export const PASSOS_DE = {
  som: PASSOS,
  sinal: ["guia", "ver", "distinguir", "montar", "escrever", "ritmo"],
  par: ["guia", "distinguir", "montar", "escrever", "ritmo"],
  regra: ["guia", "ver", "distinguir", "escrever", "ritmo"],
};
export const passosDe = m => PASSOS_DE[m.tipo] ?? PASSOS;
export const passoMeta = m => (m.tipo === "som" || !PASSOS_DE[m.tipo] ? PASSO_META : "escrever");
export const META = 0.8;
const TAMANHO = { ver: 5, distinguir: 7, aplicar: 6, montar: 6, escrever: 6, ritmo: 8 };

const escolha = (p, rng) => ({ tipo: "escolha", ...p, opcoes: embaralhar(p.opcoes, rng) });
// "que som é?" só entre o som e outro (o par, se houver)
const ouvirEntre = (id, outra, rng) => ({ ...qOuvir(id, rng), opcoes: embaralhar([id, outra], rng) });
const ouvir2 = (id, rng) => { const q = qOuvir(id, rng); return ouvirEntre(id, SONS[id].par ?? q.opcoes.find(o => o !== id), rng); };

// Gregg: sinal sozinho → palavra curta. Palavras só com sinais já ensinados (palavras.js)
// exemplos da guia (palavra traçada e animada): os primeiros itens do módulo, ou as palavras mais curtas que ele usa
export function exemplosDe(m, n = 2) {
  const { ensinados, cap, foco, regras, ensina } = contexto(m);
  if (m.itens) return m.itens.slice(0, n).map(({ palavra, abrev, base }) => ({ palavra, ...(abrev && { abrev }), ...(base && { base }), cap, estrito: true }));
  return palavrasCom(ensinados, cap, { foco: ensina ? [] : foco, regras, so: ensina, max: n }).map(palavra => ({ palavra, cap, estrito: true }));
}

function geradoresGregg(m, passo, rng) {
  const { ensinados, cap, foco, regras, ensina } = contexto(m);
  // distratores só do que já foi apresentado; com 1 sinal só, não há o que distinguir (a questão fica de fora)
  const saber = ensinados, umSo = saber.length < 2;
  // itens explícitos (frases, números, iniciais, pontuação) são o conteúdo do módulo e as opções do ler
  const ws = m.itens ? m.itens.map(i => i.palavra) : palavrasCom(ensinados, cap, { foco: ensina ? [] : foco, regras, so: ensina });
  const pool = m.itens ? ws : palavrasCom(ensinados, cap, { regras });
  // item de abreviatura leva `abrev` e `base` para o tracar (abreviatura é forma própria, fora do motor por capítulo)
  const item = () => { if (!ws.length) return null; const k = Math.floor(rng() * ws.length), { abrev, base } = m.itens?.[k] ?? {}; return { palavra: ws[k], ...(abrev && { abrev }), ...(base && { base }), cap, estrito: true }; };
  const comItem = fazer => () => { const it = item(); return it && fazer(it); };
  const ps = (m.perguntas ?? []).map(p => () => escolha(p, rng));
  const modo = () => (rng() < 0.5 ? "nome" : "desenho");
  const ver = s => () => { if (umSo) return null; const q = perguntaSinal(s, modo(), saber, rng); return { ...q, opcoes: embaralhar([s, q.opcoes.find(o => o !== s && ensinados.includes(o)) ?? q.opcoes.find(o => o !== s)], rng) }; };
  const reconhecer = s => () => (umSo ? null : perguntaSinal(s, modo(), saber, rng));
  const ler = comItem(it => (pool.length >= 2 ? perguntaPalavra(it, "ler", pool, ensinados, rng) : null));
  const montar = comItem(it => { const q = perguntaPalavra(it, "montar", pool, ensinados, rng); return q.pecas ? q : null; });
  const tela = comItem(it => { const q = perguntaPalavra(it, "tela", pool, ensinados, rng); return q.pecas ? q : null; });
  // regra do motor: a forma com e sem a regra (a nasal é só de grafia e não entra)
  const regra = ensina && REGRAS[ensina]?.motor !== false ? comItem(it => ({ tipo: "regra", item: { ...it, cap: REGRAS[ensina].cap }, ordem: embaralhar([0, 1], rng) })) : null;
  // pontuação (¶, —) não se digita: sem letra nem algarismo, o item fica fora do digitar
  const digitar = comItem(it => (/[\p{L}\d]/u.test(it.palavra) ? { tipo: "digitar", item: it } : null));
  // em movimento, contornar vira "que sinal é este?": precisa das opções
  // sem palavra: escrever o próprio sinal
  const desenhar = s => () => { const q = perguntaPalavra({ palavra: s, sinais: [s], cap, estrito: true }, "tela", [], ensinados, rng); return q.pecas ? q : null; };
  const contornar = s => () => (umSo ? null : { ...perguntaSinal(s, "nome", saber, rng), tipo: "contornar" });
  const parear = () => (foco.length && saber.length >= 4 ? perguntaParear(foco, saber, rng) : null);
  // formatos dos treinos (variantes.js) com as palavras do módulo; sem palavras bastantes, ficam de fora
  const n = { modulo: m, ensinados, cap, regras, palavras: ws }, varia = (...nomes) => (m.itens || ws.length < 6 ? [] : nomes.map(x => () => G[x](n, rng)));
  if (passo === "ver") return [...foco.map(ver), ...ps.slice(0, 2)];
  if (passo === "distinguir") return [...foco.map(reconhecer), parear, ler, ...(regra ? [regra] : []), ...varia("paresMinimos", "erroPlantado"), ...ps];
  if (passo === "montar") return [...foco.map(contornar), montar, ...varia("reordenar")];
  if (passo === "escrever") return [tela, digitar, tela, ...(ws.length ? [] : [...foco.map(desenhar), ...foco.map(reconhecer), ...ps])];
  if (passo === "ritmo") return [...foco.map(reconhecer), ler, montar, ...(regra ? [regra] : []), ...varia("flash"), ...ps];
  return [];
}

// geradores: cada um devolve uma questão nova (ou null quando o som não rende aquele tipo)
function geradores(m, passo, rng) {
  if (m.tipo !== "som") return geradoresGregg(m, passo, rng);
  const sons = m.sons ?? [], ps = m.perguntas ?? [], ex = m.exemplos ?? [];
  const arm = [...(m.armadilhas ?? []), ...sons.map(armadilhaDo)].filter((x, i, a) => x && a.indexOf(x) === i);
  const comoSoa = () => embaralhar(ex, rng).map(w => qSons(w, rng)).find(Boolean) ?? null;
  if (passo === "ver") return [...sons.map(id => () => ouvir2(id, rng)), ...ps.slice(0, sons.length ? 2 : 5).map(p => () => escolha(p, rng))];
  if (passo === "distinguir") return [...sons.map(id => () => qOuvir(id, rng)), ...arm.map(l => () => qArmadilha(l, rng)), ...ps.map(p => () => escolha(p, rng))];
  if (passo === "aplicar") return [comoSoa, ...sons.map(id => () => qLetras(id, rng)), ...ps.slice(2).map(p => () => escolha(p, rng))];
  if (passo === "ritmo") return [...geradores(m, "distinguir", rng), ...geradores(m, "aplicar", rng)];
  return [];
}
// roda os geradores em ordem até ter n questões (desiste depois de 30 nulos seguidos)
// vistas: chaves já usadas no módulo (passos anteriores); a mesma pergunta não volta. Sem material, o passo fica curto
const chave = q => JSON.stringify([q.tipo, q.sinal, q.modo, q.variante, q.item?.palavra, q.pergunta, q.sinais, q.tipo === "som" && [q.modo, q.sons, q.alvo, q.palavra, q.ex]]);
function colher(gs, n, vistas = new Set()) {
  const qs = [];
  for (let k = 0, nulos = 0; qs.length < n && gs.length && nulos < 30; k++) {
    const q = gs[k % gs.length](), c = q && chave(q);
    if (q && !vistas.has(c)) { vistas.add(c); qs.push(q); nulos = 0; } else nulos++;
  }
  return qs;
}

// o módulo inteiro de uma vez: nenhuma pergunta se repete entre os passos; passo que ficou sem questão sai
export function montarModulo(m, opts = {}) {
  const vistas = new Set(), questoes = {};
  for (const passo of passosDe(m).slice(1)) questoes[passo] = montarPasso(m, passo, { ...opts, vistas });
  return { passos: passosDe(m).filter(p => p === "guia" || questoes[p].length), questoes };
}

export function montarPasso(m, passo, { rng = Math.random, reforco = [], limiteMs = null, vistas = new Set() } = {}) {
  const n = TAMANHO[passo];
  if (!n) return []; // guia não tem questões
  let qs = colher(geradores(m, passo, rng), n, vistas);
  if (qs.length < (m.tipo === "som" && passo !== "ver" ? n : 3)) qs = [...qs, ...colher(geradores(m, "distinguir", rng), n - qs.length, vistas)]; // som sem "como soa" nem "letras" (a, i, u)
  if (!qs.length) return []; // passo sem material: o reforço não o sustenta sozinho
  if (passo === "ritmo") return embaralhar(qs, rng).map(q => ({ ...q, limiteMs }));
  const ens = m.tipo !== "som" ? contexto(m).ensinados : [];
  const extra = reforco.filter(id => SONS[id] || ens.includes(id)).slice(0, 2).map(id =>
    SONS[id] ? (passo === "ver" ? ouvir2(id, rng) : qOuvir(id, rng))
    : ens.includes(id) ? perguntaSinal(id, "nome", ens, rng)
    : null).filter(q => q && !vistas.has(chave(q)) && vistas.add(chave(q))).map(q => ({ ...q, reforco: true }));
  return [...qs, ...extra];
}

// desafio: 1 de distinguir e 1 de aplicar por módulo, embaralhadas, até 12, com tempo
export const montarDesafioUnidade = (u, { rng = Math.random, limiteMs = null } = {}) =>
  embaralhar(u.modulos.flatMap(m => [...colher(geradores(m, "distinguir", rng), 1), ...colher(geradores(m, passoMeta(m), rng), 1)]), rng)
    .slice(0, 12).map(q => ({ ...q, limiteMs }));

// nivelamento: 2 questões de cada módulo nos sons, 1 no Gregg (unidades longas); acertar marca o módulo como feito
export const montarNivelamento = (u, rng = Math.random) =>
  u.modulos.flatMap(m => colher(geradores(m, "distinguir", rng), u.opcional ? 2 : 1).map(q => ({ ...q, modulo: m.id })));

// reforço de um par confundido: só os dois sons como opção, 4 de cada
export const montarReforco = ([a, b], rng = Math.random) =>
  embaralhar([a, a, a, a, b, b, b, b].map(id => SONS[id]
    ? ouvirEntre(id, id === a ? b : a, rng)
    : { tipo: "sinal", sinal: id, modo: rng() < 0.5 ? "nome" : "desenho", opcoes: embaralhar([a, b], rng) }), rng);

// acertos na 1ª tentativa, sem os itens fáceis que a Rodada põe depois de 2 erros e sem o reforço de outros módulos
export const taxa = resultados => { const r = resultados.filter(x => !x.q.facil && !x.q.reforco); return r.length ? r.filter(x => x.certo).length / r.length : 1; };

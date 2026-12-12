import { SONS, ARMADILHAS, SINAL_SOM, sinalDoSom, simbolo } from "./sons.js";

// quem lê letra a letra: o som "óbvio" de cada letra (h não tem som)
const NAIVO = { c: "k", q: "k", ç: "s", w: "v", y: "i", e: "ê", o: "ô", h: null };
// fonemas() devolve e/o neutros (sem saber se é aberto) e I tônico: valem como /e/ /o/ /i/
const NEUTRO = { e: "ê", o: "ô", I: "i" };
const ingenuo = c => (c in NAIVO ? NAIVO[c] : SONS[c] ? c : undefined);
import { fonemas } from "../motor/fala.js";
import { embaralhar } from "../util.js";

// Questões de som. Formato: { tipo: "som", modo, sons: [ids que a resposta errada culpa], bonus: [ids creditados ao acertar], ... }
const sorteia = (a, rng) => a[Math.floor(rng() * a.length)];
const chave = gr => `${gr.letras}|${gr.quando}`;
const texto = gr => (gr.quando ? `${gr.letras} (${gr.quando})` : gr.letras);

// distratores do som: o par primeiro (p↔b, s↔z…), depois outros do mesmo grupo
const parecidos = (id, rng, n = 3) => {
  const { par, grupo } = SONS[id];
  const outros = Object.keys(SONS).filter(x => x !== id && x !== par && x !== "ks");
  const resto = [...embaralhar(outros.filter(x => SONS[x].grupo === grupo), rng), ...embaralhar(outros.filter(x => SONS[x].grupo !== grupo), rng)];
  return [...(par ? [par] : []), ...resto].slice(0, n);
};

// ouve a palavra e diz o som das letras em destaque
export function qOuvir(id, rng) {
  const gr = sorteia(SONS[id].grafias, rng);
  return { tipo: "som", modo: "som", sons: [id], resposta: id, ex: gr.ex, letras: gr.letras, opcoes: embaralhar([id, ...parecidos(id, rng)], rng) };
}

// ouve a palavra e diz qual sinal escreve o som (só sons com um sinal só entre os já ensinados)
export function qSinal(id, saber, rng) {
  const certo = sinalDoSom(id, saber)[0];
  if (!certo) return null;
  const outros = embaralhar(saber.filter(s => SINAL_SOM[s]?.length === 1 && SINAL_SOM[s][0] !== id), rng);
  const dis = [...outros.filter(s => SONS[SINAL_SOM[s][0]].par === id || SONS[id].par === SINAL_SOM[s][0]), ...outros].filter((s, i, a) => a.indexOf(s) === i).slice(0, 3);
  if (dis.length < 2) return null;
  const gr = sorteia(SONS[id].grafias, rng);
  return { tipo: "som", modo: "sinal", sons: [id], resposta: certo, ex: gr.ex, letras: gr.letras, opcoes: embaralhar([certo, ...dis], rng) };
}

// marca todas as formas de escrever um som (a mesma letra pode valer para outro som)
export function qLetras(id, rng) {
  const certas = SONS[id].grafias;
  if (certas.length < 2) return null;
  const mostra = embaralhar(certas, rng).slice(0, 4);
  const donas = new Set(certas.map(chave));
  const outras = embaralhar(Object.entries(SONS).filter(([x]) => x !== id && SONS[x].grupo === SONS[id].grupo).flatMap(([, s]) => s.grafias).filter(gr => !donas.has(chave(gr))), rng);
  const erradas = outras.filter((gr, i) => outras.findIndex(o => chave(o) === chave(gr)) === i).slice(0, 2);
  return { tipo: "som", modo: "letras", sons: [id], alvo: id, resposta: mostra.map(texto).sort(), opcoes: embaralhar([...mostra, ...erradas].map(texto), rng) };
}

// uma letra, vários sons: "que som tem o x em táxi?"
export function qArmadilha(letra, rng) {
  const a = ARMADILHAS.find(x => x.letra === letra && x.casos.length > 1);
  if (!a) return null;
  const caso = sorteia(a.casos, rng);
  const nome = c => c.sons.map(simbolo).join(" + ");
  const opcoes = a.casos.map(nome);
  if (opcoes.length < 3) opcoes.push(simbolo(sorteia(Object.keys(SONS).filter(x => !a.casos.some(c => c.sons.includes(x)) && SONS[x].grupo === SONS[caso.sons[0]].grupo), rng)));
  return { tipo: "som", modo: "armadilha", sons: caso.sons.filter(x => SONS[x]), resposta: nome(caso), ex: caso.ex, letras: letra, opcoes: embaralhar(opcoes, rng) };
}

// palavra → sequência de sons, contra a leitura letra a letra. null se a palavra é sem graça (som = letra)
export function qSons(palavra, rng) {
  const ids = fonemas(palavra).map(x => NEUTRO[x] ?? x);
  const certa = ids.map(simbolo).join(" ");
  const lidas = [...palavra.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()].map(ingenuo).filter(Boolean);
  if (lidas.join() === ids.join()) return null;
  const letras = lidas.map(simbolo).join(" ");
  const k = ids.findIndex(x => SONS[x]?.par);
  const trocada = ids.map((x, i) => (i === k ? SONS[x].par : x)).map(simbolo).join(" ");
  const sem = ids.filter((_, i) => i !== ids.length - 1).map(simbolo).join(" ");
  const terceira = [k >= 0 ? trocada : sem, sem].find(x => x !== certa && x !== letras); // rato: trocar o RR dá a leitura letra a letra
  const opcoes = [...new Set([certa, letras, terceira].filter(Boolean))];
  return opcoes.length < 3 ? null : { tipo: "som", modo: "sons", sons: [], bonus: ids.filter(x => SONS[x]), palavra, resposta: certa, opcoes: embaralhar(opcoes, rng) };
}

// a letra-armadilha do som: a própria letra (s para S) antes de qualquer outra que também o faça
export const armadilhaDo = id => {
  const as = ARMADILHAS.filter(a => a.casos.length > 1 && a.casos.some(c => c.sons.includes(id)));
  return (as.find(a => a.letra === SONS[id].simbolo.toLowerCase()) ?? as[0])?.letra;
};

// o que uma etapa cobra de som: o 1º sinal novo (ouvir → sinal) e, se a lição pede, as formas de escrever um som dela;
// sem som pedido, "como esta palavra soa?" com uma palavra da etapa
export function questoesDeSom({ novos, saber, sons = [], etapa = 0, palavras = [], rng }) {
  const unico = novos.find(n => SINAL_SOM[n]?.length === 1);
  const id = unico && SINAL_SOM[unico][0];
  const primeira = id ? (qSinal(id, saber, rng) ?? qOuvir(id, rng)) : null;
  const alvo = sons.length ? sons[etapa % sons.length] : null;
  const segunda = alvo ? (rng() < 0.5 ? qLetras(alvo, rng) ?? qArmadilha(armadilhaDo(alvo), rng) : qArmadilha(armadilhaDo(alvo), rng) ?? qLetras(alvo, rng))
    : embaralhar(palavras, rng).slice(0, 8).map(w => qSons(w, rng)).find(Boolean) ?? null;
  return [primeira, segunda].filter(Boolean);
}

import { liberada } from "./progresso.js";
import { tracar } from "./motor/index.js";

// cap: capítulo do Harter da lição; o motor Gregg só aplica as regras até ele
export const itensDa = licao => licao.palavras.map(p => ({ ...(typeof p === "string" ? { palavra: p } : p), ...(licao.cap && { cap: licao.cap }) }));

export function embaralhar(lista, rng = Math.random) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// pares que se confundem: o distrator preferido de cada sinal
const PARES = [["K", "G"], ["R", "L"], ["N", "M"], ["T", "D"], ["P", "B"], ["F", "V"], ["X (som de ch)", "J"], ["S (esquerdo)", "S (vírgula)"], ["A", "Ê"], ["Ê", "É"], ["O", "U"]];

// banco de peças do "montar": os sinais certos (com repetição) + distratores dos já ensinados, confundíveis primeiro
export function pecasDe(certos, aprendidos, rng = Math.random, extras = 3) {
  const parecidos = [...new Set(certos.flatMap(c => PARES.filter(p => p.includes(c)).map(p => p.find(x => x !== c))))];
  const livres = x => aprendidos.includes(x) && !certos.includes(x);
  const dis = [...embaralhar(parecidos.filter(livres), rng), ...embaralhar(aprendidos.filter(x => livres(x) && !parecidos.includes(x)), rng)].slice(0, extras);
  return embaralhar([...certos, ...dis], rng).map((nome, id) => ({ id, nome }));
}

// questões pares = ler (sinal → palavra); ímpares alternam tela, montar e papel; distratores vêm desta lição e das anteriores
// pecas: banco do "montar", presente em toda questão de escrita (o modo "em movimento" troca tela/papel por montar)
const ESCRITA = ["tela", "montar", "papel"];
const questoes = (trilha, itens, pool, aprendidos, rng) => itens.map((item, k) => {
  if (k % 2 === 0) return { tipo: "ler", item, opcoes: embaralhar([item.palavra, ...embaralhar(pool.filter(w => w !== item.palavra), rng).slice(0, 3)], rng) };
  const rotulos = tracar(trilha.id, item).rotulos;
  return { tipo: ESCRITA[((k - 1) / 2) % 3], item, pecas: rotulos.length ? pecasDe(rotulos, aprendidos, rng) : null };
});
const ensinados = (trilha, ate) => trilha.licoes.slice(0, ate).flatMap(l => l.sinaisNovos);

export function montarSessao(trilha, indice, rng = Math.random, total = 10) {
  const itens = itensDa(trilha.licoes[indice]);
  const pool = trilha.licoes.slice(0, indice + 1).flatMap(itensDa).map(i => i.palavra);
  const ordem = [];
  while (ordem.length < total) ordem.push(...embaralhar(itens, rng));
  return questoes(trilha, ordem.slice(0, total), pool, ensinados(trilha, indice + 1), rng);
}

// revisão: as palavras pendentes, na ordem dada; distratores vêm da trilha toda
// ditado: palavras das lições já liberadas, sem repetir (pode vir menos que n)
export const palavrasDoDitado = (trilha, progresso, n = 10, rng = Math.random) =>
  embaralhar(trilha.licoes.filter((_, i) => liberada(trilha, progresso, i)).flatMap(itensDa), rng).slice(0, n);

export const revisaveis = (trilha, palavras) => palavras.map(w => trilha.licoes.flatMap(itensDa).find(i => i.palavra === w)).filter(Boolean);

export function montarRevisao(trilha, palavras, rng = Math.random, total = 10) {
  const todos = trilha.licoes.flatMap(itensDa);
  const itens = revisaveis(trilha, palavras).slice(0, total);
  return questoes(trilha, itens, todos.map(i => i.palavra), ensinados(trilha), rng);
}

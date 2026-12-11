import { liberada } from "./progresso.js";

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

// questões pares = ler (sinal → palavra); ímpares alternam tela e papel; distratores vêm desta lição e das anteriores
const questoes = (itens, pool, rng) => itens.map((item, k) => k % 2 === 0
  ? { tipo: "ler", item, opcoes: embaralhar([item.palavra, ...embaralhar(pool.filter(w => w !== item.palavra), rng).slice(0, 3)], rng) }
  : { tipo: k % 4 === 1 ? "tela" : "papel", item });

export function montarSessao(trilha, indice, rng = Math.random, total = 10) {
  const itens = itensDa(trilha.licoes[indice]);
  const pool = trilha.licoes.slice(0, indice + 1).flatMap(itensDa).map(i => i.palavra);
  const ordem = [];
  while (ordem.length < total) ordem.push(...embaralhar(itens, rng));
  return questoes(ordem.slice(0, total), pool, rng);
}

// revisão: as palavras pendentes, na ordem dada; distratores vêm da trilha toda
// ditado: palavras das lições já liberadas, sem repetir (pode vir menos que n)
export const palavrasDoDitado = (trilha, progresso, n = 10, rng = Math.random) =>
  embaralhar(trilha.licoes.filter((_, i) => liberada(trilha, progresso, i)).flatMap(itensDa), rng).slice(0, n);

export const revisaveis = (trilha, palavras) => palavras.map(w => trilha.licoes.flatMap(itensDa).find(i => i.palavra === w)).filter(Boolean);

export function montarRevisao(trilha, palavras, rng = Math.random, total = 10) {
  const todos = trilha.licoes.flatMap(itensDa);
  const itens = revisaveis(trilha, palavras).slice(0, total);
  return questoes(itens, todos.map(i => i.palavra), rng);
}

// perguntas dos exercícios do curso (sinal, parear, palavra) e o banco de peças do "montar"
import { tracar } from "./motor/index.js";
import { embaralhar } from "./util.js";

export { embaralhar };

// pares que se confundem: o distrator preferido de cada sinal
const PARES = [["K", "G"], ["R", "L"], ["N", "M"], ["T", "D"], ["P", "B"], ["F", "V"], ["X (som de ch)", "J"], ["S (esquerdo)", "S (vírgula)"], ["A", "Ê"], ["Ê", "É"], ["O", "U"]];

// banco de peças do "montar": os sinais certos (com repetição) + distratores dos já ensinados, confundíveis primeiro
export function pecasDe(certos, aprendidos, rng = Math.random, extras = 3) {
  const parecidos = [...new Set(certos.flatMap(c => PARES.filter(p => p.includes(c)).map(p => p.find(x => x !== c))))];
  const livres = x => aprendidos.includes(x) && !certos.includes(x);
  const dis = [...embaralhar(parecidos.filter(livres), rng), ...embaralhar(aprendidos.filter(x => livres(x) && !parecidos.includes(x)), rng)].slice(0, extras);
  return embaralhar([...certos, ...dis], rng).map((nome, id) => ({ id, nome }));
}

// uma questão: ler (sinal → palavra), montar, tela ou papel; distratores vêm desta lição e das anteriores
// pecas: banco do "montar", presente em toda questão de escrita (o modo "em movimento" troca tela/papel por montar)
// número, frase, inicial ou palavra
const forma = w => /\d/.test(w) ? "numero" : /[\s-]/.test(w) ? "frase" : /^\p{L}\.$/u.test(w) ? "inicial" : "palavra";
// quanto duas palavras se parecem: letras iguais no começo e no fim, menos a diferença de tamanho
export const semelhanca = (a, b) => {
  let i = 0, j = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  while (j < a.length - i && j < b.length - i && a.at(-1 - j) === b.at(-1 - j)) j++;
  return 2 * i + j - Math.abs(a.length - b.length);
};
let alterna = 0; // montar alterna entre só o desenho e desenho + som
export const perguntaPalavra = (item, tipo, pool, aprendidos, rng) => {
  if (tipo === "ler") {
    // alternativas da mesma forma (número com número, frase com frase) confundem de verdade
    // e, dentro da mesma forma, as mais parecidas (tamanho, começo e fim) primeiro: sorteia, depois ordena sem trocar a ordem dos empates
    // opção com a mesma forma escrita (a, à, há) não é distrator: teria duas respostas certas
    const forma1 = w => item.abrev ? w : tracar("gregg", { palavra: w, cap: item.cap, estrito: item.estrito }).rotulos.join(" ");
    const outras = embaralhar([...new Set(pool.filter(w => w !== item.palavra && (item.abrev || forma1(w) !== forma1(item.palavra))))], rng);
    const iguais = outras.filter(w => forma(w) === forma(item.palavra)).sort((a, b) => semelhanca(item.palavra, b) - semelhanca(item.palavra, a));
    return { tipo, item, opcoes: embaralhar([item.palavra, ...[...iguais, ...outras.filter(w => !iguais.includes(w))].slice(0, 3)], rng) };
  }
  const rotulos = tracar("gregg", item).rotulos;
  return { tipo, item, pecas: rotulos.length ? pecasDe(rotulos, aprendidos, rng) : null, comSom: alterna++ % 2 === 1 };
};
// sinal isolado: reconhecer o nome pelo desenho ou o desenho pelo nome; distratores parecidos primeiro
export const perguntaSinal = (sinal, modo, saber, rng) => {
  const parecidos = PARES.filter(p => p.includes(sinal)).map(p => p.find(x => x !== sinal));
  const outros = saber.filter(x => x !== sinal && !parecidos.includes(x));
  const dis = [...embaralhar(parecidos.filter(x => saber.includes(x)), rng), ...embaralhar(outros, rng)].slice(0, 3);
  return { tipo: "sinal", sinal, modo, opcoes: embaralhar([sinal, ...dis], rng) };
};
// parear: os sinais novos + parecidos/conhecidos até 4, nomes em outra ordem
export const perguntaParear = (novos, saber, rng) => {
  const extras = embaralhar(saber.filter(x => !novos.includes(x)), rng);
  const sinais = embaralhar([...novos, ...extras].slice(0, Math.max(4, novos.length)), rng);
  return { tipo: "parear", sinais, nomes: embaralhar(sinais, rng) };
};

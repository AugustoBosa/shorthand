import { motorMaron } from "./maron.js";
import { escreverGregg, motorGregg } from "./gregg.js";
import { montar } from "./montar.js";
import { escrita } from "./escrita.js";
import { maron, gregg } from "./sinais.js";
import fichas from "./fichas.json";

export const tabelas = { maron, gregg };

export function tracar(sistema, item) {
  const e = sistema === "maron" ? motorMaron(item.palavra) : item.sinais ? escreverGregg(item.sinais) : motorGregg(item.palavra, { ate: item.cap });
  return { montado: montar(e), avisos: [...e.avisos], rotulos: e.itens.map(i => i.rotulo) };
}

// sinais soltos (nomes da tabela) ligados na ordem dada, como numa palavra
export const ligar = nomes => montar(escreverGregg(nomes));

export function tracarSinal(sistema, nome) {
  const tabela = tabelas[sistema];
  const sinal = tabela.flatMap(g => g[2]).find(s => s[0] === nome);
  const e = escrita(tabela);
  e.por(nome, "");
  return { montado: montar(e), dica: sinal?.[1] ?? "", ficha: fichas[sistema]?.[nome] ?? null };
}

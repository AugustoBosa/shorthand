import { motorMaron } from "./maron.js";
import { escreverGregg, motorGregg } from "./gregg.js";
import { abreviar } from "./abrev.js";
import { montar } from "./montar.js";
import { escrita } from "./escrita.js";
import { maron, gregg } from "./sinais.js";
import fichas from "./fichas.json";

export const tabelas = { maron, gregg };

// o motor é determinístico e caro; a sessão traça a mesma palavra várias vezes. Resultado é só leitura.
const tracados = new Map();
export function tracar(sistema, item) {
  const chave = JSON.stringify([sistema, item.palavra, item.cap, item.sinais, item.abrev, item.base]);
  if (tracados.has(chave)) return tracados.get(chave);
  const e = sistema === "maron" ? motorMaron(item.palavra) : item.abrev ? escreverGregg(abreviar(item)) : item.sinais ? escreverGregg(item.sinais) : motorGregg(item.palavra, { ate: item.cap });
  const r = { montado: montar(e), avisos: [...e.avisos], rotulos: e.itens.map(i => i.rotulo) };
  tracados.set(chave, r);
  return r;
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

import { motorMaron } from "./maron.js";
import { escreverGregg, motorGregg, sinaisGregg } from "./gregg.js";
import { abreviar } from "./abrev.js";
import { montar } from "./montar.js";
import { escrita } from "./escrita.js";
import { maron, gregg } from "./sinais.js";
import fichas from "./fichas.json";

export const tabelas = { maron, gregg };

// o motor é determinístico e caro; a sessão traça a mesma palavra várias vezes. Resultado é só leitura.
const tracados = new Map();
export function tracar(sistema, item) {
  const chave = JSON.stringify([sistema, item.palavra, item.cap, item.sinais, item.abrev, item.base, item.estrito]);
  if (tracados.has(chave)) return tracados.get(chave);
  const e = sistema === "maron" ? motorMaron(item.palavra) : item.abrev ? escreverGregg(abreviar(item)) : item.sinais ? escreverGregg(item.sinais) : motorGregg(item.palavra, { ate: item.cap, estrito: item.estrito });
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

// capítulo em que a forma de uma palavra encurta -> nome da regra (para a nota "mais à frente")
const ROMANO = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII"];
const REGRA_DO_CAP = { 3: "ganchos", 4: "S, prefixos e sufixos do cap. IV", 5: "vogais combinadas", 6: "consoantes combinadas", 7: "R dentro do círculo", 9: "terminações dos verbos",
  10: "prefixos unidos", 11: "prefixos desunidos", 12: "prefixos desunidos", 13: "omissão de vogais e consoantes", 14: "sufixos unidos", 15: "sufixos desunidos" };

// formas mais curtas que a palavra ganha em capítulos depois do da lição. A forma da lição vale; as outras também
// (quem já sabe a abreviação não erra). cap = capítulo em que cada forma nova aparece. Só palavras isoladas do Gregg.
const adiantadasCache = new Map();
export function adiantadas(sistema, item) {
  const vazio = { formas: [], nota: null };
  if (sistema !== "gregg" || !(item.cap >= 1) || item.sinais || item.abrev || !/^\p{L}+$/u.test(item.palavra)) return vazio;
  const chave = JSON.stringify([item.palavra, item.cap]);
  if (adiantadasCache.has(chave)) return adiantadasCache.get(chave);
  const ids = k => sinaisGregg(item.palavra, { ate: k }).ids.join("|");
  const base = tracar(sistema, item).rotulos.join("|");
  const vistas = new Set([ids(item.cap)]), formas = [];
  for (let k = item.cap + 1; k <= 18; k++) {
    const i = ids(k);
    if (vistas.has(i)) continue;
    vistas.add(i);
    const t = tracar(sistema, { ...item, cap: k });
    if (t.rotulos.join("|") !== base) formas.push({ cap: k, rotulos: t.rotulos, montado: t.montado });
  }
  const f = formas[0];
  const r = { formas, nota: f ? { cap: f.cap, romano: ROMANO[f.cap], regra: REGRA_DO_CAP[f.cap] ?? "outra regra" } : null };
  adiantadasCache.set(chave, r);
  return r;
}

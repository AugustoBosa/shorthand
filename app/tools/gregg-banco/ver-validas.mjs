// Lista as palavras válidas de uma lição (só para escolher à mão as comuns): node ver-validas.mjs <tracos.json> <índice da lição>
import { readFileSync } from "node:fs";
import trilha from "../../src/trilhas/gregg.json" with { type: "json" };
const [, , arq, idx] = process.argv, li = +idx, l = trilha.licoes[li];
const ens = new Set(trilha.licoes.slice(0, li + 1).flatMap(x => x.sinaisNovos));
const nucleo = new Set(trilha.licoes.flatMap(x => x.palavras.map(p => p.palavra ?? p)));
const out = Object.entries(JSON.parse(readFileSync(arq, "utf8"))).filter(([w, t]) => !nucleo.has(w) && t[l.cap] && t[l.cap][0].length >= 3 && t[l.cap][0].length <= 6 && t[l.cap][0].every(r => ens.has(r)) && !(l.cap < 3 && /o$/.test(w)) && (li === 0 || t[l.cap][0].some(r => l.sinaisNovos.includes(r)))).map(([w]) => w);
console.log(out.length); console.log(out.join(" "));

// Escolhe até 300 palavras por lição entre as candidatas já traçadas e grava src/trilhas/gregg-banco.json.
// Uso: node --import ./reg.mjs selecionar.mjs <tracos.json[,outro.json]> [especiais.json]
//   tracos.json: saída de tracar-palavras.mjs; candidatas.json: saída de formas.py; extras.txt: palavras a mais (uma por linha)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import trilha from "../../src/trilhas/gregg.json" with { type: "json" };
const ALVO = 300;
const [, , arqTracos, arqEspeciais] = process.argv;
const tracos = {};
for (const f of arqTracos.split(",")) for (const [w, o] of Object.entries(JSON.parse(readFileSync(f, "utf8")))) tracos[w] = { ...tracos[w], ...o };
const tipos = JSON.parse(readFileSync("candidatas.json", "utf8"));
const extras = existsSync("extras.txt") ? readFileSync("extras.txt", "utf8").split(/\r?\n/).filter(Boolean) : [];
for (const w of extras) tipos[w] ??= "n";
// formas dos verbos irregulares (ser, ir, ter…): o dicionário não as listou como verbo, então entram como tal aqui
const irregulares = existsSync("irregulares.txt") ? readFileSync("irregulares.txt", "utf8").split(/\s+/).filter(Boolean) : [];
for (const w of irregulares) tipos[w] = "v";
const especiais = arqEspeciais && existsSync(arqEspeciais) ? JSON.parse(readFileSync(arqEspeciais, "utf8")) : {};
const nucleo = new Set(trilha.licoes.flatMap(l => l.palavras.map(p => p.palavra ?? p)));
const hash = s => { let h = 7; for (const c of s) h = (h * 33 + c.codePointAt(0)) >>> 0; return h; };
// lições de prefixo e sufixo: a palavra mostra a regra se começar ou terminar como ela (o desenho nem sempre muda de forma)
const PADRAO = {
  "gregg-13": /^(com|con|for|ox|aux|ul|sub|des|dis|in|im|en|em)/,
  "gregg-14": /^(contr|constr|extr|excl|intr|inter|entre|instr|retr|restr|detr|destr|distr|eletr|alter|ultra|centr)/,
  "gregg-15": /^(agr|ant|incl|multi|magn|decl|recl|para|circu|sobre|super|supr|susp|trans|tras|pos|post)/,
  "gregg-16": /^(per|pro|por)|dm|dv|dj|gn|pt/,
  "gregg-17": /(ante|inte|ador|edor|idor|ança|ância|ença|ência|ário|al|ável|ível|ura|uro|tude|íssimo)(s|es)?$/,
  "gregg-18": /(bilidade|grama|ficação|áculo|ical|ridade|lidade|cidade|tico|stico|ógrafo|ólogo|lógico|égrafo|igrafia|ula|ular)(s)?$/,
};
const usadas = new Set(nucleo), banco = {}, meta = {}, resumo = [];
// 1ª passada: o que é válido em cada lição e se traz o sinal ou a regra dela
const ensAte = [], cand = [], reserva = {};
const ens = new Set();
trilha.licoes.forEach((l, li) => {
  l.sinaisNovos.forEach(s => ens.add(s));
  ensAte[li] = new Set(ens);
  if (l.adicional) { cand[li] = []; return; } // abreviaturas: as formas saem de src/motor/abrev.js, sem banco
  if (especiais[l.id]) { cand[li] = null; return; }
  const max = li < 1 ? 6 : li < 2 ? 6 : li < 4 ? 7 : li < 12 ? 8 : 10, min = 3;
  const regraLicao = l.sinaisNovos.length === 0, lista = [];
  for (const [w, t] of Object.entries(tracos)) {
    if (nucleo.has(w) || !tipos[w]) continue;
    const c = t[l.cap];
    if (!c || c[0].length < min || c[0].length > max || !c[0].every(r => ens.has(r))) continue;
    if (l.cap < 3 && /o$/.test(w)) continue; // -o final só cai na lição 3
    if (l.cap >= 9 && tipos[w] !== "v" && /(ar|er|ir)$/.test(w)) continue; // o motor trata como verbo e perde o A/E/I
    const anterior = l.cap > 1 ? t[l.cap - 1] : null;
    const regra = !!anterior && anterior[1] !== c[1];
    const novo = c[0].some(r => l.sinaisNovos.includes(r));
    const nota = (regraLicao ? regra || PADRAO[l.id]?.test(w) : novo || regra) ? 1 : 0;
    if (nota) (reserva[w] ??= []).push(li);
    lista.push({ w, c, regra, nota });
  }
  cand[li] = lista;
});
// 2ª passada: cada lição fica primeiro com o que mostra o seu sinal ou regra; o resto completa com palavras que nenhuma lição seguinte vai querer
trilha.licoes.forEach((l, li) => {
  if (!cand[li]) {
    banco[l.id] = [...new Set(especiais[l.id])].filter(w => tracos[w]?.[l.cap]?.[0].every(r => ensAte[li].has(r)) && !usadas.has(w)).slice(0, ALVO);
    for (const w of banco[l.id]) { usadas.add(w); meta[w] = [tracos[w][l.cap][0], l.cap > 1 && tracos[w][l.cap - 1] && tracos[w][l.cap - 1][1] !== tracos[w][l.cap][1] ? 1 : 0]; }
    resumo.push(`${l.id}: ${banco[l.id].length} (especial)`);
    return;
  }
  const livres = cand[li].filter(x => !usadas.has(x.w));
  const proprias = livres.filter(x => x.nota && !(reserva[x.w] ?? []).some(k => k < li && !banco[trilha.licoes[k].id]?.includes(x.w) && false));
  proprias.sort((a, b) => hash(a.w) - hash(b.w));
  const resto = livres.filter(x => !x.nota && !(reserva[x.w] ?? []).some(k => k > li)).sort((a, b) => hash(a.w) - hash(b.w));
  const sobra = livres.filter(x => !x.nota && (reserva[x.w] ?? []).some(k => k > li)).sort((a, b) => hash(a.w) - hash(b.w));
  const escolhidas = [...proprias, ...resto, ...sobra].slice(0, ALVO);
  banco[l.id] = escolhidas.map(x => x.w);
  for (const x of escolhidas) { usadas.add(x.w); meta[x.w] = [x.c[0], x.regra ? 1 : 0]; }
  resumo.push(`${l.id}: ${banco[l.id].length} de ${livres.length} válidas (${proprias.length} com o sinal/regra da lição)`);
});
writeFileSync("../../src/trilhas/gregg-banco.json", JSON.stringify({ licoes: banco, meta }));
console.log(resumo.join("\n"));

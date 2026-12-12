// Candidatas das lições de frases (gregg-19) e de iniciais e números (gregg-20). Escreve especiais.json e especiais.txt.
// Uso: node especiais.mjs   (precisa de candidatas.json, que sai de formas.py)
import { readFileSync, writeFileSync } from "node:fs";
const lista = f => readFileSync(f, "utf8").split(/\s+/).filter(Boolean);
const aceitas = JSON.parse(readFileSync("candidatas.json", "utf8"));
const hash = s => { let h = 7; for (const c of s) h = (h * 33 + c.codePointAt(0)) >>> 0; return h; };
const mistura = a => [...a].sort((x, y) => hash(x) - hash(y));
const pega = (a, n) => mistura(a).slice(0, n);

// ---- frases (cap. XVI)
const verbos = lista("verbos.txt").filter(v => v.length <= 7 && aceitas[v]);
// só verbos regulares no presente (os outros mudam a raiz: agir/ajo, perder/perco)
const regular = v => v.length >= 5 && (v.endsWith("ar") ? !/(iar|ear|uar|oar)$/.test(v) : v.endsWith("er") ? !/(ger|cer|oer|ver|ter|zer|ler|ser|ber|der)$/.test(v) || /(comer|beber|vender|correr|bater|varrer|temer|romper)$/.test(v) : ["partir", "abrir", "decidir", "assistir", "existir", "insistir", "resistir", "repartir", "dividir", "discutir", "admitir", "omitir", "emitir"].includes(v)) && !/^(poder|querer|perder|valer)$/.test(v);
const nomes = lista("nomes.txt").filter(n => n.length <= 7 && aceitas[n]);
const forma = (v, fim) => { const r = v.slice(0, -2), c = v.slice(-2); return r + ({ ar: { o: "o", a: "a", n: "amos", p: "am" }, er: { o: "o", a: "e", n: "emos", p: "em" }, ir: { o: "o", a: "e", n: "imos", p: "em" } }[c]?.[fim] ?? "?"); };
const frases = [];
const pron = [["eu", "o"], ["ele", "a"], ["ela", "a"], ["nós", "n"], ["eles", "p"], ["elas", "p"]];
for (const v of verbos.filter(regular)) for (const [p, f] of pron) { const x = forma(v, f); if (aceitas[x]) frases.push([`${p} ${x}`, "pron"]); }
for (const n of nomes.filter(n => /(o|or|al)$/.test(n))) for (const d of ["o", "um", "este", "aquele"]) frases.push([`${d} ${n}`, "det"]);
for (const v of verbos) for (const p of ["a", "de", "para", "por"]) frases.push([`${p} ${v}`, "prep"]);
for (const v of verbos) for (const a of ["pode", "deve", "vou", "vai", "quer"]) frases.push([`${a} ${v}`, "aux"]);
for (const v of verbos.filter(regular)) { const x = forma(v, "a"); if (aceitas[x]) frases.push([`se ${x}`, "se"], [`${x}-se`, "se"]); }
const quota = { pron: 130, det: 80, prep: 100, aux: 80, se: 40 };
const f19 = Object.entries(quota).flatMap(([t, n]) => pega(frases.filter(f => f[1] === t).map(f => f[0]), n));

// ---- iniciais e números (cap. XVII); só os algarismos 0–6 são ensinados
const ok6 = n => /^[0-6]+$/.test(String(n).replace(/\./g, ""));
const dois = [], tres = [], mil = [];
for (let n = 10; n <= 66; n++) if (ok6(n)) dois.push(String(n));
for (let n = 100; n <= 666; n++) if (ok6(n)) tres.push(String(n));
for (let n = 1; n <= 66; n++) for (const c of [0, 100, 200, 500]) { const x = n * 1000 + c; if (ok6(x) && x < 66600) mil.push(String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ".")); }
const milhoes = [1, 2, 3, 4, 5, 6].flatMap(n => [n, n + 0.5].map(m => `${String(m).replace(".", ",")}`)).map(m => (m.includes(",") ? m.replace(",5", ".500.000") : `${m}.000.000`));
const pct = [...dois, "1", "2", "3", "4", "5", "6"].map(n => `${n}%`);
const unidades = ["reais", "litros", "metros", "horas", "centavos", "kg"];
const medidas = [...dois, "1", "2", "3", "4", "5", "6"].flatMap(n => unidades.map(u => `${n} ${u}`));
const iniciais = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map(c => `${c}.`);
const proprios = lista("proprios.txt");
const f20 = [...iniciais, ...dois, ...pega(tres, 80), ...pega(mil, 40), ...milhoes, ...["0", "1", "2", "3", "4", "5", "6"], ...pega(pct, 35), ...pega(medidas, 110), ...proprios];

const saida = { "gregg-19": f19, "gregg-20": [...new Set(f20)] };
writeFileSync("especiais.json", JSON.stringify(saida));
writeFileSync("especiais.txt", [...saida["gregg-19"], ...saida["gregg-20"]].join("\n"));
console.log("frases", f19.length, "números/iniciais/nomes", saida["gregg-20"].length);

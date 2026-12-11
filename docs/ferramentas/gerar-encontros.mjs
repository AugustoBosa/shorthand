// Gera docs/ferramentas/encontros-data.js: os encontros de sinais do Gregg (vogal/consoante) com o desenho do nosso motor.
// Uso: node docs/ferramentas/gerar-encontros.mjs
// Duas fontes: (1) as palavras da apostila achadas por ocr-apostila.py (se docs/material/gregg/ocr.json existir) e
// (2) uma enumeração sistemática, marcada "sintético", para os cruzamentos que o livro não mostra.
// Também grava docs/material/gregg/mapa-refs.json (interno, fora do git) para recortar-referencias.py.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const MOTOR = pathToFileURL(path.join(AQUI, "../../app/src/motor/")).href;
const { motorGregg, sinaisGregg, escreverGregg } = await import(MOTOR + "gregg.js");
const { montar } = await import(MOTOR + "montar.js");

// ---------- classes de sinais ----------
// [código, nome, tipo] — tipo V (vogal) ou C (consoante)
const CLASSES = [
  [/^(K|G|R|L|RR|LH|LD)$/, "CH", "curva horizontal (K G R L)", "C"],
  [/^(N|M|NH)$/, "RH", "reta horizontal (N M)", "C"],
  [/^(T|D)$/, "SB", "reta que sobe (T D)", "C"],
  [/^(P|B|F|V)$/, "CD", "curva que desce (P B F V)", "C"],
  [/^(X \(som de ch\)|J)$/, "RD", "reta que desce (X J)", "C"],
  [/^S( |$)/, "S", "S", "C"],
  [/^(A)$/, "VA", "círculo grande (A)", "V"],
  [/^(Ê|É|I)$/, "VP", "círculo pequeno (E I)", "V"],
  [/^[OÓÔ]$/, "GO", "gancho O", "V"],
  [/^U$/, "GU", "gancho U", "V"],
  [/^[OÓÔ] \(deitado\)$/, "GOD", "gancho O deitado", "V"],
  [/^U \(deitado\)$/, "GUD", "gancho U deitado", "V"],
  [/^(AI|AÍ|AÉ|EA|IA|AIA|EI|IE|IEI)$/, null, null, "V"],
  [/^ÃO/, "ao", "ÃO", "V"],
  [/^(TEN|TEM|ENT|DEF|JENT|MEN|TED|SES|US|UM|NG|NK|ÇÃO)$/, null, null, "C"],
];
function classe(r) {
  for (const [re, cod, nome, tipo] of CLASSES) {
    if (re.test(r)) return cod ? { cod, nome, tipo } : { cod: r.toLowerCase().replace("í", "i").replace("é", "e").replace("ã", "a").replace("ç", "c"), nome: r, tipo };
  }
  return null;
}
const REPRESENTANTE = { CH: "K", RH: "N", SB: "T", CD: "P", RD: "X (som de ch)", S: "S (vírgula)", VA: "A", VP: "Ê", GO: "O", GU: "U" };
const CONS = ["CH", "RH", "SB", "CD", "RD", "S"], VOG = ["VA", "VP", "GO", "GU"];
const NOME = Object.fromEntries(CLASSES.filter(c => c[1]).map(c => [c[1], c[2]]));
const nomeDe = c => NOME[c] ?? c.toUpperCase();

// ---------- palavras ----------
const LIVRO = path.join(AQUI, "../material/gregg/ocr.json");
const porPalavra = new Map(); // palavra -> [{pdf, x, y, w, h}]
if (fs.existsSync(LIVRO)) {
  for (const [pdf, lista] of Object.entries(JSON.parse(fs.readFileSync(LIVRO, "utf8"))))
    for (const e of lista) {
      if (!porPalavra.has(e.p)) porPalavra.set(e.p, []);
      porPalavra.get(e.p).push({ pdf: +pdf, x: e.x, y: e.y, w: e.w, h: e.h });
    }
}
// palavras que garantem os padrões pedidos, mesmo sem OCR (marcadas fora da apostila se não aparecerem nela)
const FIXAS = ["e", "a", "ar", "as", "um", "la", "pa", "mal", "sol", "ano", "ave", "uva", "pai", "mau", "meu", "eis", "aos", "casa", "pata", "tela", "pra", "tre",
  "arte", "porta", "pais", "mais", "leite", "caixa", "queijo", "cinema", "tempo", "sapo", "estrela"];
const palavras = new Set([...porPalavra.keys(), ...FIXAS]);

const analisa = new Map(); // palavra -> [classe...]
for (const w of palavras) {
  try {
    const ids = sinaisGregg(w).ids;
    if (!ids.length || ids.some(i => !classe(i))) continue;
    analisa.set(w, ids.map(i => ({ id: i, ...classe(i) })));
  } catch { /* palavra de OCR sem sentido */ }
}

// ---------- janelas ----------
const FORMAS_OK = new Set(["CC", "CV", "VC", "VV", "CVC", "VCV", "CVV", "VVC", "CCV", "VCC"]);
const cartoes = new Map(); // id -> cartão
const cartao = (grupo, padrao, cods) => {
  const id = `${grupo}:${cods.join("-")}`;
  if (!cartoes.has(id)) cartoes.set(id, { id, grupo, padrao, descricao: cods.map(nomeDe).join(" + "), codigos: cods, achados: [] });
  return cartoes.get(id);
};
for (const [w, seq] of analisa) {
  const esq = seq.map(s => s.tipo).join("");
  if (esq.length <= 6 && esq.length >= 1) cartao("padrao", esq.replace(/(.)/g, "$1–").slice(0, -1), [esq]).achados.push(w);
  for (const n of [2, 3]) for (let i = 0; i + n <= seq.length; i++) {
    const jan = seq.slice(i, i + n), forma = jan.map(s => s.tipo).join("");
    if (!FORMAS_OK.has(forma)) continue;
    const grupo = forma.toLowerCase();
    cartao(grupo, forma.split("").join("–"), jan.map(s => s.cod)).achados.push(w);
  }
}
// padrões pelo esqueleto: a descrição é o próprio esqueleto
for (const c of cartoes.values()) if (c.grupo === "padrao") c.descricao = `palavra de forma ${c.padrao}`;

// ---------- enumeração sistemática (sintético) ----------
const sintetico = (grupo, forma, cods) => { const c = cartao(grupo, forma.split("").join("–"), cods); if (!c.achados.length) c.sintetico = true; return c; };
for (const a of CONS) for (const b of CONS) sintetico("cc", "CC", [a, b]);
for (const c of CONS) for (const v of VOG) { sintetico("cv", "CV", [c, v]); sintetico("vc", "VC", [v, c]); }
for (const c of CONS) for (const v of VOG) for (const d of CONS) sintetico("cvc", "CVC", [c, v, d]);
for (const v of VOG) for (const c of CONS) for (const u of VOG) sintetico("vcv", "VCV", [v, c, u]);
for (const c of CONS) for (const v of ["VA", "VP"]) for (const u of ["VA", "VP"]) sintetico("cvv", "CVV", [c, v, u]);

// ---------- desenhos ----------
const r1 = d => d.replace(/-?\d+\.\d+/g, n => String(+(+n).toFixed(1)));
function desenho(e) {
  const m = montar(e);
  if (!m) return null;
  return { c: m.caixa.map(n => +n.toFixed(1)), i: m.postos[0].inicio.map(n => +n.toFixed(1)), p: m.postos.map(p => ({ t: p.t.map(r1), x: +p.dx.toFixed(1), y: +p.dy.toFixed(1), s: p.s })), e: m.extras.map(r1) };
}
const doPalavra = w => { const e = motorGregg(w, { ate: 99 }); return { palavra: w, sinais: e.itens.map(i => i.rotulo), desenho: desenho(e) }; };
const dosIds = ids => ({ palavra: null, sinais: ids, desenho: desenho(escreverGregg(ids)) });

const mapaRefs = {};
const saida = [];
const ordem = [...cartoes.values()].sort((a, b) => a.grupo.localeCompare(b.grupo) || a.id.localeCompare(b.id));
for (const c of ordem) {
  const noLivro = [...new Set(c.achados)].filter(w => porPalavra.has(w)).sort((a, b) => a.length - b.length || a.localeCompare(b));
  const fora = [...new Set(c.achados)].filter(w => !porPalavra.has(w)).sort((a, b) => a.length - b.length);
  const escolhidas = [...noLivro.slice(0, 3), ...(noLivro.length < 3 ? fora.slice(0, 3 - noLivro.length) : [])];
  let exemplos;
  try {
    exemplos = escolhidas.length ? escolhidas.map(doPalavra)
      : [dosIds(c.codigos.map(k => REPRESENTANTE[k]).filter(Boolean).length === c.codigos.length ? c.codigos.map(k => REPRESENTANTE[k]) : [])];
  } catch (err) { console.warn("falhou", c.id, err.message); continue; }
  exemplos.forEach((x, i) => {
    const refs = x.palavra && porPalavra.get(x.palavra);
    if (refs) { x.pagina = refs[0].pdf - 6; (mapaRefs[c.id] ??= {})[i] = { palavra: x.palavra, ...refs[0] }; }
  });
  saida.push({ id: c.id, grupo: c.grupo, padrao: c.padrao, descricao: c.descricao, sintetico: !!c.sintetico, noLivro: noLivro.length, exemplos });
}

fs.writeFileSync(path.join(AQUI, "encontros-data.js"), `// gerado por gerar-encontros.mjs — não editar à mão\nwindow.ENCONTROS = ${JSON.stringify(saida)};\n`);
fs.mkdirSync(path.join(AQUI, "../material/gregg"), { recursive: true });
fs.writeFileSync(path.join(AQUI, "../material/gregg/mapa-refs.json"), JSON.stringify(mapaRefs));
const porGrupo = {};
for (const s of saida) porGrupo[s.grupo] = (porGrupo[s.grupo] ?? 0) + 1;
console.log(saida.length, "cartões", porGrupo, "| com exemplo no livro:", saida.filter(s => s.noLivro).length, "| palavras analisadas:", analisa.size);

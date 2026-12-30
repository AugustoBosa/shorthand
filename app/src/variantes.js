// Geradores de exercícios fora do trio ler/montar/escrever. Cada um recebe o contexto do aluno
// n = { ensinados, cap, regras, palavras }  (nivel.js ou o módulo)
// e devolve uma questão nova, ou null quando não há material naquele nível.
// Poucos formatos de tela, muitos conteúdos: opcao (escolher), tocar (marcar partes), ordenar, baldes, cartao, tela…
// Uma "vista" diz o que desenhar: { w: palavra } · { s: sinal } · { seq: [sinais] } · { t: texto }, com extras (mao, revelar, some…).
import conteudo from "./trilhas/conteudo.json";
import curso from "./trilhas/curso.json";
import { tracar, tracarSinal, variacoes } from "./motor/index.js";
import { linhaDoPath } from "./motor/leitura.js";
import { pronuncia } from "./fonetica/pronuncia.js";
import { SINAL_SOM, simbolo } from "./fonetica/sons.js";
import { sinaisDe, aplica, itemOk, POSICAO } from "./palavras.js";
import { REGRAS } from "./regras.js";
import { itemDe } from "./nivel.js";
import { perguntaPalavra, perguntaSinal, perguntaParear, semelhanca } from "./sessao.js";
import { embaralhar } from "./util.js";

export { conteudo };
const um = (l, rng) => l[Math.floor(rng() * l.length)];
const CIRC = /^(A|AI|AÍ|AÉ|EA|IA|AIA|Ê|É|I|EI|IE|IEI)$/;
const GANCHO = /^(O|Ó|Ô|U)( \(deitado\))?$/;
const vogal = s => CIRC.test(s) || GANCHO.test(s);
const rot = (w, n) => tracar("gregg", itemDe(w, n.cap)).rotulos;
// só sinais ligados num traço: dá para mexer na sequência sem perder prefixo solto, ponto do -ando etc.
// quantos sinais tem a palavra, se todos são ligados; 0 se não. Só consulta a lista de sinais (barato): serve para escolher a palavra
export const nSinais = (w, n) => { const l = sinaisDe(w, n.cap); return l.some(s => POSICAO.has(s) || /^-|U \(átono\)|R \(círculo\)/.test(s)) ? 0 : l.length; };
export const ligados = (w, n) => { if (!nSinais(w, n)) return null; const { montado, rotulos } = tracar("gregg", itemDe(w, n.cap)); return montado?.postos.every((p, i) => !i || p.pos === "liga") && montado.postos.length === rotulos.length ? rotulos : null; };
export const chaveS = s => (s.startsWith("S (") ? "S" : s);
const forma = (w, n) => sinaisDe(w, n.cap).map(chaveS).join(" ");
const palavra = (n, rng, ok = () => true) => { for (let k = 0; k < 40; k++) { const w = um(n.palavras, rng); if (w && ok(w)) return w; } return null; };
// n.foco = sinais do módulo: vêm antes dos outros
const sinalDe = (n, rng, ok = () => true) => { const l = sinaisBons(n, ok), f = n.foco?.length ? l.filter(s => n.foco.includes(s)) : []; return um(f.length ? f : l, rng); };
const sinaisBons = (n, ok) => n.ensinados.filter(s => !/^\d$|PONTO|PARÁG|TRAV|HÍF|INTERR|VÍRGULA$|PARÊN|INICIAL|H \(/.test(s) && ok(s));
// quem se confunde com quem: o par curto × longo primeiro
const VIZINHO = { K: "G", G: "K", R: "L", L: "R", N: "M", M: "N", T: "D", D: "T", P: "B", B: "P", F: "V", V: "F", "X (som de ch)": "J", J: "X (som de ch)", A: "Ê", "Ê": "A", "É": "Ê", I: "Ê", O: "U", "Ó": "Ô", "Ô": "Ó", U: "O", "S (esquerdo)": "S (vírgula)", "S (vírgula)": "S (esquerdo)" };
const trocaDe = (s, n, rng) => (n.ensinados.includes(VIZINHO[s]) ? VIZINHO[s] : um(n.ensinados.filter(x => x !== s && vogal(x) === vogal(s) && SINAL_SOM[x]), rng));
// sinais que valem na posição i por sotaque: não servem de opção errada
const valeEm = (w, i, s, n) => variacoes("gregg", itemDe(w, n.cap)).aceitos[i].includes(s);
const trocada = (seq, n, rng, w) => { for (let k = 0; k < 6; k++) { const i = Math.floor(rng() * seq.length), t = trocaDe(seq[i], n, rng); if (t && t !== seq[i] && !valeEm(w, i, t, n)) return { i, seq: seq.map((s, j) => (j === i ? t : s)) }; } return null; };
// palavras parecidas com w, de forma escrita diferente
const parecidas = (w, n, rng, k) => { const f = forma(w, n), v = new Set([f]); return embaralhar(n.palavras, rng).filter(x => x !== w).sort((a, b) => semelhanca(w, b) - semelhanca(w, a)).filter(x => { const g = forma(x, n); return !v.has(g) && v.add(g); }).slice(0, k); };
const opcao = (variante, dados, rng) => ({ tipo: "opcao", variante, conceitos: [], ...dados, opcoes: rng ? embaralhar(dados.opcoes, rng) : dados.opcoes });
const textos = l => l.map(t => ({ id: t, v: { t } }));
const desenhos = l => l.map(w => ({ id: w, v: { w } }));
const lerPalavra = (variante, titulo, extra) => (n, rng) => {
  const w = palavra(n, rng, x => x.length > 2), dis = w && parecidas(w, n, rng, 3);
  return dis?.length >= 2 ? opcao(variante, { titulo, estimulo: { w, ...extra(rng) }, opcoes: textos([w, ...dis]), resposta: w, item: itemDe(w, n.cap) }, rng) : null;
};


// nomes das regras já ensinadas: o título do módulo que as ensina
export const NOME_REGRA = Object.fromEntries(curso.unidades.flatMap(u => u.modulos).filter(m => m.ensina).map(m => [m.ensina, m.titulo]));
const daRegra = (id, n, rng, sim = true) => { const l = n.palavras.filter(w => (sim ? aplica(id, w) : !REGRAS[id].casa(w))); return embaralhar(l, rng); };
// a regra do módulo (n.ensina) vem primeiro
const regraCom = (n, rng, ok = () => true) => { const l = embaralhar(n.regras.filter(id => NOME_REGRA[id] && ok(id)), rng); return l.includes(n.ensina) ? [n.ensina, ...l.filter(x => x !== n.ensina)] : l; };

// frase escrita só com o que a pessoa já sabe; em "tudo" vale qualquer uma
const palavrasDaFrase = f => f.replace(/[.,]/g, "").split(/\s+/);
const sabeFrase = (f, n) => palavrasDaFrase(f).every(w => { const ids = sinaisDe(w.toLowerCase(), n.cap); return ids.length && ids.every(s => POSICAO.has(s) || n.ensinados.some(e => chaveS(e) === chaveS(s))) && itemOk(w, n.cap, n.regras); });
// sem frase pronta no nível, junta palavras conhecidas (não é frase, mas treina a leitura corrida)
const fraseDe = (n, rng, lista = conteudo.frases) => { const l = lista.filter(f => sabeFrase(f, n)); return l.length ? um(l, rng) : null; };
const itensDaFrase = (f, n) => palavrasDaFrase(f).map(w => itemDe(w, n.cap));

// geometria do sinal: por onde vai o traço
const pontas = s => { const l = linhaDoPath(tracarSinal("gregg", s).montado.postos[0].t[0]); return [l[0], l.at(-1), l]; };
export function direcaoDe(s) {
  if (CIRC.test(s)) return "dá a volta";
  if (GANCHO.test(s)) return "gancho";
  const [a, b] = pontas(s), dx = b[0] - a[0], dy = b[1] - a[1];
  return Math.abs(dy) < Math.abs(dx) * 0.4 ? "para o lado" : dy < 0 ? "sobe" : "desce";
}
const tamanhoDe = s => { const [, , l] = pontas(s); return l.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0); };
const consoante = s => SINAL_SOM[s] && !vogal(s) && !/^(RR|LH|NH)$/.test(s);

export const G = {
  // ---------- ler ----------
  flash: lerPalavra("flash", "O que você viu?", () => ({ some: 1400 })),
  revelar: lerPalavra("revelar", "Descubra antes de ver tudo", () => ({ revelar: true })),
  outraMao: lerPalavra("outraMao", "Letra de outra pessoa: que palavra é?", rng => ({ mao: 1 + Math.floor(rng() * 999) })),
  intruso(n, rng) {
    const s = sinalDe(n, rng, x => SINAL_SOM[x]), com = s && embaralhar(n.palavras.filter(w => forma(w, n).split(" ").includes(chaveS(s))), rng).slice(0, 3);
    const sem = s && palavra(n, rng, w => !forma(w, n).split(" ").includes(chaveS(s)));
    return com?.length === 3 && sem ? opcao("intruso", { titulo: `Em qual delas não há ${chaveS(s)}?`, opcoes: desenhos([...com, sem]), resposta: sem, conceitos: [s], motivo: `As outras: ${com.join(", ")}.` }, rng) : null;
  },
  erroPlantado(n, rng) {
    const w = palavra(n, rng, x => nSinais(x, n) >= 3), seq = w && ligados(w, n), t = seq && trocada(seq, n, rng, w);
    return t ? { tipo: "tocar", variante: "erroPlantado", titulo: `Um sinal de “${w}” foi trocado. Qual?`, estimulo: { seq: t.seq }, pecas: t.seq.map((s, i) => ({ id: i, v: { s } })), certas: [t.i], conceitos: [seq[t.i]], motivo: `Era ${seq[t.i]}, não ${t.seq[t.i]}.` } : null;
  },
  versaoCerta(n, rng) {
    const w = palavra(n, rng, x => nSinais(x, n) >= 2), seq = w && ligados(w, n);
    if (!seq) return null;
    const vistas = new Set([seq.map(chaveS).join(" ")]), erradas = [];
    for (let k = 0; k < 20 && erradas.length < 3; k++) { const t = trocada(seq, n, rng, w), c = t?.seq.map(chaveS).join(" "); if (t && !vistas.has(c)) { vistas.add(c); erradas.push(t.seq); } }
    return erradas.length >= 2 ? opcao("versaoCerta", { titulo: `Qual delas é “${w}”?`, opcoes: [{ id: "certa", v: { seq } }, ...erradas.map((s, i) => ({ id: `e${i}`, v: { seq: s } }))], resposta: "certa", respostaTexto: "o desenho marcado", item: itemDe(w, n.cap), motivo: seq.join(" · ") }, rng) : null;
  },
  paresMinimos(n, rng) {
    // palavras que só diferem em um sinal
    const difere = (a, b) => { const x = a.split(" "), y = b.split(" "); return x.length === y.length && x.filter((s, i) => s !== y[i]).length === 1; };
    for (let k = 0; k < 12; k++) {
      const w = palavra(n, rng, x => x.length > 2), f = w && forma(w, n), v = new Set([f]);
      const dis = w && embaralhar(n.palavras.filter(x => { const g = forma(x, n); return difere(f, g) && !v.has(g) && v.add(g); }), rng).slice(0, 3);
      if (dis?.length) return opcao("paresMinimos", { titulo: "Só um sinal muda. Qual é esta?", estimulo: { w }, opcoes: textos([w, ...dis]), resposta: w, item: itemDe(w, n.cap), motivo: dis.map(d => `${d}: ${rot(d, n).join(" · ")}`).join("; ") }, rng);
    }
    return null;
  },
  memoria(n, rng) {
    const w0 = palavra(n, rng, x => x.length > 2), ws = w0 && [w0, ...parecidas(w0, n, rng, 5)];
    return ws?.length === 6 ? { tipo: "memoria", variante: "memoria", pares: ws, cartas: embaralhar(ws.flatMap(w => [{ par: w, v: { w } }, { par: w, v: { t: w } }]), rng) } : null;
  },
  cacaPalavra(n, rng) {
    const w = palavra(n, rng, x => x.length > 2), dis = w && parecidas(w, n, rng, 6), v = 2 + Math.floor(rng() * 2);
    if (dis?.length < 5 || !w) return null;
    const pecas = embaralhar([...Array.from({ length: v }, () => ({ w, certa: true })), ...dis.slice(0, 9 - v).map(x => ({ w: x }))], rng).map((p, id) => ({ id, certa: p.certa, v: { w: p.w, mao: 1 + Math.floor(rng() * 999) } }));
    return { tipo: "tocar", variante: "cacaPalavra", grade: true, titulo: `Ache todas as vezes em que está escrito “${w}”`, pecas, certas: pecas.filter(p => p.certa).map(p => p.id), item: itemDe(w, n.cap), conceitos: [] };
  },
  cacaSinal(n, rng) {
    const s = sinalDe(n, rng, x => SINAL_SOM[x]), tem = w => forma(w, n).split(" ").includes(chaveS(s));
    const com = s ? embaralhar(n.palavras.filter(tem), rng).slice(0, 3) : [], sem = s ? embaralhar(n.palavras.filter(w => !tem(w)), rng).slice(0, 6) : [];
    if (com.length < 2 || sem.length < 3) return null;
    const pecas = embaralhar([...com, ...sem].slice(0, 9), rng).map((w, id) => ({ id, w, v: { w } }));
    return { tipo: "tocar", variante: "cacaSinal", grade: true, titulo: `Marque todas as palavras que têm ${chaveS(s)}`, pecas, certas: pecas.filter(p => com.includes(p.w)).map(p => p.id), conceitos: [s], motivo: com.join(", ") };
  },
  ordenarFrase(n, rng) {
    const f = fraseDe(n, rng); if (!f) return null;
    const ws = palavrasDaFrase(f), pecas = embaralhar(ws.map((w, id) => ({ id, w, v: { w } })), rng);
    return { tipo: "ordenar", variante: "ordenarFrase", titulo: "Ponha as palavras em ordem", pecas, ordem: ws, chave: "w", resposta: f, conceitos: [] };
  },
  montarFrase(n, rng) {
    const f = fraseDe(n, rng); if (!f) return null;
    const ws = palavrasDaFrase(f), extra = parecidas(ws.at(-1), n, rng, 2).filter(x => !ws.includes(x));
    return { tipo: "ordenar", variante: "montarFrase", titulo: `Monte: “${f}”`, pecas: embaralhar([...ws, ...extra].map((w, id) => ({ id, w, v: { w } })), rng), ordem: ws, chave: "w", resposta: f, conceitos: [] };
  },
  lacuna(n, rng) {
    const f = fraseDe(n, rng); if (!f) return null;
    const ws = palavrasDaFrase(f), alvo = um(ws.filter(w => w.length > 2), rng), dis = alvo && parecidas(alvo, n, rng, 3);
    return dis?.length >= 2 ? opcao("lacuna", { titulo: "Que palavra falta na frase?", estimulo: { t: ws.map(w => (w === alvo ? "____" : w)).join(" ") }, opcoes: desenhos([alvo, ...dis]), resposta: alvo, item: itemDe(alvo, n.cap) }, rng) : null;
  },
  sobrando(n, rng) {
    const f = fraseDe(n, rng); if (!f) return null;
    const ws = palavrasDaFrase(f), x = palavra(n, rng, w => w.length > 2 && !ws.includes(w)), i = 1 + Math.floor(rng() * (ws.length - 1));
    return x ? { tipo: "tocar", variante: "sobrando", corrida: true, titulo: `Uma palavra está sobrando em “${f}”. Toque nela`, pecas: [...ws.slice(0, i), x, ...ws.slice(i)].map((w, id) => ({ id, v: { w } })), certas: [i], motivo: `A palavra a mais era “${x}”.`, conceitos: [] } : null;
  },
  corrigir(n, rng) {
    const f = fraseDe(n, rng); if (!f) return null;
    const ws = palavrasDaFrase(f), i = um(ws.map((_, k) => k).filter(k => ws[k].length > 2), rng), x = i !== undefined && parecidas(ws[i], n, rng, 1)[0];
    return x ? { tipo: "tocar", variante: "corrigir", corrida: true, titulo: "Alguém transcreveu errado. Toque na palavra trocada", estimulo: { frase: itensDaFrase(f, n) }, pecas: ws.map((w, id) => ({ id, v: { t: id === i ? x : w } })), certas: [i], motivo: `Está escrito “${ws[i]}”.`, conceitos: [] } : null;
  },
  secreta(n, rng) {
    const f = fraseDe(n, rng); if (!f) return null;
    return { tipo: "digitar", variante: "secreta", titulo: "Mensagem secreta: o que está escrito?", frase: itensDaFrase(f, n), resposta: f, conceitos: [] };
  },
  proverbio(n, rng) {
    const f = fraseDe(n, rng, conteudo.proverbios); if (!f) return null;
    const ws = palavrasDaFrase(f), k = Math.ceil(ws.length / 2), dis = embaralhar(conteudo.proverbios.filter(p => p !== f), rng).slice(0, 2).map(p => { const x = palavrasDaFrase(p); return x.slice(Math.ceil(x.length / 2)).join(" "); });
    return opcao("proverbio", { titulo: "Como termina o provérbio?", estimulo: { frase: ws.slice(0, k).map(w => itemDe(w, n.cap)) }, opcoes: textos([ws.slice(k).join(" "), ...dis]), resposta: ws.slice(k).join(" "), motivo: f }, rng);
  },
  ouvirEscolher(n, rng) {
    const w = palavra(n, rng, x => x.length > 2), dis = w && parecidas(w, n, rng, 5);
    return dis?.length >= 3 ? opcao("ouvirEscolher", { titulo: "Ouça e ache o desenho", ouvir: w, opcoes: desenhos([w, ...dis]), resposta: w, item: itemDe(w, n.cap) }, rng) : null;
  },
  // consoante e vogal lidas como um bloco só
  silaba(n, rng) {
    const cs = n.ensinados.filter(s => /^[KGRLNMTDPBFVJ]$/.test(s)), vs = n.ensinados.filter(s => /^[AIOU]$|^Ê$/.test(s));
    if (cs.length < 2 || vs.length < 2) return null;
    const c = um(cs, rng), v = um(vs, rng), c2 = trocaDe(c, n, rng), v2 = um(vs.filter(x => x !== v), rng), t = (a, b) => (a + b).toLowerCase();
    return opcao("silaba", { titulo: "Que sílaba é esta?", estimulo: { seq: [c, v] }, opcoes: textos([...new Set([t(c, v), t(c2 ?? c, v), t(c, v2), t(c2 ?? c, v2)])]), resposta: t(c, v), motivo: `${c} e ${v}, num traço só.`, conceitos: [c, v] }, rng);
  },
  homofona(n, rng) {
    const l = conteudo.temas.find(t => t.id === "homofonas").palavras.split(" "), i = 2 * Math.floor(rng() * (l.length / 2)), [a, b] = embaralhar([l[i], l[i + 1]], rng);
    if (!b || !sabeFrase(`${a} ${b}`, n) || forma(a, n) !== forma(b, n)) return null;
    const dis = parecidas(a, n, rng, 3);
    return opcao("homofona", { titulo: `Qual sai igual a “${a}”?`, estimulo: { w: a }, opcoes: textos([b, ...dis]), resposta: b, item: itemDe(a, n.cap), motivo: `“${a}” e “${b}” têm o mesmo som, então têm o mesmo desenho.` }, rng);
  },
  proximo(n, rng) {
    const w = palavra(n, rng, x => nSinais(x, n) >= 3), seq = w && ligados(w, n); if (!seq) return null;
    const i = 1 + Math.floor(rng() * (seq.length - 1)), dis = embaralhar(n.ensinados.filter(s => !valeEm(w, i, s, n) && SINAL_SOM[s] && s !== VIZINHO[seq[i]] && chaveS(s) !== chaveS(seq[i])), rng);
    const v = VIZINHO[seq[i]], ops = [seq[i], ...(n.ensinados.includes(v) && !valeEm(w, i, v, n) && chaveS(v) !== chaveS(seq[i]) ? [v] : []), ...dis].slice(0, 4);
    return ops.length >= 2 ? opcao("proximo", { titulo: `“${w}”: que sinal vem agora?`, estimulo: { seq: seq.slice(0, i) }, opcoes: ops.map(s => ({ id: s, v: { s } })), resposta: seq[i], item: itemDe(w, n.cap), conceitos: [seq[i]], motivo: seq.join(" · ") }, rng) : null;
  },
  fechar(n, rng) {
    const w = palavra(n, rng, x => nSinais(x, n) >= 3), seq = w && ligados(w, n); if (!seq) return null;
    const falta = seq.length - 1, ops = [...new Set([seq[falta], trocaDe(seq[falta], n, rng), ...embaralhar(n.ensinados.filter(s => SINAL_SOM[s]), rng)])].filter((s, i) => s && (!i || (chaveS(s) !== chaveS(seq[falta]) && !valeEm(w, falta, s, n)))).slice(0, 4);
    return ops.length >= 2 ? { tipo: "completar", variante: "fechar", item: itemDe(w, n.cap), falta, opcoes: embaralhar(ops, rng), conceitos: [seq[falta]] } : null;
  },
  completar(n, rng) {
    const w = palavra(n, rng, x => nSinais(x, n) >= 3), seq = w && ligados(w, n); if (!seq) return null;
    const falta = Math.floor(rng() * seq.length), ops = [...new Set([seq[falta], trocaDe(seq[falta], n, rng), ...embaralhar(n.ensinados.filter(s => SINAL_SOM[s]), rng)])].filter((s, i) => s && (!i || (chaveS(s) !== chaveS(seq[falta]) && !valeEm(w, falta, s, n)))).slice(0, 4);
    return ops.length >= 2 ? { tipo: "completar", variante: "completar", item: itemDe(w, n.cap), falta, opcoes: embaralhar(ops, rng), conceitos: [seq[falta]] } : null;
  },
  // ---------- sinais: mecânica ----------
  direcao(n, rng) {
    const s = sinalDe(n, rng, consoante); if (!s) return null;
    const r = direcaoDe(s);
    return opcao("direcao", { titulo: "Para onde vai este traço?", estimulo: { s, parado: true, semInicio: true }, opcoes: textos(["sobe", "desce", "para o lado"]), resposta: r, conceitos: [s], motivo: tracarSinal("gregg", s).dica });
  },
  ondeComeca(n, rng) {
    const s = sinalDe(n, rng, consoante);
    return s ? opcao("ondeComeca", { titulo: `Onde começa o ${s}?`, opcoes: [{ id: "certo", v: { s, bola: "inicio" } }, { id: "errado", v: { s, bola: "fim" } }], resposta: "certo", respostaTexto: "o desenho marcado", conceitos: [s], motivo: tracarSinal("gregg", s).dica }, rng) : null;
  },
  comprimento(n, rng) {
    const ss = embaralhar(n.ensinados.filter(consoante), rng), l = [];
    for (const s of ss) if (l.length < 4 && l.every(x => Math.abs(Math.log(tamanhoDe(x) / tamanhoDe(s))) > 0.25)) l.push(s);
    return l.length >= 3 ? { tipo: "ordenar", variante: "comprimento", titulo: "Do mais curto ao mais longo", pecas: embaralhar(l, rng).map((s, id) => ({ id, w: s, v: { s } })), ordem: [...l].sort((a, b) => tamanhoDe(a) - tamanhoDe(b)), chave: "w", conceitos: l } : null;
  },
  noLugar(n, rng) {
    const s = sinalDe(n, rng, x => consoante(x) && direcaoDe(x) !== "para o lado");
    return s ? opcao("noLugar", { titulo: `Qual ${s} está no lugar certo da linha?`, opcoes: [{ id: "certo", v: { s, desce: 0 } }, { id: "errado", v: { s, desce: 32 } }], resposta: "certo", respostaTexto: "o desenho marcado", conceitos: [s], motivo: "A consoante que sobe ou desce encosta na linha." }, rng) : null;
  },
  surdoSonoro(n, rng) {
    const l = embaralhar(n.ensinados.filter(s => SINAL_SOM[s]?.length === 1 && "p t k f x b d g v j".split(" ").includes(SINAL_SOM[s][0])), rng).slice(0, 6), sur = s => "ptkfx".includes(SINAL_SOM[s][0]);
    return l.length >= 4 && l.some(sur) && !l.every(sur) ? { tipo: "baldes", variante: "surdoSonoro", titulo: "A garganta vibra ou não?", baldes: ["não vibra", "vibra"], itens: l.map((s, id) => ({ id, v: { s }, balde: sur(s) ? 0 : 1 })), motivo: "O som que vibra usa o traço mais longo.", conceitos: l } : null;
  },
  reordenar(n, rng) {
    const w = palavra(n, rng, x => { const k = nSinais(x, n); return k >= 3 && k <= 6 && new Set(sinaisDe(x, n.cap)).size > 1; }), seq = w && ligados(w, n);
    return seq ? { tipo: "ordenar", variante: "reordenar", titulo: `Em que ordem se escreve “${w}”?`, pecas: embaralhar(seq.map((s, id) => ({ id, w: s, v: { s } })), rng), ordem: seq, chave: "w", item: itemDe(w, n.cap), conceitos: [...new Set(seq)] } : null;
  },
  rotular(n, rng) {
    const w = palavra(n, rng, x => nSinais(x, n) >= 3), seq = w && ligados(w, n); if (!seq) return null;
    const i = Math.floor(rng() * seq.length), dis = embaralhar([...new Set([VIZINHO[seq[i]], ...seq, ...n.ensinados.filter(s => SINAL_SOM[s])])].filter(s => s && n.ensinados.includes(s) && chaveS(s) !== chaveS(seq[i])), rng).slice(0, 3);
    return dis.length ? opcao("rotular", { titulo: "Que sinal é a parte destacada?", estimulo: { w, destaque: i }, opcoes: textos([seq[i], ...dis]), resposta: seq[i], item: itemDe(w, n.cap), conceitos: [seq[i]], motivo: `“${w}”: ${seq.join(" · ")}` }, rng) : null;
  },
  sinal: (n, rng) => { const s = sinalDe(n, rng); return s && n.ensinados.length > 2 ? perguntaSinal(s, rng() < 0.5 ? "nome" : "desenho", n.ensinados, rng) : null; },
  parear: (n, rng) => (n.ensinados.length >= 4 ? perguntaParear([sinalDe(n, rng)], n.ensinados.filter(s => SINAL_SOM[s]), rng) : null),
  // ---------- regras ----------
  qualRegra(n, rng) {
    const [r, ...o] = regraCom(n, rng, id => REGRAS[id].motor !== false), w = r && daRegra(r, n, rng).find(x => o.slice(0, 8).filter(id => !REGRAS[id].casa(x)).length >= 2);
    return w ? opcao("qualRegra", { titulo: `Que regra aparece em “${w}”?`, estimulo: { w }, opcoes: textos([r, ...o.filter(id => !REGRAS[id].casa(w)).slice(0, 3)].map(id => NOME_REGRA[id])), resposta: NOME_REGRA[r], item: itemDe(w, n.cap), conceitos: [] }, rng) : null;
  },
  vf(n, rng) {
    const w = palavra(n, rng, x => nSinais(x, n) >= 2), seq = w && ligados(w, n), certo = rng() < 0.5, t = seq && trocada(seq, n, rng, w);
    return t ? opcao("vf", { titulo: `Está escrito “${w}”?`, estimulo: { seq: certo ? seq : t.seq }, opcoes: textos(["sim", "não"]), resposta: certo ? "sim" : "não", item: itemDe(w, n.cap), conceitos: certo ? [] : [seq[t.i]], motivo: `“${w}”: ${seq.join(" · ")}${certo ? "" : `. No desenho havia ${t.seq[t.i]} no lugar de ${seq[t.i]}`}.` }) : null;
  },
  baldesRegra(n, rng) {
    const r = regraCom(n, rng, id => daRegra(id, n, rng).length >= 3)[0]; if (!r) return null;
    const sim = daRegra(r, n, rng).slice(0, 3), nao = daRegra(r, n, rng, false).slice(0, 3);
    return { tipo: "baldes", variante: "baldesRegra", titulo: `Regra: ${NOME_REGRA[r]}`, baldes: ["usa a regra", "não usa"], itens: embaralhar([...sim.map(w => [w, 0]), ...nao.map(w => [w, 1])], rng).map(([w, balde], id) => ({ id, v: { t: w }, balde })), conceitos: [] };
  },
  excecao(n, rng) {
    const r = regraCom(n, rng, id => daRegra(id, n, rng).length >= 3)[0]; if (!r) return null;
    const sim = daRegra(r, n, rng).slice(0, 3), nao = daRegra(r, n, rng, false).sort((a, b) => semelhanca(sim[0], b) - semelhanca(sim[0], a))[0];
    return nao ? opcao("excecao", { titulo: `Em qual a regra “${NOME_REGRA[r]}” não vale?`, opcoes: textos([...sim, nao]), resposta: nao, conceitos: [] }, rng) : null;
  },
  quantosSinais(n, rng) {
    const w = palavra(n, rng, x => nSinais(x, n)), k = w && ligados(w, n)?.length; if (!k) return null;
    return opcao("quantosSinais", { titulo: `Quantos sinais tem “${w}”?`, opcoes: textos([k - 1, k, k + 1, k + 2].filter(x => x > 0).map(String)), resposta: String(k), item: itemDe(w, n.cap), motivo: rot(w, n).join(" · ") });
  },
  qualDividir(n, rng) {
    const pre = rng() < 0.5, [a, b] = um(pre ? conteudo.afixos : conteudo.sufixos, rng), w = a + b, k = a.length;
    return opcao("qualDividir", { titulo: pre ? "Onde termina o prefixo?" : "Onde começa o sufixo?", estimulo: { t: w }, opcoes: textos([...new Set([k, k - 1, k + 1])].filter(x => x > 0 && x < w.length).map(x => `${w.slice(0, x)} + ${w.slice(x)}`)), resposta: `${a} + ${b}`, conceitos: [] }, rng);
  },
  radicalSufixo(n, rng) {
    const l = [...conteudo.sufixos, ...conteudo.afixos].filter(x => sabeFrase(x.join(""), n)); if (l.length < 4) return null;
    const [a, b] = um(l, rng), w = a + b, dis = embaralhar(l.map(x => x.join("")).filter(x => x !== w), rng).slice(0, 3);
    return opcao("radicalSufixo", { titulo: `${a} + ${b} = ?`, opcoes: desenhos([w, ...dis]), resposta: w, item: itemDe(w, n.cap), conceitos: [], cap: n.cap }, rng);
  },
  familia(n, rng) {
    const l = conteudo.familias.filter(x => sabeFrase(x.join(" "), n)); if (l.length < 4) return null;
    const f = um(l, rng), fora = embaralhar(l.filter(x => x !== f).map(x => x[0]), rng).slice(0, 7 - f.length);
    const pecas = embaralhar([...f.slice(1).map(w => [w, true]), ...fora.map(w => [w, false])], rng).map(([w, certa], id) => ({ id, certa, v: { w } }));
    return { tipo: "tocar", variante: "familia", grade: true, titulo: `Marque a família de “${f[0]}”`, estimulo: { w: f[0] }, pecas, certas: pecas.filter(p => p.certa).map(p => p.id), motivo: f.join(", "), conceitos: [] };
  },
  perguntas(n, rng) {
    const ate = curso.unidades.filter(u => !u.fonetica).flatMap(u => u.modulos), i = ate.findIndex(m => m.id === n.modulo?.id), m = um(ate.slice(0, (i < 0 ? 5 : i) + 1).filter(x => x.perguntas?.length), rng);
    if (!m) return null;
    const p = um(m.perguntas, rng);
    return { tipo: "escolha", ...p, variante: "perguntas", opcoes: embaralhar(p.opcoes, rng), explica: p.explica ?? `Do módulo ${m.id}, ${m.titulo}.` };
  },
  comSem(n, rng) {
    const r = regraCom(n, rng, id => REGRAS[id].motor !== false)[0], w = r && daRegra(r, n, rng)[0];
    return w ? { tipo: "regra", variante: "comSem", item: { ...itemDe(w, REGRAS[r].cap) }, ordem: embaralhar([0, 1], rng), conceitos: [], explica: NOME_REGRA[r] } : null;
  },
  cartaoRegra(n, rng) {
    const r = regraCom(n, rng)[0], w = r && daRegra(r, n, rng)[0];
    return w ? { tipo: "cartao", variante: "cartaoRegra", frente: { t: w }, tras: { w }, titulo: "Imagine o traço antes de virar", nota: NOME_REGRA[r], item: itemDe(w, n.cap), conceitos: [] } : null;
  },
  cartao(n, rng) {
    const s = sinalDe(n, rng); if (!s) return null;
    const v = rng() < 0.5;
    return { tipo: "cartao", variante: "cartao", titulo: v ? "Que sinal é?" : "Como se escreve?", frente: v ? { s } : { t: s }, tras: v ? { t: s } : { s }, nota: tracarSinal("gregg", s).dica, conceitos: [s] };
  },
  // ---------- sons ----------
  contarSons(n, rng) {
    const w = palavra(n, rng, x => x.length > 2 && pronuncia(x).length !== x.length) ?? palavra(n, rng, x => x.length > 2), k = w && pronuncia(w).length;
    return k ? opcao("contarSons", { titulo: `Quantos sons tem “${w}”?`, ouvir: w, opcoes: textos([k - 1, k, k + 1, w.length].filter((x, i, l) => x > 0 && l.indexOf(x) === i).sort((a, b) => a - b).map(String)), resposta: String(k), motivo: pronuncia(w).map(simbolo).join(" ") }) : null;
  },
  tonica(n, rng) {
    const l = um(conteudo.tonicas, rng), sil = l.slice(0, -1);
    return { tipo: "tocar", variante: "tonica", corrida: true, titulo: "Toque na sílaba mais forte", ouvir: sil.join(""), pecas: sil.map((t, id) => ({ id, v: { t } })), certas: [l.at(-1)], motivo: `${sil.map((s, i) => (i === l.at(-1) ? s.toUpperCase() : s)).join("·")}`, conceitos: [] };
  },
  mudas(n, rng) {
    const [w, q] = um(conteudo.mudas, rng);
    return { tipo: "tocar", variante: "mudas", corrida: true, titulo: "Toque na letra que não tem som", ouvir: w, pecas: [...w].map((t, id) => ({ id, v: { t } })), certas: q, motivo: "Letra sem som não se escreve em Gregg.", conceitos: [] };
  },
  ditongoHiato(n, rng) {
    const { ditongo, hiato } = conteudo.hiatos, l = embaralhar([...embaralhar(ditongo, rng).slice(0, 3).map(w => [w, 0]), ...embaralhar(hiato, rng).slice(0, 3).map(w => [w, 1])], rng);
    return { tipo: "baldes", variante: "ditongoHiato", titulo: "As duas vogais ficam juntas ou se separam?", baldes: ["juntas (pai)", "separadas (sa-í-da)"], itens: l.map(([w, balde], id) => ({ id, v: { t: w }, balde })), conceitos: [] };
  },
  // ---------- escrever ----------
  ...Object.fromEntries(Object.entries({
    tela: {}, guiaSome: { guia: "some" }, sobre: { guia: "fixa" }, consistencia: { vezes: 3 }, semLevantar: { umTraco: true }, tracoSome: { some: true },
    pequeno: { altura: 34 }, inclinada: { inclinada: true }, ditadoTela: { ditado: true }, dica: { dica: true },
  }).map(([k, modo]) => [k, (n, rng) => {
    const w = palavra(n, rng, x => x.length > 2 && (!modo.umTraco || nSinais(x, n))); if (!w) return null;
    return { ...perguntaPalavra(itemDe(w, n.cap), "tela", [], n.ensinados, rng), variante: k, escrita: modo };
  }])),
  laco(n, rng) {
    const w = palavra(n, rng, x => { const r = nSinais(x, n) && sinaisDe(x, n.cap); return r && r.some((s, i) => CIRC.test(s) && i > 0 && i < r.length - 1 && !vogal(r[i - 1]) && !vogal(r[i + 1])); });
    return w ? { ...perguntaPalavra(itemDe(w, n.cap), "tela", [], n.ensinados, rng), variante: "laco", escrita: { mostra: true, aviso: "O círculo fica por dentro da curva. Entre retas, gira no sentido do relógio." } } : null;
  },
  aplicarRegra(n, rng) {
    const r = regraCom(n, rng, id => REGRAS[id].motor !== false)[0], w = r && daRegra(r, n, rng)[0];
    return w ? { ...perguntaPalavra(itemDe(w, n.cap), "tela", [], n.ensinados, rng), variante: "aplicarRegra", escrita: { aviso: `Use a regra: ${NOME_REGRA[r]}` } } : null;
  },
  escreverSinal(n, rng) {
    const s = sinalDe(n, rng, x => SINAL_SOM[x]);
    return s ? { ...perguntaPalavra({ palavra: s, sinais: [s], cap: n.cap, estrito: true }, "tela", [], n.ensinados, rng), variante: "escreverSinal", conceitos: [s] } : null;
  },
  proporcao(n, rng) {
    const l = Object.entries(VIZINHO).filter(([a, b]) => consoante(a) && !a.startsWith("S") && n.ensinados.includes(a) && n.ensinados.includes(b) && tamanhoDe(a) < tamanhoDe(b));
    const p = um(l, rng);
    return p ? { tipo: "medir", variante: "proporcao", sinais: p, razao: +(tamanhoDe(p[1]) / tamanhoDe(p[0])).toFixed(2), conceitos: p } : null;
  },
  numeros(n, rng) {
    const w = um(conteudo.numeros, rng), item = { palavra: w, cap: 18 };
    return rng() < 0.5 ? { tipo: "digitar", variante: "numeros", item, conceitos: [] } : opcao("numeros", { titulo: "Que número é este?", estimulo: { w, cap: 18 }, opcoes: textos([w, ...embaralhar(conteudo.numeros.filter(x => x !== w), rng).slice(0, 3)]), resposta: w, item }, rng);
  },
  // rua, número, cidade e CEP: palavras, maiúsculas e algarismos juntos
  endereco(n, rng) {
    const E = conteudo.enderecos, num = k => String(Math.floor(rng() * 9 * 10 ** (k - 1)) + 10 ** (k - 1)), cep = `0${num(4)}`, fim = num(3);
    const partes = [...um(E.vias, rng).split(" "), num(2 + Math.floor(rng() * 2)), um(E.cidades, rng), "CEP", cep, fim];
    return { tipo: "digitar", variante: "endereco", titulo: "Leia e digite o endereço", frase: partes.map(w => itemDe(w, n.cap)), resposta: `${partes.slice(0, -4).join(" ")}, ${partes.at(-4)}, CEP ${cep}-${fim}`.replace(/ (\d+),/, ", $1,"), conceitos: [] };
  },
  copiarPapel(n, rng) {
    const w = palavra(n, rng, x => x.length > 3);
    return w ? { tipo: "papel", variante: "copiarPapel", item: itemDe(w, n.cap), checklist: true, conceitos: [] } : null;
  },
  abreviando(n, rng) {
    const l = conteudo.temas.find(t => t.id === "dificeis").palavras.split(" "), w = um(l, rng), item = { palavra: w, abrev: 2, cap: 18 };
    return { tipo: "tela", variante: "abreviando", item, pecas: null, escrita: { aviso: "Abrevie: sem vogais, só as duas primeiras consoantes." }, conceitos: [] };
  },
  // ---------- jogos ----------
  labirinto(n, rng) {
    const w = palavra(n, rng, x => { const k = nSinais(x, n); return k >= 4 && k <= 8; }), seq = w && ligados(w, n); if (!seq) return null;
    // caminho sem cruzar a si mesmo numa grade 4 × 4, da palavra; o resto da grade recebe outros sinais
    const T = 4, livres = p => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [p[0] + a, p[1] + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < T && b < T);
    for (let k = 0; k < 60; k++) {
      const cam = [[Math.floor(rng() * T), Math.floor(rng() * T)]];
      while (cam.length < seq.length) { const o = livres(cam.at(-1)).filter(([a, b]) => !cam.some(c => c[0] === a && c[1] === b)); if (!o.length) break; cam.push(um(o, rng)); }
      if (cam.length < seq.length) continue;
      const outros = n.ensinados.filter(s => SINAL_SOM[s] && !seq.includes(s)); if (outros.length < 2) return null;
      const grade = Array.from({ length: T * T }, (_, i) => { const j = cam.findIndex(([a, b]) => b * T + a === i); return j >= 0 ? seq[j] : um(outros, rng); });
      return { tipo: "labirinto", variante: "labirinto", palavra: w, lado: T, grade, seq, inicio: cam[0][1] * T + cam[0][0], item: itemDe(w, n.cap), conceitos: [] };
    }
    return null;
  },
  sudoku(n, rng) {
    const s = embaralhar(n.ensinados.filter(consoante), rng).slice(0, 4); if (s.length < 4) return null;
    const p = embaralhar([0, 1], rng), q = embaralhar([0, 1], rng), base = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]], linhas = [...p, ...q.map(x => x + 2)], sol = linhas.flatMap(i => base[i].map(x => s[x]));
    // tira casas enquanto a solução continua única
    const conta = g => { const i = g.indexOf(null); if (i < 0) return 1; let c = 0; for (const x of s) { const r = Math.floor(i / 4), k = i % 4; if (g.every((y, j) => y !== x || (Math.floor(j / 4) !== r && j % 4 !== k && (Math.floor(j / 8) !== Math.floor(i / 8) || Math.floor((j % 4) / 2) !== Math.floor(k / 2))))) { const h = [...g]; h[i] = x; c += conta(h); if (c > 1) return c; } } return c; };
    let g = [...sol];
    for (const i of embaralhar(sol.map((_, k) => k), rng)) { const h = [...g]; h[i] = null; if (h.filter(x => x === null).length <= 9 && conta(h) === 1) g = h; }
    return { tipo: "sudoku", variante: "sudoku", sinais: s, inicial: g, solucao: sol, conceitos: s };
  },
  cruzada(n, rng) {
    for (let k = 0; k < 30; k++) {
      const a = palavra(n, rng, x => { const k = nSinais(x, n); return k >= 3 && k <= 5; }), sa = a && ligados(a, n); if (!sa) return null;
      const b = palavra(n, rng, x => { const k = x === a ? 0 : nSinais(x, n); return k >= 3 && k <= 5 && sinaisDe(x, n.cap).some(s => sa.includes(s)); }), sb = b && ligados(b, n); if (!sb) continue;
      const s = sa.find(x => sb.includes(x)); if (!s) continue;
      const ia = sa.indexOf(s), ib = sb.indexOf(s);
      const pecas = embaralhar([...sa, ...sb.filter((_, i) => i !== ib)], rng).map((nome, id) => ({ id, nome }));
      return { tipo: "cruzada", variante: "cruzada", deitada: { palavra: a, seq: sa }, empe: { palavra: b, seq: sb }, ia, ib, pecas, conceitos: [] };
    }
    return null;
  },
};
export const ler = (n, rng) => { const w = palavra(n, rng); return w ? perguntaPalavra(itemDe(w, n.cap), "ler", n.palavras, n.ensinados, rng) : null; };
export const montarQ = (n, rng) => { const w = palavra(n, rng, x => x.length > 2), q = w && perguntaPalavra(itemDe(w, n.cap), "montar", n.palavras, n.ensinados, rng); return q?.pecas ? q : null; };
export const digitar = (n, rng) => { const w = palavra(n, rng, x => x.length > 2); return w ? { tipo: "digitar", item: itemDe(w, n.cap) } : null; };
Object.assign(G, { ler, montar: montarQ, digitar });
export { sabeFrase, palavrasDaFrase };

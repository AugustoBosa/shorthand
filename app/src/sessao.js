import { liberada } from "./progresso.js";
import { tracar, tracarSinal } from "./motor/index.js";
import { embaralhar } from "./util.js";
import { questoesDeSom, qSons, qOuvir, qLetras, qArmadilha, armadilhaDo } from "./fonetica/questoes.js";
import { SONS } from "./fonetica/sons.js";

// cap: capítulo do Harter da lição; o motor Gregg só aplica as regras até ele
export const itensDa = licao => licao.palavras.map(p => ({ ...(typeof p === "string" ? { palavra: p } : p), ...(licao.cap && { cap: licao.cap }) }));

// banco: palavras a mais de cada lição, com os sinais já conferidos fora do app (tools/gregg-banco); a sessão só traça as que sorteia
export const itensBanco = licao => (licao.banco ?? []).map(b => ({ ...b, ...(licao.cap && { cap: licao.cap }) }));
export const itensSessao = licao => [...itensDa(licao), ...itensBanco(licao)];
const rotulosDe = (trilha, item) => item.rotulos ?? tracar(trilha.id, item).rotulos;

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
const pergunta = (trilha, item, tipo, pool, aprendidos, rng) => {
  if (tipo === "ler") {
    // alternativas da mesma forma (número com número, frase com frase) confundem de verdade
    // e, dentro da mesma forma, as mais parecidas (tamanho, começo e fim) primeiro: sorteia, depois ordena sem trocar a ordem dos empates
    const outras = embaralhar([...new Set(pool.filter(w => w !== item.palavra))], rng);
    const iguais = outras.filter(w => forma(w) === forma(item.palavra)).sort((a, b) => semelhanca(item.palavra, b) - semelhanca(item.palavra, a));
    return { tipo, item, opcoes: embaralhar([item.palavra, ...[...iguais, ...outras.filter(w => !iguais.includes(w))].slice(0, 3)], rng) };
  }
  const rotulos = tracar(trilha.id, item).rotulos;
  return { tipo, item, pecas: rotulos.length ? pecasDe(rotulos, aprendidos, rng) : null, comSom: alterna++ % 2 === 1 };
};
// sinal isolado: reconhecer o nome pelo desenho ou o desenho pelo nome; distratores parecidos primeiro
export const perguntaSinal = (sinal, modo, saber, rng) => {
  const parecidos = PARES.filter(p => p.includes(sinal)).map(p => p.find(x => x !== sinal));
  const outros = saber.filter(x => x !== sinal && !parecidos.includes(x));
  const dis = [...embaralhar(parecidos.filter(x => saber.includes(x)), rng), ...embaralhar(outros, rng)].slice(0, 3);
  return { tipo: "sinal", sinal, modo, opcoes: embaralhar([sinal, ...dis], rng) };
};
// a palavra muda com a regra do capítulo? (só então vale perguntar "qual segue a regra?")
const mudaComARegra = (trilha, item) => {
  if (item.regra !== undefined) return item.regra;
  if (!(item.cap > 1)) return false;
  const [a, b] = [tracar(trilha.id, item).montado, tracar(trilha.id, { ...item, cap: item.cap - 1 }).montado];
  return !!a && !!b && JSON.stringify(a) !== JSON.stringify(b); // as duas formas precisam existir para aparecer na tela
};
// parear: os sinais novos da etapa + parecidos/conhecidos até 4, nomes em outra ordem
export const perguntaParear = (novos, saber, rng) => {
  const extras = embaralhar(saber.filter(x => !novos.includes(x)), rng);
  const sinais = embaralhar([...novos, ...extras].slice(0, Math.max(4, novos.length)), rng);
  return { tipo: "parear", sinais, nomes: embaralhar(sinais, rng) };
};
// para o curso novo: a mesma pergunta de palavra, sempre no Gregg
export const perguntaPalavra = (item, tipo, pool, aprendidos, rng) => pergunta({ id: "gregg" }, item, tipo, pool, aprendidos, rng);
const ensinados = (trilha, ate) => trilha.licoes.slice(0, ate).flatMap(l => l.sinaisNovos);

// rampa fácil → difícil: um terço lendo, depois montando, o resto escrevendo (tela e papel se alternam)
export const rampa = n => {
  const ler = Math.ceil(n / 3), montar = Math.round((n - ler) / 2);
  return Array.from({ length: n }, (_, k) => k < ler ? "ler" : k < ler + montar ? "montar" : (k - ler - montar) % 2 ? "papel" : "tela");
};

const POR_ETAPA = 3; // sinais novos por etapa
const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

// A lição vira etapas de até 3 sinais novos. Cada etapa mostra os cartões na hora e só cobra palavras
// escritas com o que já foi ensinado; a última etapa cobra a lição toda. Etapa sem palavra possível
// passa os cartões para a seguinte. `antigas`: itens de lições anteriores; 1 entra no meio da sessão.
// níveis 2 e 3 da lição: sem cartões, só prática. 2 = montar e traçar; 3 = de memória (digitar e escrever)
const NIVEIS = {
  2: ["montar", "completar", "montar", "regra", "completar", "montar", "regra", "tela", "montar", "tela"],
  4: ["ler", "montar", "completar", "ler", "digitar", "montar", "tela", "regra", "digitar", "papel", "regra", "tela"], // desafio da seção
  3: ["digitar", "tela", "digitar", "papel", "regra", "tela", "digitar", "papel", "ler", "tela"],
};
function filaDoNivel(trilha, indice, nivel, itens, pool, saber, rng) {
  const regras = trilha.id === "gregg" ? embaralhar(itens.filter(it => mudaComARegra(trilha, it)), rng) : [];
  let r = 0, ordem = [];
  const proximo = () => { if (!ordem.length) ordem = embaralhar(itens, rng); return ordem.pop(); };
  const trocarPor = nivel > 1 ? NIVEIS[nivel].indexOf(nivel === 3 ? "ler" : "montar") : -1; // 1 slot vira "como esta palavra soa?"
  return NIVEIS[nivel].map((tipo, k) => {
    if (k === trocarPor && trilha.id === "gregg") {
      const q = embaralhar(itens, rng).map(it => qSons(it.palavra, rng)).find(Boolean);
      if (q) return q;
    }
    if (tipo === "regra") {
      if (!regras.length) return pergunta(trilha, proximo(), "montar", pool, saber, rng);
      return { tipo, item: regras[r++ % regras.length], ordem: embaralhar([0, 1], rng) };
    }
    const item = proximo();
    if (tipo === "digitar") return { tipo, item };
    if (tipo === "completar") {
      const rotulos = tracar(trilha.id, item).rotulos;
      if (rotulos.length < 3) return pergunta(trilha, item, "montar", pool, saber, rng);
      const falta = Math.floor(rng() * rotulos.length);
      return { tipo, item, falta, opcoes: perguntaSinal(rotulos[falta], "desenho", saber, rng).opcoes };
    }
    return pergunta(trilha, item, tipo, pool, saber, rng);
  });
}

// desafio da seção: mistura as palavras de todas as lições dela (índices de..ate), sem cartões
export function montarDesafio(trilha, de, ate, rng = Math.random) {
  if (trilha.licoes.slice(de, ate + 1).every(l => l.fonetica)) return montarFonetica(trilha, ate, rng, 3);
  const itens = trilha.licoes.slice(de, ate + 1).flatMap(itensSessao);
  const pool = trilha.licoes.slice(0, ate + 1).flatMap(itensSessao).map(i => i.palavra);
  return filaDoNivel(trilha, ate, 4, itens, pool, ensinados(trilha, ate + 1), rng);
}

// lição só de sons (bloco antes dos sinais): nada de sinal nem palavra escrita.
// nível 1: etapas de 3 sons, cada uma com os cartões dos sons, "que som é?" de cada um, 1 armadilha e 1 "como soa?".
// níveis 2 e 3: 10 questões sem cartão; o 3 mistura os sons de todas as lições de som até esta.
export function montarFonetica(trilha, indice, rng = Math.random, nivel = 1) {
  const licao = trilha.licoes[indice];
  const ate = trilha.licoes.slice(0, indice + 1).filter(l => l.fonetica);
  const sons = nivel === 3 ? ate.flatMap(l => l.sons) : licao.sons;
  const exemplos = nivel === 3 ? ate.flatMap(l => l.exemplos ?? []) : licao.exemplos ?? [];
  const armadilha = id => qLetras(id, rng) ?? qArmadilha(armadilhaDo(id), rng);
  const comoSoa = ids => embaralhar(exemplos, rng).map(w => qSons(w, rng)).filter(q => q && (!ids || q.bonus.some(b => ids.includes(b))));
  if (nivel === 1) {
    const grupos = chunk(sons, POR_ETAPA);
    return grupos.flatMap((g, ei) => {
      const qs = [...g.map(id => qOuvir(id, rng)), g.map(armadilha).find(Boolean), comoSoa(g)[0]].filter(Boolean);
      return qs.map((x, k) => (k === 0 ? { ...x, novosSons: g, etapa: ei + 1, etapas: grupos.length } : x));
    });
  }
  const mistas = [...embaralhar(sons, rng).map(armadilha).filter(Boolean).slice(0, 4), ...comoSoa().slice(0, 4)];
  const ouvir = embaralhar(sons, rng).map(id => qOuvir(id, rng));
  return embaralhar([...mistas, ...ouvir].slice(0, 10), rng);
}

export function montarSessao(trilha, indice, rng = Math.random, total = 12, antigas = [], nivel = 1) {
  const licao = trilha.licoes[indice];
  if (licao.fonetica) return montarFonetica(trilha, indice, rng, nivel);
  const itens = itensSessao(licao);
  const pool = trilha.licoes.slice(0, indice + 1).flatMap(itensSessao).map(i => i.palavra);
  const aprendidos = ensinados(trilha, indice + 1);
  const velha = antigas.find(i => !itens.some(x => x.palavra === i.palavra));
  const comRevisao = fila => {
    if (velha && fila.length >= 5) fila.splice(2 + Math.floor(rng() * (fila.length - 3)), 0, { ...pergunta(trilha, velha, "ler", pool, aprendidos, rng), revisao: true });
    return fila;
  };
  if (nivel > 1) return comRevisao(filaDoNivel(trilha, indice, nivel, itens, pool, aprendidos, rng));
  const grupos = chunk(licao.sinaisNovos, POR_ETAPA);
  const etapas = [];
  let pendentes = [], sabidos = new Set(ensinados(trilha, indice));
  grupos.forEach((g, i) => {
    pendentes = [...pendentes, ...g];
    g.forEach(x => sabidos.add(x));
    const ultima = i === grupos.length - 1;
    const prontos = ultima ? itens : itens.filter(it => rotulosDe(trilha, it).every(r => sabidos.has(r)) && rotulosDe(trilha, it).some(r => pendentes.includes(r)));
    if (!prontos.length) return;
    etapas.push({ novos: pendentes, itens: prontos, saber: [...sabidos] });
    pendentes = [];
  });
  if (!etapas.length) etapas.push({ novos: [], itens, saber: aprendidos });
  const por = Math.max(3, Math.round(total / etapas.length));
  const fila = etapas.flatMap(({ novos, itens: prontos, saber }, ei) => {
    const ordem = [];
    while (ordem.length < por) ordem.push(...embaralhar(prontos, rng));
    const doze = ordem.slice(0, por).sort((a, b) => tracar(trilha.id, a).rotulos.length - tracar(trilha.id, b).rotulos.length);
    // cada etapa apresenta os sinais novos: reconhecer o 1º, parear todos (se 2+) e contornar o último
    const nv = novos.filter(x => tracarSinal(trilha.id, x).montado && saber.length > 1);
    const sinais = !nv.length ? [] : [
      perguntaSinal(nv[0], "nome", saber, rng),
      ...(nv.length > 1 ? [perguntaParear(nv, saber, rng)] : []),
      { ...perguntaSinal(nv.at(-1), "nome", saber, rng), tipo: "contornar" },
    ];
    // lição de regra (quase sem sinal novo): até 2 questões de ler pedem a forma que segue a regra do capítulo
    const regras = (trilha.id === "gregg" && novos.length < 2 ? embaralhar(prontos.filter(it => mudaComARegra(trilha, it)), rng) : []).slice(0, 2);
    const tipos = rampa(por);
    const slots = tipos.map((t, k) => (t === "ler" ? k : -1)).filter(k => k >= 0).slice(-regras.length || undefined);
    // 1 questão de ler vira "ler e digitar" (a última que sobrar) e 1 de montar vira "qual sinal falta?"
    const sobra = tipos.map((t, k) => (t === "ler" && !slots.includes(k) ? k : -1)).filter(k => k >= 0);
    const digitar = sobra.length >= 2 ? sobra.at(-1) : -1;
    const completar = por >= 6 ? tipos.indexOf("montar") : -1;
    const ultima = ei === etapas.length - 1;
    const sons = questoesDeSom({ novos, saber, sons: licao.sons, etapa: ei, palavras: prontos.map(i => i.palavra), rng });
    const qs = [...sinais, ...sons, ...tipos.map((tipo, k) => {
      if (slots.includes(k) && regras.length) return { tipo: "regra", item: regras[slots.indexOf(k)], ordem: embaralhar([0, 1], rng) };
      if (k === digitar) return { tipo: "digitar", item: doze[k] };
      const rotulos = k === completar ? tracar(trilha.id, doze[k]).rotulos : [];
      if (rotulos.length >= 3) {
        const falta = Math.floor(rng() * rotulos.length);
        return { tipo: "completar", item: doze[k], falta, opcoes: perguntaSinal(rotulos[falta], "desenho", saber, rng).opcoes };
      }
      return pergunta(trilha, doze[k], tipo, pool, saber, rng);
    })];
    // etapas curtas (3 questões) não têm espaço para trocar: a última ganha as duas de lambuja
    if (por < 6 && ultima) {
      const it = doze.at(-1), rotulos = tracar(trilha.id, it).rotulos;
      if (rotulos.length >= 3) {
        const falta = Math.floor(rng() * rotulos.length);
        qs.splice(Math.max(0, qs.findIndex(x => x.tipo === "montar")), 0, { tipo: "completar", item: it, falta, opcoes: perguntaSinal(rotulos[falta], "desenho", saber, rng).opcoes });
      }
      qs.splice(qs.findIndex(x => x.tipo === "ler") + 1, 0, { tipo: "digitar", item: doze[0] });
    }
    return qs.map((x, k) => (k === 0 && novos.length ? { ...x, novos, etapa: ei + 1, etapas: etapas.length } : x)); // os cartões abrem a etapa
  });
  return comRevisao(fila);
}

const ESCRITA = ["tela", "montar", "papel"];
// revisão: as palavras pendentes, na ordem dada; distratores vêm da trilha toda
// ditado: palavras das lições já liberadas, sem repetir (pode vir menos que n)
// faixa = [de, ate] limita o ditado às lições de uma seção
export const palavrasDoDitado = (trilha, progresso, n = 10, rng = Math.random, faixa = null) =>
  embaralhar(trilha.licoes.filter((_, i) => liberada(trilha, progresso, i) && (!faixa || (i >= faixa[0] && i <= faixa[1]))).flatMap(itensSessao), rng).slice(0, n);

export const revisaveis = (trilha, palavras) => palavras.map(w => trilha.licoes.flatMap(itensSessao).find(i => i.palavra === w)).filter(Boolean);

export function montarRevisao(trilha, palavras, rng = Math.random, total = 10, sinais = [], sons = []) {
  const todos = trilha.licoes.flatMap(itensSessao);
  const itens = revisaveis(trilha, palavras).slice(0, total);
  const pool = todos.map(i => i.palavra), aprendidos = ensinados(trilha);
  const doSinal = sinais.filter(x => tracarSinal(trilha.id, x).montado && aprendidos.includes(x)).slice(0, 4)
    .map((x, i) => perguntaSinal(x, i % 2 ? "desenho" : "nome", aprendidos, rng));
  const doItem = itens.map((item, k) => pergunta(trilha, item, k % 2 === 0 ? "ler" : ESCRITA[((k - 1) / 2) % 3], pool, aprendidos, rng));
  const doSom = sons.filter(x => SONS[x]).slice(0, 2).map(x => qOuvir(x, rng)); // sons a rever: ouvir e dizer o som
  return [...doSom, ...doSinal, ...doItem]; // os sons e sinais fracos vêm antes: são a base das palavras
}

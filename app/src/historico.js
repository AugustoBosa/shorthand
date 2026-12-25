// Histórico completo: um evento por resposta. Funções puras + IndexedDB (só no navegador; os testes não tocam nele).

// traço do dedo reduzido a ~n pontos inteiros (o suficiente para redesenhar no histórico)
export function reduzirTracos(tracos, n = 50) {
  const total = tracos.reduce((s, t) => s + t.length, 0), passo = Math.max(1, Math.ceil(total / n));
  return tracos.map(t => t.filter((_, i) => i % passo === 0 || i === t.length - 1).map(([x, y]) => [Math.round(x), Math.round(y)]));
}

// o que a questão perguntou, ofereceu e esperava
export function resumo(q) {
  return {
    tipo: q.tipo,
    modo: q.modo ?? null,
    ...(q.variante && { variante: q.variante }),
    ...(q.item && { palavra: q.item.palavra }),
    pergunta: q.pergunta ?? q.titulo ?? q.item?.palavra ?? q.palavra ?? q.ex ?? q.alvo ?? q.sinal ?? q.sinais?.join(" ") ?? "",
    opcoes: q.opcoes ?? null,
    gabarito: q.resposta ?? q.item?.palavra ?? q.sinal ?? q.sinais?.join(" ") ?? null,
    conceitos: q.conceitos ?? (q.tipo === "som" ? q.sons : q.sinal ? [q.sinal] : q.sinais ?? []),
  };
}

export const eventoDe = (q, r, ctx) => ({
  ts: Date.now(), ...ctx, ...resumo(q),
  dada: r.dada ?? null, certo: !!r.certo, tempoMs: r.tempoMs ?? null, limiteMs: q.limiteMs ?? null,
  ...(r.gabarito && { gabarito: r.gabarito }),
  estourou: !!r.estourou, tentativa: r.tentativa ?? 1,
  // só quando há: resultado de cada sinal escrito, certeza declarada e causa do erro apontada pela pessoa
  ...(r.partes?.length && { partes: r.partes }), ...(r.certeza !== undefined && { certeza: r.certeza }), ...(r.causa && { causa: r.causa }),
});

// o que cada resposta diz sobre cada sinal ou som: [conceito, acertou]. A escrita conta sinal a sinal
export const porConceito = e => {
  if (e.partes?.length) return e.partes.map(p => [p.s, p.ok]);
  if (e.tipo === "parear" && Array.isArray(e.dada)) return (e.conceitos ?? []).map(c => [c, !e.dada.includes(c)]);
  return (e.conceitos ?? []).map(c => [c, e.certo]);
};
// quanto tempo cada sinal leva para ser reconhecido (mediana das últimas 10 certas), do mais lento ao mais rápido
export function reacoes(eventos) {
  const por = new Map();
  for (const e of eventos) if (e.tipo === "sinal" && e.certo && e.tentativa === 1 && e.tempoMs) por.set(e.gabarito, [...(por.get(e.gabarito) ?? []), e.tempoMs]);
  return [...por].map(([s, l]) => { const u = l.slice(-10).sort((a, b) => a - b); return { s, ms: u[u.length >> 1], n: l.length }; }).sort((a, b) => b.ms - a.ms);
}
// nível de leitura, à moda do xadrez: cada palavra lida é um "adversário" tão forte quanto comprida.
// ponytail: força pela contagem de letras; trocar pela taxa de acerto real quando houver dados de muita gente
export function nivelDeLeitura(eventos) {
  let r = 1000, n = 0;
  for (const e of eventos) if (e.palavra && e.tentativa === 1 && ["ler", "digitar", "opcao"].includes(e.tipo)) { const d = 760 + 60 * Math.min(12, e.palavra.length); r += 24 * ((e.certo ? 1 : 0) - 1 / (1 + 10 ** ((d - r) / 400))); n++; }
  return n < 20 ? null : Math.round(r);
}
// matriz de trocas: quantas vezes cada sinal saiu como outro (reconhecendo ou escrevendo)
export function trocas(eventos) {
  const m = new Map(), soma = (de, para) => { const k = `${de}|${para}`; m.set(k, (m.get(k) ?? 0) + 1); };
  for (const e of eventos) if (e.tentativa === 1) {
    if (e.partes) e.partes.forEach(p => { if (!p.ok && p.p) soma(p.s, p.p); });
    else if (!e.certo && ["sinal", "contornar", "completar"].includes(e.tipo) && typeof e.dada === "string" && e.conceitos?.length === 1) soma(e.conceitos[0], e.dada);
  }
  return [...m].map(([k, n]) => { const [de, para] = k.split("|"); return { de, para, n }; }).filter(x => x.de !== x.para).sort((a, b) => b.n - a.n);
}

// pares que a pessoa troca (deu b quando era p). Ativo = 3+ trocas entre as 10 últimas 1ªs tentativas daquele par
export function confusoes(eventos) {
  // só perguntas cujo gabarito é o próprio som (nas de armadilha o gabarito é um símbolo IPA, não um id)
  const primeiras = eventos.filter(e => e.tentativa === 1 && e.conceitos?.length === 1 && e.conceitos[0] === e.gabarito);
  const pares = new Map();
  for (const e of primeiras) {
    if (!e.certo && typeof e.gabarito === "string" && typeof e.dada === "string" && e.dada !== e.gabarito) {
      const par = [e.gabarito, e.dada].sort();
      pares.set(par.join("|"), par);
    }
  }
  return [...pares.values()]
    .map(par => ({ par, vezes: primeiras.filter(e => par.includes(e.gabarito)).slice(-10).filter(e => !e.certo && e.dada !== e.gabarito && par.includes(e.dada)).length }))
    .filter(c => c.vezes >= 3)
    .sort((a, b) => b.vezes - a.vezes);
}

// conceitos (sons, sinais, regras) com `min` erros ou mais nas 5 últimas 1ªs tentativas
export function fracos(eventos, min = 2) {
  const por = new Map();
  for (const e of eventos) if (e.tentativa === 1) for (const [c, ok] of porConceito(e)) por.set(c, [...(por.get(c) ?? []), ok]);
  return [...por].filter(([, l]) => l.slice(-5).filter(x => !x).length >= min).map(([c]) => c);
}

// filtros da tela do histórico: módulo, sinal/som (conceitos) e só os erros
export const filtrar = (eventos, { modulo = "", sinal = "", soErros = false } = {}) =>
  eventos.filter(e => (!soErros || !e.certo) && (!modulo || e.modulo === modulo) && (!sinal || (e.conceitos ?? []).includes(sinal) || !!e.partes?.some(p => p.s === sinal)));

// o arquivo importado vem de fora: confere a forma antes de aceitar (modulo e passo são null nas rodadas de revisão/desafio)
export const historicoValido = l => Array.isArray(l) && l.every(e => !!e && Number.isFinite(e.ts) && typeof e.certo === "boolean" && Number.isInteger(e.tentativa) && Array.isArray(e.conceitos ?? []) && Array.isArray(e.partes ?? []) && (e.pergunta == null || typeof e.pergunta === "string") && typeof e.tipo === "string" && [e.modulo, e.passo].every(c => c === null || typeof c === "string"));

// IndexedDB: um banco, uma loja, chave automática
const BANCO = "taquigrafia-historico", LOJA = "eventos";
function abrir() {
  return new Promise((ok, falha) => {
    const r = indexedDB.open(BANCO, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(LOJA, { autoIncrement: true });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => falha(r.error);
  });
}
async function transacao(modo, fazer) {
  const db = await abrir();
  return new Promise((ok, falha) => {
    const t = db.transaction(LOJA, modo), pedido = fazer(t.objectStore(LOJA));
    t.oncomplete = () => { db.close(); ok(pedido?.result); };
    t.onerror = () => { db.close(); falha(t.error); };
    t.onabort = () => { db.close(); falha(t.error); };
  });
}
export const gravar = e => transacao("readwrite", s => s.add(e));
export const listar = () => transacao("readonly", s => s.getAll());
export const substituir = lista => transacao("readwrite", s => { s.clear(); lista.forEach(e => s.add(e)); });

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
    pergunta: q.pergunta ?? q.item?.palavra ?? q.palavra ?? q.ex ?? q.alvo ?? q.sinal ?? q.sinais?.join(" ") ?? "",
    opcoes: q.opcoes ?? null,
    gabarito: q.resposta ?? q.item?.palavra ?? q.sinal ?? q.sinais?.join(" ") ?? null,
    conceitos: q.conceitos ?? (q.tipo === "som" ? q.sons : q.sinal ? [q.sinal] : q.sinais ?? []),
  };
}

export const eventoDe = (q, r, ctx) => ({
  ts: Date.now(), ...ctx, ...resumo(q),
  dada: r.dada ?? null, certo: !!r.certo, tempoMs: r.tempoMs ?? null, limiteMs: q.limiteMs ?? null,
  estourou: !!r.estourou, tentativa: r.tentativa ?? 1,
});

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
  for (const e of eventos) if (e.tentativa === 1) for (const c of e.conceitos ?? []) por.set(c, [...(por.get(c) ?? []), e.certo]);
  return [...por].filter(([, l]) => l.slice(-5).filter(x => !x).length >= min).map(([c]) => c);
}

// filtros da tela do histórico: módulo, sinal/som (conceitos) e só os erros
export const filtrar = (eventos, { modulo = "", sinal = "", soErros = false } = {}) =>
  eventos.filter(e => (!soErros || !e.certo) && (!modulo || e.modulo === modulo) && (!sinal || (e.conceitos ?? []).includes(sinal)));

// o arquivo importado vem de fora: confere a forma antes de aceitar (modulo e passo são null nas rodadas de revisão/desafio)
export const historicoValido = l => Array.isArray(l) && l.every(e => !!e && Number.isFinite(e.ts) && typeof e.certo === "boolean" && Number.isInteger(e.tentativa) && Array.isArray(e.conceitos ?? []) && (e.pergunta == null || typeof e.pergunta === "string") && typeof e.tipo === "string" && [e.modulo, e.passo].every(c => c === null || typeof c === "string"));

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

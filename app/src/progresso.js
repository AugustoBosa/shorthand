const CHAVE = "taquigrafia:v1";
const LIMITE = 2000; // ponytail: guarda só as últimas respostas; a revisão espaçada resume por palavra em `revisao`

export const vazio = () => ({ xp: 0, sequencia: { dias: 0, ultimoDia: null }, licoes: {}, respostas: [], revisao: {} });

export function hoje(d = new Date()) {
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function somaDias(dia, n) {
  const [a, m, d] = dia.split("-").map(Number);
  return hoje(new Date(a, m - 1, d + n));
}
const ontemDe = dia => somaDias(dia, -1);

// revisão espaçada (Leitner): acerto sobe uma caixa, erro volta à 0 e fica pendente hoje
const INTERVALOS = [1, 2, 4, 7, 15, 30];
function revisar(revisao = {}, chave, acertou, dia) {
  const caixa = acertou ? Math.min((revisao[chave]?.caixa ?? 0) + 1, INTERVALOS.length) : 0;
  return { ...revisao, [chave]: { caixa, proxima: acertou ? somaDias(dia, INTERVALOS[caixa - 1]) : dia } };
}
export const pendentes = (p, sistema, dia = hoje()) => Object.entries(p.revisao ?? {})
  .filter(([k, r]) => k.startsWith(sistema + ":") && r.proxima <= dia)
  .sort((a, b) => a[1].proxima.localeCompare(b[1].proxima))
  .map(([k]) => k.slice(sistema.length + 1));

// o arquivo importado vem de fora: confere a forma antes de aceitar
export function valido(p) {
  return !!p && typeof p === "object" && !Array.isArray(p)
    && Number.isFinite(p.xp) && p.xp >= 0
    && !!p.sequencia && Number.isInteger(p.sequencia.dias) && p.sequencia.dias >= 0
    && (p.sequencia.ultimoDia === null || /^\d{4}-\d{2}-\d{2}$/.test(p.sequencia.ultimoDia))
    && !!p.licoes && typeof p.licoes === "object" && !Array.isArray(p.licoes)
    && Array.isArray(p.respostas)
    && (p.meta === undefined || (Number.isInteger(p.meta) && p.meta > 0))
    && (p.protecoes === undefined || (Number.isInteger(p.protecoes) && p.protecoes >= 0 && p.protecoes <= MAX_PROTECOES))
    && (p.ditados === undefined || (Array.isArray(p.ditados) && p.ditados.every(d => Number.isFinite(d?.ppm) && Number.isFinite(d?.acertos) && d?.total > 0)))
    && (p.hoje === undefined || (!!p.hoje && Number.isFinite(p.hoje.xp) && /^\d{4}-\d{2}-\d{2}$/.test(p.hoje.dia)))
    && (p.sinais === undefined || (!!p.sinais && typeof p.sinais === "object" && !Array.isArray(p.sinais) && Object.values(p.sinais).every(r => Number.isInteger(r?.caixa) && /^\d{4}-\d{2}-\d{2}$/.test(r?.proxima))))
    && (p.revisao === undefined || (!!p.revisao && typeof p.revisao === "object" && !Array.isArray(p.revisao)
      && Object.values(p.revisao).every(r => Number.isInteger(r?.caixa) && /^\d{4}-\d{2}-\d{2}$/.test(r?.proxima))))
    && (p.curso === undefined || (!!p.curso && typeof p.curso === "object" && !!p.curso.modulos && typeof p.curso.modulos === "object" && !!p.curso.unidades && typeof p.curso.unidades === "object"));
}

export function carregar(armazem = localStorage) {
  try {
    const p = JSON.parse(armazem.getItem(CHAVE));
    return valido(p) ? p : vazio();
  } catch {
    return vazio();
  }
}
export const salvar = (p, armazem = localStorage) => armazem.setItem(CHAVE, JSON.stringify(p));

// domínio por sinal: mesma caixa de Leitner das palavras, mais a contagem de acertos e erros
export function registrarSinais(p, nomes, sistema, acertou, dia = hoje()) {
  const sinais = { ...p.sinais };
  for (const nome of new Set(nomes)) {
    const k = `${sistema}:${nome}`, ant = sinais[k] ?? { acertos: 0, erros: 0 };
    sinais[k] = { ...revisar({ [k]: ant }, k, acertou, dia)[k], acertos: ant.acertos + (acertou ? 1 : 0), erros: ant.erros + (acertou ? 0 : 1) };
  }
  return { ...p, sinais };
}
export const pendentesSinais = (p, sistema, dia = hoje()) => Object.entries(p.sinais ?? {})
  .filter(([k, r]) => k.startsWith(sistema + ":") && r.proxima <= dia)
  .sort((a, b) => a[1].proxima.localeCompare(b[1].proxima))
  .map(([k]) => k.slice(sistema.length + 1));
// Limiares de domínio, em caixas de Leitner (INTERVALOS = 1, 2, 4, 7, 15, 30 dias). Escolha nossa, não medida:
// caixa 3 = 3 acertos seguidos, o que espaça a revisão para 4 dias; é onde o sinal deixa de ser "de ontem".
export const CAIXA_DOMINADO = 3;
// novo (nunca visto) | fraco (errou por último) | aprendendo | dominado
export const dominio = (p, sistema, nome) => {
  const r = p.sinais?.[`${sistema}:${nome}`];
  return !r ? "novo" : r.caixa === 0 ? "fraco" : r.caixa < CAIXA_DOMINADO ? "aprendendo" : "dominado";
};

export function registrarResposta(p, { palavra, sistema, acertou }, dia = hoje()) {
  return { ...p, respostas: [...p.respostas, { palavra, sistema, acertou, data: dia }].slice(-LIMITE),
    revisao: revisar(p.revisao, `${sistema}:${palavra}`, acertou, dia) };
}

// níveis da lição: 1 reconhecer, 2 montar e traçar, 3 de memória. Entradas antigas (só `concluida`) valem nível 1.
export const NIVEIS_PARA_LIBERAR = 1; // quantos níveis liberam a próxima lição (sugestão do plano: 2; 1 não trava quem já tinha progresso)
export const nivelDe = p => p?.nivel ?? (p?.concluida ? 1 : 0);

export function concluirLicao(p, licaoId, acertos, dia = hoje(), nivel = 1) {
  const xpGanho = 10 + acertos;
  const { dias, ultimoDia } = p.sequencia;
  // um dia perdido não quebra a sequência se houver proteção (ganha-se 1 a cada 7 dias seguidos, até 2)
  const perdoado = ultimoDia === somaDias(dia, -2) && (p.protecoes ?? 0) > 0;
  const novosDias = ultimoDia === dia ? dias : ultimoDia === ontemDe(dia) || perdoado ? dias + 1 : 1;
  const ganhou = novosDias > dias && novosDias % 7 === 0;
  const protecoes = Math.min(MAX_PROTECOES, (p.protecoes ?? 0) - (perdoado ? 1 : 0) + (ganhou ? 1 : 0));
  const melhor = Math.max(acertos, p.licoes[licaoId]?.melhor ?? 0);
  return {
    xpGanho,
    progresso: {
      ...p,
      xp: p.xp + xpGanho,
      sequencia: { dias: novosDias, ultimoDia: dia },
      protecoes,
      hoje: { dia, xp: xpHoje(p, dia) + xpGanho },
      licoes: licaoId ? { ...p.licoes, [licaoId]: { concluida: true, melhor, nivel: Math.max(nivel, nivelDe(p.licoes[licaoId])) } } : p.licoes, // null = revisão
    },
  };
}

export function sequenciaAtual(p, dia = hoje()) {
  const { dias, ultimoDia } = p.sequencia;
  return ultimoDia === dia || ultimoDia === ontemDe(dia) || (ultimoDia === somaDias(dia, -2) && (p.protecoes ?? 0) > 0) ? dias : 0;
}

// hábito: meta de XP por dia, proteção da sequência e velocidade do ditado
export const MAX_PROTECOES = 2;
export const METAS = [10, 20, 30, 50];
export const metaDe = p => p.meta ?? 20;
export const xpHoje = (p, dia = hoje()) => (p.hoje?.dia === dia ? p.hoje.xp : 0);
export const definirMeta = (p, meta) => ({ ...p, meta });
export const registrarDitado = (p, { sistema, ppm, acertos, total }, dia = hoje()) => ({ ...p, ditados: [...(p.ditados ?? []), { sistema, ppm, acertos, total, data: dia }].slice(-30) });
// registro semanal: por semana (começa na segunda), quantos ditados e o melhor ritmo com 80% ou mais
export const segundaDe = dia => { const d = new Date(`${dia}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
export function semanasDeDitado(p, sistema) {
  const m = new Map();
  for (const d of (p.ditados ?? []).filter(x => x.sistema === sistema)) {
    const k = segundaDe(d.data), s = m.get(k) ?? { semana: k, ditados: 0, melhor: 0 };
    s.ditados++;
    if (d.acertos / d.total >= 0.8) s.melhor = Math.max(s.melhor, d.ppm);
    m.set(k, s);
  }
  return [...m.values()].sort((a, b) => b.semana.localeCompare(a.semana));
}
// a maior velocidade em que acertou pelo menos 80%
export const melhorVelocidade = (p, sistema) => Math.max(0, ...(p.ditados ?? []).filter(d => d.sistema === sistema && d.acertos / d.total >= 0.8).map(d => d.ppm));

// lição já começada continua livre (quem fez a lição 1 antes do bloco de sons entrar não fica trancado)
export const liberada = (trilha, p, indice) => indice === 0 || nivelDe(p.licoes[trilha.licoes[indice - 1].id]) >= NIVEIS_PARA_LIBERAR || nivelDe(p.licoes[trilha.licoes[indice].id]) >= 1;
// o nível que a lição pode abrir agora: no máximo o seguinte ao feito, até 3
export const nivelLiberado = (p, licaoId) => Math.min(3, nivelDe(p.licoes[licaoId]) + 1);

export const exportar = p => JSON.stringify(p, null, 2);
export function importar(texto) {
  const p = JSON.parse(texto);
  if (!valido(p)) throw new Error("Arquivo de progresso inválido.");
  return p;
}

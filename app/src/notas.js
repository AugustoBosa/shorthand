// Log de correções: o que a pessoa apontou de errado no app, com o que o app usou na hora. Fica só neste navegador até ser baixado.
import { resumo } from "./historico.js";
import { tracar } from "./motor/index.js";
import { pronuncia } from "./fonetica/pronuncia.js";
import { simbolo } from "./fonetica/sons.js";

const CHAVE = "taquigrafia:notas";
export const TIPOS = { pronuncia: "Pronúncia", sinal: "Sinal ou traço", resposta: "Resposta do exercício", texto: "Texto ou explicação", outro: "Outro" };
export const VERSAO = typeof __VERSAO__ === "undefined" ? "teste" : __VERSAO__;

export function lerNotas(armazem = localStorage) {
  try { const l = JSON.parse(armazem.getItem(CHAVE)); return Array.isArray(l) ? l.filter(n => n && typeof n.id === "string" && TIPOS[n.tipo]) : []; } catch { return []; }
}
// false = o navegador não deixou guardar (cheio ou bloqueado): quem chama avisa
export function guardarNotas(l, armazem = localStorage) {
  try { armazem.setItem(CHAVE, JSON.stringify(l)); return true; } catch { return false; }
}
export const criarNota = (n, armazem) => guardarNotas([...lerNotas(armazem), n], armazem);
export const mudarNota = (id, muda, armazem) => guardarNotas(lerNotas(armazem).map(n => (n.id === id ? { ...n, ...muda } : n)), armazem);

const tecnico = item => {
  if (!item?.palavra) return {};
  const r = {};
  try { r.sinais = tracar("gregg", item).rotulos.join(" · "); } catch { /* palavra que o motor não traça */ }
  if (/^\p{L}+$/u.test(item.palavra)) r.som = pronuncia(item.palavra).map(simbolo).join(" ");
  return r;
};
let serie = 0;
// questao: a do exercício aberto (null nas telas sem exercício); palavra: a que a pessoa digitou
export function notaDe({ questao = null, onde = {}, tela = "", tipo, comentario = "", palavra = "", automatica = false }, agora = new Date()) {
  const q = questao && resumo(questao), item = questao?.item ?? { palavra: (palavra || q?.palavra || questao?.palavra || questao?.ex || "").trim().toLowerCase() };
  return {
    id: `${agora.getTime()}-${++serie}`, data: agora.toISOString(), versao: VERSAO, tela, modulo: onde.modulo ?? null, passo: onde.passo ?? null,
    exercicio: q ? [q.tipo, q.variante ?? q.modo].filter(Boolean).join("/") : null, palavra: item.palavra || null, capitulo: item.cap ?? null,
    pergunta: q?.pergunta || null, dada: null, gabarito: q?.gabarito ?? null, ...tecnico(item),
    tipo, comentario: comentario.trim(), automatica, resolvida: false,
  };
}

const linha = v => String(Array.isArray(v) ? (Array.isArray(v[0]) ? "desenho" : v.join(" · ")) : v).replace(/\s+/g, " ");
// arquivo para ler e para colar numa conversa: abertas por tipo e palavra, resolvidas no fim, e os dados em JSON
export function paraMd(notas, agora = new Date()) {
  const abertas = notas.filter(n => !n.resolvida), feitas = notas.filter(n => n.resolvida);
  const bloco = n => [`- **${n.palavra ?? "(sem palavra)"}**${n.comentario ? `: ${linha(n.comentario)}` : n.automatica ? ": “falo diferente”, contou como certo" : ""}`,
    ...[["Onde", [n.modulo, n.passo, n.exercicio].filter(Boolean).join(" / ") || n.tela], ["Pergunta", n.pergunta !== n.palavra && n.pergunta], ["Resposta dada", n.dada], ["Gabarito do app", n.gabarito !== n.palavra && n.gabarito], ["Som no app", n.som], ["Sinais no app", n.sinais && `${n.sinais}${n.capitulo ? ` (cap. ${n.capitulo})` : ""}`], ["Quando", `${n.data.slice(0, 16).replace("T", " ")} UTC, versão ${n.versao}`]]
      .filter(([, v]) => v).map(([k, v]) => `  - ${k}: ${linha(v)}`)].join("\n");
  const grupos = l => Object.entries(TIPOS).map(([t, nome]) => [nome, l.filter(n => n.tipo === t).sort((a, b) => (a.palavra ?? "").localeCompare(b.palavra ?? "", "pt-BR"))]).filter(([, x]) => x.length);
  return [`# Log de correções da Taquigrafia`, ``, `Gerado em ${agora.toISOString().slice(0, 10)}. Em aberto: ${abertas.length}. Resolvidas: ${feitas.length}.`, ``,
    ...grupos(abertas).flatMap(([nome, l]) => [`## ${nome} (${l.length})`, ``, ...l.map(bloco), ``]),
    ...(feitas.length ? [`## Já resolvidas (${feitas.length})`, ``, ...feitas.map(bloco), ``] : []),
    `## Dados`, ``, "````json", JSON.stringify(notas, null, 1), "````", ``].join("\n");
}

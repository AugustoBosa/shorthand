import curso from "./trilhas/curso.json";
import { palavrasCom } from "./palavras.js";
import { paradasDepois } from "./progressao.js";
export { curso };

const todos = curso.unidades.flatMap(u => u.modulos);

export function acharModulo(id) {
  for (const [iu, unidade] of curso.unidades.entries()) {
    const j = unidade.modulos.findIndex(m => m.id === id);
    if (j >= 0) return { unidade, iu, modulo: unidade.modulos[j], j, indice: todos.findIndex(m => m.id === id) };
  }
  return null;
}

// estado no progresso: curso.modulos[id] = { guiaVista, concluido, meta, nivelamento }; curso.unidades[id] = { desafio }
export const estado = (p, id) => p.curso?.modulos?.[id] ?? {};
export const estadoUnidade = (p, id) => p.curso?.unidades?.[id] ?? {};
const comCurso = (p, modulos, unidades) => ({ ...p, curso: { modulos: modulos ?? { ...p.curso?.modulos }, unidades: unidades ?? { ...p.curso?.unidades } } });
export const marcarModulo = (p, id, dados) => comCurso(p, { ...p.curso?.modulos, [id]: { ...estado(p, id), ...dados } });
export const marcarUnidade = (p, id, dados) => comCurso(p, undefined, { ...p.curso?.unidades, [id]: { ...estadoUnidade(p, id), ...dados } });

// dentro da unidade: um depois do outro (módulo já feito continua aberto)
export const moduloLiberado = (unidade, p, j) => j === 0 || !!estado(p, unidade.modulos[j - 1].id).concluido || !!estado(p, unidade.modulos[j].id).concluido;
// unidade opcional (Fonética) nunca trava nem é trava; as outras abrem com o desafio da anterior não opcional
export function unidadeLiberada(p, iu) {
  if (curso.unidades[iu].opcional) return true;
  const antes = curso.unidades.slice(0, iu).filter(u => !u.opcional);
  return !antes.length || !!estadoUnidade(p, antes.at(-1).id).desafio;
}
export const unidadeFeita = (unidade, p) => unidade.modulos.every(m => estado(p, m.id).concluido);

// tempo por item no Ritmo e no desafio: 12 s no começo, 0,25 s a menos por módulo, até 5 s
export const limiteMs = indice => Math.max(5000, 12000 - 250 * indice);

// o que fazer agora: o próximo módulo aberto, ou o desafio da unidade terminada. Quem já entrou no Gregg não volta para os sons
export function proximoPasso(p) {
  const comecou = curso.unidades.some(u => !u.opcional && u.modulos.some(m => estado(p, m.id).concluido) || !u.opcional && estadoUnidade(p, u.id).desafio);
  for (const [iu, u] of curso.unidades.entries()) {
    if ((u.opcional && comecou) || !unidadeLiberada(p, iu)) continue;
    // parada logo depois do último módulo feito. Quem pulou o módulo pelo teste, ou já passou adiante, não volta para ela
    const jp = u.modulos.findIndex(m => !estado(p, m.id).concluido), ant = u.modulos[(jp < 0 ? u.modulos.length : jp) - 1], parada = ant && !estado(p, ant.id).nivelamento && !estadoUnidade(p, u.id).desafio && paradasDepois(ant.id).find(x => !estado(p, x.id).concluido);
    if (parada) return { unidade: u.id, parada, titulo: parada.treino, href: `#/parada/${parada.id}`, motivo: `${u.nome}: parada para usar o que aprendeu`, acao: "Praticar", pular: jp < 0 ? (u.opcional ? "#/curso" : `#/curso-desafio/${u.id}`) : `#/modulo/${u.modulos[jp].id}` };
    const j = u.modulos.findIndex((m, k) => !estado(p, m.id).concluido && moduloLiberado(u, p, k));
    if (j >= 0) { const m = u.modulos[j], novo = !comecou && !iu && !j; return { unidade: u.id, titulo: m.titulo, href: `#/modulo/${m.id}`, motivo: novo ? "Comece por aqui, uns 5 minutos" : `${u.nome}, módulo ${j + 1} de ${u.modulos.length}`, acao: novo ? "Começar" : estado(p, m.id).guiaVista ? "Continuar" : "Aprender" }; }
    if (!u.opcional && !estadoUnidade(p, u.id).desafio) return { unidade: u.id, titulo: `Desafio: ${u.nome}`, href: `#/curso-desafio/${u.id}`, motivo: "Você terminou os módulos desta unidade", acao: "Fazer o desafio" };
  }
  return { unidade: null, titulo: "Treino do dia", href: "#/dia", motivo: "Você terminou o curso", acao: "Treinar" };
}

// o que um módulo do Gregg pode usar: sinais ensinados até ele (inclusive), sinais da unidade (distratores) e o capítulo
export function contexto(m) {
  const a = acharModulo(m.id);
  const antes = curso.unidades.slice(0, a.iu + 1).flatMap(u => u.modulos);
  const ate = antes.slice(0, antes.findIndex(x => x.id === m.id) + 1);
  return {
    ensinados: [...new Set(ate.flatMap(x => x.sinais ?? []))],
    daUnidade: [...new Set(a.unidade.modulos.flatMap(x => [...(x.sinais ?? []), ...(x.par ?? [])]))],
    cap: m.cap ?? a.unidade.cap ?? 99,
    foco: m.par ?? m.sinais ?? [],
    regras: ate.map(x => x.ensina).filter(Boolean),
    ensina: m.ensina ?? null,
  };
}
// vocabulário de quem estudou: palavras com os sinais e as regras ensinados até o último módulo do Gregg concluído
export function vocabulario(p, max = 400) {
  const m = curso.unidades.filter(u => !u.fonetica).flatMap(u => u.modulos).filter(x => estado(p, x.id).concluido).at(-1);
  if (!m) return [];
  const { ensinados, cap, regras } = contexto(m);
  return palavrasCom(ensinados, cap, { regras, max }).map(palavra => ({ palavra, cap, estrito: true }));
}

export const SINAIS_DO_CURSO = new Set(curso.unidades.flatMap(u => u.modulos.flatMap(m => [...(m.sinais ?? []), ...(m.par ?? [])])));

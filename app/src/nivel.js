// O que a pessoa já sabe, para os exercícios fora dos módulos. Quem ainda não fez nada treina com a Unidade I;
// "tudo" libera todos os sinais (quem já conhece o Gregg).
import { curso, contexto, estado } from "./curso.js";
import { palavrasCom, sinaisDe, POSICAO } from "./palavras.js";
import { tracar } from "./motor/index.js";

const modulos = curso.unidades.filter(u => !u.fonetica).flatMap(u => u.modulos);
export function moduloAtual(p, tudo = false) {
  if (tudo) return modulos.filter(m => !m.itens?.some(i => i.abrev)).at(-1);
  return modulos.filter(x => estado(p, x.id).concluido).at(-1) ?? modulos.find(m => m.id === "I.14");
}
const guardados = new Map();
export const nivelDe = (p, tudo = false) => nivelDoModulo(moduloAtual(p, tudo));
export const nivelEm = id => nivelDoModulo(modulos.find(m => m.id === id));
function nivelDoModulo(m) {
  if (!guardados.has(m.id)) {
    const { ensinados, cap, regras } = contexto(m);
    guardados.set(m.id, { modulo: m, ensinados, cap, regras, palavras: palavrasCom(ensinados, cap, { regras, max: 700 }) });
  }
  return guardados.get(m.id);
}
export const itemDe = (palavra, cap) => ({ palavra, cap, estrito: true });
// vocabulário para o tradutor ao vivo: sequência de sinais já calculada, desenho só quando preciso
export const vocabDe = (palavras, cap) => palavras.map(palavra => {
  const item = itemDe(palavra, cap);
  return { palavra, item, ids: sinaisDe(palavra, cap).filter(s => !POSICAO.has(s)), montado: () => tracar("gregg", item).montado };
}).filter(v => v.ids.length);

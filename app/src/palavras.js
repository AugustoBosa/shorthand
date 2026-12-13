import gregg from "./trilhas/gregg.json";
import banco from "./trilhas/gregg-banco.json";
import curso from "./trilhas/curso.json";
import { sinaisGregg } from "./motor/gregg.js";
import { REGRAS, nasal } from "./regras.js";
export { nasal };

// palavras soltas das lições e do banco (sem espaço, número ou maiúscula), sem repetir
export const CANDIDATAS = [...new Set([
  ...gregg.licoes.flatMap(l => (l.palavras ?? []).map(p => (typeof p === "string" ? p : p.palavra))),
  ...Object.values(banco.licoes).flat(),
  ...curso.unidades.flatMap(u => u.modulos.flatMap(m => m.palavras ?? [])), // reforço de vocabulário onde o banco é curto
])].filter(w => typeof w === "string" && /^\p{Ll}+$/u.test(w));

// o lado do S é escolha da geometria: para filtrar, os dois contam como um sinal só
// marcas de posição (prefixo e sufixo desunidos, sub- + vogal): não são sinal para aprender; a palavra que as usa já exige a regra do prefixo (regrasOk)
export const POSICAO = new Set(["DESUNE", "SEPARA", "SOBE"]);
const S = id => (id.startsWith("S (") ? "S" : id);
const cache = new Map();
export function sinaisDe(palavra, cap) {
  const k = `${palavra}|${cap}`;
  if (!cache.has(k)) {
    let ids = [];
    try { ids = sinaisGregg(palavra, { ate: cap, estrito: true }).ids; } catch { ids = []; }
    cache.set(k, ids);
  }
  return cache.get(k);
}

// capítulos k (2..18) em que o motor muda os sinais da palavra em relação ao k-1 (com cache)
const mud = new Map();
export function mudancas(w) {
  if (!mud.has(w)) {
    const r = [];
    for (let k = 2; k <= 18; k++) if (sinaisDe(w, k).join(" ") !== sinaisDe(w, k - 1).join(" ")) r.push(k);
    mud.set(w, r);
  }
  return mud.get(w);
}

// a palavra só usa regras ensinadas: (a) regra só de grafia não ensinada não casa; (b) cada mudança do motor até o cap
// é explicada por alguma regra daquele capítulo, e todas as que casam estão ensinadas
export function regrasOk(w, cap, regras) {
  const todas = Object.entries(REGRAS);
  if (todas.some(([id, r]) => r.motor === false && !regras.includes(id) && r.casa(w))) return false;
  return mudancas(w).every(k => {
    if (k > cap) return true;
    const casam = todas.filter(([, r]) => r.cap === k && r.casa(w));
    return casam.length > 0 && casam.every(([id]) => regras.includes(id));
  });
}

// a regra se aplica à palavra: casa na grafia e (se o motor a liga) muda os sinais no capítulo dela
export const aplica = (id, w) => REGRAS[id].casa(w) && (REGRAS[id].motor === false || mudancas(w).includes(REGRAS[id].cap));

// palavras que só usam sinais já ensinados (e, se houver foco, ao menos um sinal do foco) e regras já ensinadas;
// so: id de regra pede só palavras em que ela se aplica. Curtas primeiro. O filtro de sinais vem antes (barato).
export function palavrasCom(ensinados, cap, { foco = [], max = 40, regras = [], so = null } = {}) {
  const ok = new Set(ensinados.map(S)), f = foco.map(S);
  return CANDIDATAS.filter(w => {
    const s = sinaisDe(w, cap).map(S);
    return s.length > 0 && s.every(x => ok.has(x) || POSICAO.has(x)) && (!f.length || s.some(x => f.includes(x)))
      && regrasOk(w, cap, regras) && (!so || aplica(so, w));
  }).sort((a, b) => a.length - b.length || a.localeCompare(b)).slice(0, max);
}

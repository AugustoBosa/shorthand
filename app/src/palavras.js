import gregg from "./trilhas/gregg.json";
import banco from "./trilhas/gregg-banco.json";
import curso from "./trilhas/curso.json";
import { sinaisGregg } from "./motor/gregg.js";

// palavras soltas das lições e do banco (sem espaço, número ou maiúscula), sem repetir
export const CANDIDATAS = [...new Set([
  ...gregg.licoes.flatMap(l => (l.palavras ?? []).map(p => (typeof p === "string" ? p : p.palavra))),
  ...Object.values(banco.licoes).flat(),
  ...curso.unidades.flatMap(u => u.modulos.flatMap(m => m.palavras ?? [])), // reforço de vocabulário onde o banco é curto
])].filter(w => typeof w === "string" && /^\p{Ll}+$/u.test(w));

// o lado do S é escolha da geometria: para filtrar, os dois contam como um sinal só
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

// palavras que só usam sinais já ensinados (e, se houver foco, ao menos um sinal do foco); curtas primeiro
// vogal nasal na grafia: til, ou vogal + m/n que não abre sílaba (manga, amam, além)
export const nasal = w => /[ãõ]|[aeiouáéíóúâêô][mn](?![aeiouáéíóúâêôãõ])/u.test(w);

// regras: só entram palavras com nasal depois de "nasal" ensinada; so: "nasal" pede só essas
export function palavrasCom(ensinados, cap, { foco = [], max = 40, regras = [], so = null } = {}) {
  const ok = new Set(ensinados.map(S)), f = foco.map(S);
  return CANDIDATAS.filter(w => {
    if (nasal(w) ? !regras.includes("nasal") : so === "nasal") return false;
    const s = sinaisDe(w, cap).map(S);
    return s.length > 0 && s.every(x => ok.has(x)) && (!f.length || s.some(x => f.includes(x)));
  }).sort((a, b) => a.length - b.length || a.localeCompare(b)).slice(0, max);
}

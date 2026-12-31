import { fonemas, VOGAL, semAcento } from "../motor/fala.js";
import { qualidades } from "../motor/gregg.js";
import { DUPLAS } from "../motor/timbre.js";

// palavrinhas sem sílaba forte: o e soa /i/ e o o soa /u/
const ATONAS = /^(de|que|se|pro|me|te|lhe|e|o|os|do|dos|no|nos|lhes)$/;
const NASAL = { a: "ã", e: "ẽ", i: "ĩ", o: "õ", u: "ũ", ã: "ã", õ: "õ" }, SONORA = new Set(["b", "d", "g", "v", "z", "j", "m", "n", "nh", "l", "lh", "r", "rr"]);
// a grafia não mostra: nasal de muito e palavras de fora
const FORA = { muito: ["m", "ũ", "i", "t", "u"], muita: ["m", "ũ", "i", "t", "a"], site: ["s", "a", "i", "t", "i"], pizza: ["p", "i", "t", "s", "a"] };
// palavra → sons que se ouvem, um a um (ids de SONS mais as nasais ẽ ĩ ũ). É a pronúncia "de dicionário" do Brasil, sem sotaque:
// /t/ e /d/ antes de /i/, /l/ e /ɾ/ no fim da sílaba ficam como são. O motor do Gregg usa fonemas(), que guarda o que se escreve
export const pronuncia = palavra => sonsDe(palavra).ids;
// outro: a segunda pronúncia de uma palavra de DUPLAS. fracas: posições das vogais átonas em ids
export function sonsDe(palavra, { outro = false } = {}) {
  const w = palavra.toLowerCase().normalize("NFC"), f = fonemas(w), q = qualidades(w), vog = c => !!c && (VOGAL + "IU").includes(c), r = [], fracas = new Set();
  if (outro && DUPLAS.has(w)) q[q.tonica] = q.letras[q.tonica] === "e" ? (q[q.tonica] === "É" ? "Ê" : "É") : q[q.tonica] === "Ó" ? "Ô" : "Ó";
  if (FORA[w.replace(/s$/, "")]) return { ids: [...FORA[w.replace(/s$/, "")], ...(w.endsWith("s") ? ["s"] : [])], fracas };
  if (/^s(ozinh|omente)/.test(w)) q[0] = "Ó"; // só + -zinho, -mente: o ó continua aberto
  if (w === "der") q[0] = "É"; // fora da lista de timbre: o motor também a consulta com o pedaço "der" de poder
  let k = -1;
  f.forEach((c, i) => {
    const n = f[i + 1], fim = !n || (n === "s" && !f[i + 2]);
    if (!vog(c)) {
      if ((c === "m" || c === "n") && vog(f[i - 1]) && !vog(n)) { if (/^[eE]$/.test(f[i - 1]) && (fim || (n === "s" && !f[i + 2]))) r.push("i"); return; } // a nasal já está na vogal; bem = /b ẽ i/
      return r.push(c === "s" && i > 0 && SONORA.has(n) ? "z" : c); // mesmo: /z/
    }
    k++;
    if (k !== q.tonica || ATONAS.test(w)) fracas.add(r.length);
    const b = c.toLowerCase(), nasal = b === "ã" || b === "õ" || ((n === "m" || n === "n") && !vog(f[i + 2])), solta = fim && (k !== q.tonica || ATONAS.test(w));
    if (nasal) r.push(NASAL[b]);
    else if ("eo".includes(b) && ((solta && !q[k]) || /[ãõ]/.test(f[i - 1] ?? ""))) r.push(b === "e" ? "i" : "u"); // gato, leite, mãe, pão
    else r.push(b === "e" ? (q[k] === "É" ? "é" : "ê") : b === "o" ? (q[k] === "Ó" ? "ó" : "ô") : b);
  });
  return { ids: r, fracas };
}
// palavra digitada com e/o forte que nem o acento, nem a lista, nem as regras resolvem: as duas grafias que tiram a dúvida (null = sem dúvida)
// ditongo fica de fora: -oia e -oico são abertos por regra (qualidades), os outros quase sempre fechados, e o sinal de EI é o mesmo nos dois timbres
export function somIncerto(palavra) {
  const w = palavra.toLowerCase().normalize("NFC");
  if (!/^\p{Ll}{2,}$/u.test(w) || ATONAS.test(w)) return null;
  const q = qualidades(w), k = q.tonica, l = q.letras[k], p = q.pos[k];
  if ((l !== "e" && l !== "o") || q[k] || /[iu]/.test(w[p + 1] ?? "")) return null;
  const com = v => w.slice(0, p) + v + w.slice(p + 1);
  return { letra: l.toUpperCase(), aberto: com(l === "e" ? "é" : "ó"), fechado: com(l === "e" ? "ê" : "ô") };
}
// a mesma palavra com sotaque: vogal fraca mais aberta, mais fechada ou alçada (bolo com o ou u no fim), ou o outro timbre de DUPLAS
const FAMILIA = { ê: "e", é: "e", i: "e", ô: "o", ó: "o", u: "o" };
export const soaIgual = (ids, palavra) => [false, true].some(outro => {
  const s = sonsDe(palavra, { outro });
  return s.ids.length === ids.length && s.ids.every((x, i) => x === ids[i] || (s.fracas.has(i) && FAMILIA[x] && FAMILIA[x] === FAMILIA[ids[i]]));
});

import { fonemas, VOGAL, semAcento } from "../motor/fala.js";
import { qualidades } from "../motor/gregg.js";

// palavrinhas sem sílaba forte: o e soa /i/ e o o soa /u/
const ATONAS = /^(de|que|se|me|te|lhe|e|o|os|do|dos|no|nos|lhes)$/;
const NASAL = { a: "ã", e: "ẽ", i: "ĩ", o: "õ", u: "ũ", ã: "ã", õ: "õ" }, SONORA = new Set(["b", "d", "g", "v", "z", "j", "m", "n", "nh", "l", "lh", "r", "rr"]);
// a grafia não mostra: nasal de muito e palavras de fora
const FORA = { muito: ["m", "ũ", "i", "t", "u"], muita: ["m", "ũ", "i", "t", "a"], site: ["s", "a", "i", "t", "i"], pizza: ["p", "i", "t", "s", "a"] };
// palavra → sons que se ouvem, um a um (ids de SONS mais as nasais ẽ ĩ ũ). É a pronúncia "de dicionário" do Brasil, sem sotaque:
// /t/ e /d/ antes de /i/, /l/ e /ɾ/ no fim da sílaba ficam como são. O motor do Gregg usa fonemas(), que guarda o que se escreve
export function pronuncia(palavra) {
  const w = palavra.toLowerCase().normalize("NFC"), f = fonemas(w), q = qualidades(w), vog = c => !!c && (VOGAL + "IU").includes(c), r = [];
  if (FORA[w.replace(/s$/, "")]) return [...FORA[w.replace(/s$/, "")], ...(w.endsWith("s") ? ["s"] : [])];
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
    const b = c.toLowerCase(), nasal = b === "ã" || b === "õ" || ((n === "m" || n === "n") && !vog(f[i + 2])), solta = fim && (k !== q.tonica || ATONAS.test(w));
    if (nasal) r.push(NASAL[b]);
    else if ("eo".includes(b) && ((solta && !q[k]) || /[ãõ]/.test(f[i - 1] ?? ""))) r.push(b === "e" ? "i" : "u"); // gato, leite, mãe, pão
    else r.push(b === "e" ? (q[k] === "É" ? "é" : "ê") : b === "o" ? (q[k] === "Ó" ? "ó" : "ô") : b);
  });
  return r;
}

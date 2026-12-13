// Abreviaturas (material adicional nosso, fora do Harter): a palavra escrita só com os primeiros sinais de consoante.
// Regra que a pessoa aprende: tire as vogais, guarde a consoante inicial e mais uma ou duas marcantes; a vogal só fica
// se for a primeira letra. A família da palavra usa o mesmo sinal (§81) e o plural liga o S (§82).
// ponytail: regra única, sem lista por palavra; o teste confere colisões e o `abrev` do item (n) resolve cada uma.
import { sinaisGregg } from "./gregg.js";

const SEM_TRACO = /^(A|AI|AÍ|AÉ|EA|IA|AIA|EI|IE|IEI|[ÊÉIÓÔOU]|[ÓÔO] \(deitado\)|U \(.*\)|ÃO.*|R \(círculo\)|SEPARA|DESUNE|SOBE|ALINHA|CRUZA|INICIAL)$/;
const COMECA_VOGAL = /^[aeiouáéíóúâêô]/i;
const CURTA = 5; // numa frase, palavra de até 4 letras fica inteira

export function esqueleto(palavra, n = 2) {
  const ids = sinaisGregg(palavra, { ate: 18 }).ids;
  const inicial = COMECA_VOGAL.test(palavra) && ids[0] && SEM_TRACO.test(ids[0]) ? [ids[0]] : [];
  return [...inicial, ...ids.filter(i => !SEM_TRACO.test(i)).slice(0, n)];
}

// item: { palavra, abrev: n, base? }. base = a palavra de que vem a abreviatura (família); palavra com S a mais = plural
export function abreviar({ palavra, base, abrev = 2 }) {
  if (/\s/.test(palavra)) {
    return palavra.toLowerCase().split(/\s+/).flatMap(w => w.length < CURTA ? sinaisGregg(w, { ate: 18 }).ids : abreviar({ palavra: w, abrev }));
  }
  const ids = esqueleto(base ?? palavra, abrev);
  if (base && /s$/.test(palavra) && !/s$/.test(base)) ids.push("S (vírgula)");
  return ids;
}

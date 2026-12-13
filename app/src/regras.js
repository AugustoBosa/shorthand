// Regras do curso: cada uma vale a partir do capítulo `cap` do motor e `casa(w)` diz se a grafia da palavra a usa.
// `motor: false` = regra só de grafia, que o motor não liga por capítulo (a palavra some até a regra ser ensinada).

// vogal nasal na grafia: til, ou vogal + m/n que não abre sílaba (manga, amam, além)
export const nasal = w => /[ãõ]|[aeiouáéíóúâêô][mn](?![aeiouáéíóúâêôãõ])/u.test(w);

export const REGRAS = {
  nasal: { cap: 1, motor: false, casa: nasal },
  // -o final sem acento depois de consoante (gato, campo)
  "o-final": { cap: 3, casa: w => /[^aeiouáéíóúâêôãõ]o$/u.test(w) },
  // o antes de n/m, ou de r/l sem círculo antes; não depois de traço que desce (p b f v x j s z ç ch)
  "o-deitado": { cap: 3, casa: w => /(?<![pbfvjxszç]|ch)[oóô](?=[nm])|(?<![pbfvjxszçaeiáéíê]|ch)[oóô](?=[rl])/u.test(w) },
  // u depois de n/m, ou entre c/g e r/l (muda, cura)
  "u-deitado": { cap: 3, casa: w => /[nm][uú]|[cg][uú](?=[rl])/u.test(w) },
  // l seguido de d (calda)
  ld: { cap: 3, casa: w => /ld/u.test(w) },
  // nasal com M antes de p/b (campo, samba); o motor faz isso desde o cap. 1
  "m-pb": { cap: 1, motor: false, casa: w => /[aeiouáéíóúâêô]m[pb]/u.test(w) },
};

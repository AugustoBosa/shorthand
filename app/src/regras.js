// Regras do curso: cada uma vale a partir do capítulo `cap` do motor e `casa(w)` diz se a grafia da palavra a usa.
// `motor: false` = regra só de grafia, que o motor não liga por capítulo (a palavra some até a regra ser ensinada).

// vogal nasal na grafia: til, ou vogal + m/n que não abre sílaba (manga, amam, além)
export const nasal = w => /[ãõ]|[aeiouáéíóúâêô][mn](?![aeiouáéíóúâêôãõ])/u.test(w);

export const REGRAS = {
  nasal: { cap: 1, motor: false, casa: nasal },
};

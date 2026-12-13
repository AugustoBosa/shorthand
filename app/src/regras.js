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
  // --- cap. 4 ---
  // S (letra s, ss, z, ç, c mole, x de "s") com T, D, N, NH ou M ao lado, só com círculo no meio: o lado do S muda (mesa, cristão)
  "s-reta": { cap: 4, casa: w => /(?:[tdm]|nh?)[aeiouáéíóúâêôãõ]*(?:[sçz]|c[eiéíê]|x)|(?:[sçz]|c[eiéíê]|x)[aeiouáéíóúâêôãõ]*[tdnm]/u.test(w) },
  // e inicial antes de s ou x + consoante cai (escola, estado)
  "e-inicial": { cap: 4, casa: w => /^e[sx](?![aeiouáéíóúâêôãõ])/u.test(w) },
  // u + s num traço só (custo, usar, sucesso)
  us: { cap: 4, casa: w => /[uú](?:[sçz]|c[eiéíê])/u.test(w) },
  // meio U: um, uns, un- (uma, algum)
  um: { cap: 4, casa: w => /[uú][mn]/u.test(w) },
  // n + g (manga, longo)
  ng: { cap: 4, casa: w => /ng/u.test(w) },
  // n + k, qu ou c duro (tanque, banco)
  nk: { cap: 4, casa: w => /n(?:k|qu|c(?![eiéíêh]))/u.test(w) },
  // in-, im-, en-, em- sem vogal depois (invadir, embora)
  in: { cap: 4, casa: w => /^[ei][mn](?![aeiouáéíóúâêôãõ])/u.test(w) },
  // con-, com- sem vogal depois (contar, comprar)
  con: { cap: 4, casa: w => /^co[mn](?![aeiouáéíóúâêôãõ])/u.test(w) },
  // -ando, -endo, -indo (falando, fazendo)
  ando: { cap: 4, casa: w => /[aei]ndo$/u.test(w) },
  // -ado, -ido (ligado, sumido)
  ado: { cap: 4, casa: w => /[aií]do$/u.test(w) },
  // -mente, -mento (somente, pagamento)
  mente: { cap: 4, casa: w => /ment[eo]$/u.test(w) },
  // -agem (garagem)
  agem: { cap: 4, casa: w => /agem$/u.test(w) },
  // --- cap. 5 ---
  // -am átono (falam, chamam) e -ão átono de palavra acentuada em outra sílaba (órfão, sótão): o final vira só N
  am: { cap: 5, casa: w => /am$|[áéíóúâêô].*ão$/u.test(w) },
  // plural de -ão: só se acrescenta S (mãos, leões, pães); regra só de grafia, o motor sempre faz
  "plural-ao": { cap: 5, motor: false, casa: w => /(?:ões|ães|ãos)$/u.test(w) },
  // a + í ou é em hiato (país, baía, aéreo)
  hiato: { cap: 5, casa: w => /a[íé]/u.test(w) },
  // u átono antes de outra vogal, no meio da palavra (água, suar)
  "u-atono": { cap: 5, casa: w => /.u[aeiouáéíóúâêôãõ]/u.test(w) },
  // --- cap. 7 ---
  // a, e ou i + r antes de consoante, no fim ou antes de -ado, -indo, -agem: o círculo gira ao contrário (carta, tomar, parado)
  "r-circulo": { cap: 7, casa: w => /[aeiáéíâê]r(?:(?![aeiouáéíóúâêôãõ])|(?=(?:[aeií]ndo|[aií]do|agem)$))/u.test(w) },
  // s (ou c, ç, z) + a, e, i + r + consoante: o S fica do lado contrário (cerca, sarda)
  "s-ser": { cap: 7, casa: w => /(?:[sçz]|c(?=[eiéíê]))[aeiáéíâê]r(?![aeiouáéíóúâêôãõ])/u.test(w) },
  // r depois de o ou u antes de consoante (ou de -ado, -indo): não se escreve (porta, curto, curado)
  "r-cai": { cap: 7, casa: w => /[ouóúôû]r(?:(?![aeiouáéíóúâêôãõ])|(?=(?:[aeií]ndo|[aií]do|agem)$))/u.test(w) },
  // --- cap. 9 ---
  // -ar de verbo: o A cai e fica o R (cantar)
  ar: { cap: 9, casa: w => /ar$/u.test(w) },
  // -amos: o A cai e fica o M (cantamos)
  amos: { cap: 9, casa: w => /amos$/u.test(w) },
  // -ava, -avas, -avam: V (e N no -avam) (cantava)
  ava: { cap: 9, casa: w => /av(?:a|as|am)$/u.test(w) },
  // dizer, fazer, poder: o radical encurta (fazer, pude, podem)
  radical: { cap: 9, casa: w => /^(?:faz|faç|diz|diss|pod|pud|pos)/u.test(w) },
  // --- cap. 13 ---
  // per-, pro-, por- no começo = P R (permitir, produto)
  "per-pro": { cap: 13, casa: w => /^(?:p[eéoóô]r|pr[oóô])/u.test(w) },
  // consoante leve: d antes de m, v, j; g antes de n; p antes de t (admirar, ignorar, adaptar)
  leves: { cap: 13, casa: w => /d[mvj]|gn|pt/u.test(w) },
};

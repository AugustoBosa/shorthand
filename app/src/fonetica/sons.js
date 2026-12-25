// Sons do português do Brasil: base comum a qualquer sistema de taquigrafia.
// `id` das consoantes e de a/i/u/ã/õ é o mesmo que fonemas() (motor/fala.js) devolve; o teste confere as grafias. Os sons de uma palavra: pronuncia.js.
// simbolo: nosso (lido em voz alta como o nome do sinal); ipa: referência.
// grafias: cada jeito de escrever o som; `letras` aparece dentro de `ex` (a palavra-exemplo).
const g = (letras, quando, ex) => ({ letras, quando, ex });

export const SONS = {
  p: { simbolo: "P", ipa: "p", grupo: "consoante", par: "b", grafias: [g("p", "", "pato")] },
  b: { simbolo: "B", ipa: "b", grupo: "consoante", par: "p", grafias: [g("b", "", "bola")] },
  t: { simbolo: "T", ipa: "t", grupo: "consoante", par: "d", grafias: [g("t", "", "tela")] },
  d: { simbolo: "D", ipa: "d", grupo: "consoante", par: "t", grafias: [g("d", "", "dado")] },
  k: { simbolo: "K", ipa: "k", grupo: "consoante", par: "g", grafias: [
    g("c", "antes de a, o, u", "casa"), g("c", "antes de consoante", "cravo"), g("qu", "antes de e, i", "queijo"), g("k", "em nomes e palavras de fora", "karatê")] },
  g: { simbolo: "G", ipa: "g", grupo: "consoante", par: "k", grafias: [
    g("g", "antes de a, o, u", "gato"), g("g", "antes de consoante", "grito"), g("gu", "antes de e, i", "guerra")] },
  f: { simbolo: "F", ipa: "f", grupo: "consoante", par: "v", grafias: [g("f", "", "faca")] },
  v: { simbolo: "V", ipa: "v", grupo: "consoante", par: "f", grafias: [g("v", "", "vaca")] },
  s: { simbolo: "S", ipa: "s", grupo: "consoante", par: "z", grafias: [
    g("s", "no começo da palavra", "sapo"), g("ss", "entre vogais", "passo"), g("ç", "antes de a, o, u", "cabeça"),
    g("c", "antes de e, i", "cera"), g("sc", "antes de e, i", "nascer"), g("xc", "antes de e, i", "exceto"),
    g("s", "depois de consoante", "pensar"), g("s", "no fim da sílaba", "festa")] },
  z: { simbolo: "Z", ipa: "z", grupo: "consoante", par: "s", grafias: [
    g("z", "", "zebra"), g("s", "entre vogais", "casa"), g("x", "em ex- antes de vogal", "exame")] },
  x: { simbolo: "X", ipa: "ʃ", grupo: "consoante", par: "j", nome: "o som de ch", grafias: [
    g("ch", "", "chave"), g("x", "no começo da palavra", "xícara"), g("x", "depois de ei", "peixe")] },
  j: { simbolo: "J", ipa: "ʒ", grupo: "consoante", par: "x", grafias: [g("j", "", "jato"), g("g", "antes de e, i", "gelo")] },
  m: { simbolo: "M", ipa: "m", grupo: "consoante", par: "n", grafias: [g("m", "", "mala")] },
  n: { simbolo: "N", ipa: "n", grupo: "consoante", par: "nh", grafias: [g("n", "", "nata")] },
  nh: { simbolo: "NH", ipa: "ɲ", grupo: "consoante", par: "n", grafias: [g("nh", "", "ninho")] },
  l: { simbolo: "L", ipa: "l", grupo: "consoante", par: "lh", grafias: [g("l", "", "lata")] },
  lh: { simbolo: "LH", ipa: "ʎ", grupo: "consoante", par: "l", grafias: [g("lh", "", "filho")] },
  r: { simbolo: "R", ipa: "ɾ", grupo: "consoante", par: "rr", nome: "R fraco", grafias: [
    g("r", "entre vogais", "cara"), g("r", "depois de consoante", "prato"), g("r", "no fim da sílaba", "porta")] },
  rr: { simbolo: "RR", ipa: "ʁ", grupo: "consoante", par: "r", nome: "R forte (varia conforme a região)", grafias: [
    g("rr", "", "carro"), g("r", "no começo da palavra", "rato"), g("r", "depois de n, l, s", "honra")] },
  ks: { simbolo: "KS", ipa: "ks", grupo: "duplo", nome: "dois sons: K e S", grafias: [g("x", "em táxi, tórax", "táxi")] },
  a: { simbolo: "A", ipa: "a", grupo: "vogal", par: "ê", grafias: [g("a", "", "casa")] },
  ê: { simbolo: "Ê", ipa: "e", grupo: "vogal", par: "é", nome: "e fechado", grafias: [g("e", "fechado", "mesa")] },
  é: { simbolo: "É", ipa: "ɛ", grupo: "vogal", par: "ê", nome: "e aberto", grafias: [g("é", "aberto", "pé")] },
  i: { simbolo: "I", ipa: "i", grupo: "vogal", par: "ê", grafias: [g("i", "", "vida")] },
  ô: { simbolo: "Ô", ipa: "o", grupo: "vogal", par: "ó", nome: "o fechado", grafias: [g("ô", "fechado", "avô")] },
  ó: { simbolo: "Ó", ipa: "ɔ", grupo: "vogal", par: "ô", nome: "o aberto", grafias: [g("ó", "aberto", "avó")] },
  u: { simbolo: "U", ipa: "u", grupo: "vogal", par: "ô", grafias: [g("u", "", "uva")] },
  ã: { simbolo: "Ã", ipa: "ã", grupo: "vogal", par: "a", nome: "a nasal", grafias: [g("ã", "", "lã")] },
  õ: { simbolo: "Õ", ipa: "õ", grupo: "vogal", par: "ô", nome: "o nasal", grafias: [g("õ", "", "limões")] },
};

// o que a voz do navegador diz para ouvir o som sozinho: a voz não pronuncia consoante solta, então vai a sílaba com /a/
// (só o som inicial conta). ponytail: depende da voz pt-BR do aparelho; sem voz o botão some.
export const ANCORA = {
  p: "pá", b: "bá", t: "tá", d: "dá", k: "cá", g: "gá", f: "fá", v: "vá", s: "sá", z: "zá", x: "chá", j: "já",
  m: "má", n: "ná", nh: "nhá", l: "lá", lh: "lhá", r: "ará", rr: "rá", // ks (dois sons) fica sem âncora: o cartão mostra só a palavra-exemplo
  a: "á", ê: "ê", é: "é", i: "i", ô: "ô", ó: "ó", u: "u", ã: "ã", õ: "õ",
};

// as letras que mais enganam: uma letra, vários sons (ex: palavra em que acontece)
export const ARMADILHAS = [
  { letra: "c", casos: [{ sons: ["k"], ex: "casa" }, { sons: ["s"], ex: "cidade" }] },
  { letra: "g", casos: [{ sons: ["g"], ex: "gato" }, { sons: ["j"], ex: "gelo" }] },
  { letra: "s", casos: [{ sons: ["s"], ex: "sapo" }, { sons: ["z"], ex: "casa" }] },
  { letra: "r", casos: [{ sons: ["r"], ex: "cara" }, { sons: ["rr"], ex: "rato" }] },
  { letra: "x", casos: [{ sons: ["x"], ex: "peixe" }, { sons: ["ks"], ex: "táxi" }, { sons: ["z"], ex: "exame" }, { sons: ["s"], ex: "texto" }] },
  { letra: "e", casos: [{ sons: ["ê"], ex: "mesa" }, { sons: ["é"], ex: "festa" }] },
  { letra: "o", casos: [{ sons: ["ô"], ex: "avô" }, { sons: ["ó"], ex: "avó" }] },
  { letra: "h", casos: [{ sons: [], ex: "hora" }] }, // h não tem som
];

// sinal Gregg → sons que ele escreve. Dois sons = o sinal serve aos dois (Gregg escreve o Z com S).
export const SINAL_SOM = {
  K: ["k"], G: ["g"], R: ["r"], L: ["l"], N: ["n"], M: ["m"], RR: ["rr"], LH: ["lh"], NH: ["nh"], T: ["t"], D: ["d"],
  P: ["p"], B: ["b"], F: ["f"], V: ["v"], "X (som de ch)": ["x"], J: ["j"],
  "S (esquerdo)": ["s", "z"], "S (vírgula)": ["s", "z"],
  A: ["a"], "Ê": ["ê"], "É": ["é"], I: ["i"], "Ó": ["ó"], "Ô": ["ô"], U: ["u"],
  "Ó (deitado)": ["ó"], "Ô (deitado)": ["ô"], "U (deitado)": ["u"],
};
// sinais que juntam sons: mostram a sequência, sem um cartão por som. Cada linha é uma leitura possível do mesmo sinal
export const SINAL_SEQ = {
  O: [["ô"], ["u"]], "O (deitado)": [["ô"], ["u"]], // sem marca: sílaba fraca (boneca) ou -o final (rolo)
  LD: [["l", "d"]], AI: [["a", "i"]], EA: [["ê", "a"]], IA: [["i", "a"]], EI: [["ê", "i"]], "ÃO": [["ã", "u"]], "ÃO (esquerda)": [["ã", "u"]],
  "ÇÃO": [["s", "ã", "u"], ["z", "ã", "u"]], US: [["u", "s"]], UM: [["u", "m"], ["u", "n"]], NG: [["n", "g"]], NK: [["n", "k"]],
  TEN: [["t", "ê", "n"], ["d", "ê", "n"]], TEM: [["t", "ê", "m"], ["d", "ê", "m"]], MEN: [["m", "ê", "n"], ["m", "ê", "m"]],
  ENT: [["n", "t"], ["n", "d"], ["ê", "n", "t"], ["ê", "n", "d"]], TED: [["t", "ê", "d"], ["d", "ê", "d"], ["d", "ê", "t"]], DEF: [["d", "ê", "f"], ["d", "ê", "v"], ["t", "i", "v"]],
};
// o sinal que escreve um único som sem ambiguidade (usado em "que sinal escreve este som?")
export const sinalDoSom = (id, saber) => saber.filter(s => SINAL_SOM[s]?.length === 1 && SINAL_SOM[s][0] === id);

// letra-nome do som (K, Ê…): só para comparar com letras; o que o aluno vê é o IPA entre barras
export const letra = id => SONS[id]?.simbolo ?? id.toUpperCase();
// ẽ ĩ ũ só aparecem dentro de palavras: não têm sinal nem pergunta própria
export const simbolo = id => SONS[id] ? `/${SONS[id].ipa}/` : "ẽĩũ".includes(id) ? `/${id}/` : id.toUpperCase();
export const rotulo = simbolo;
// o som de um sinal, para mostrar no lugar do nome: /k/; /s/ ou /z/; /t e n/ (sinal que junta sons). null se o sinal não é de som
export const somDoSinal = nome => SINAL_SEQ[nome] ? SINAL_SEQ[nome].map(l => `/${l.map(id => SONS[id].ipa).join("")}/`).join(" ou ")
  : SINAL_SOM[nome] ? SINAL_SOM[nome].map(simbolo).join(" ou ") : null;

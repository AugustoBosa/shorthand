// Alfabeto fonético do português do Brasil, para consulta: os sons do curso (sons.js) mais os que o curso deixa de fora
// (vogais fracas, semivogais, nasais ẽ ĩ ũ e variações de região).
// simples: o som escrito com letras comuns do português. Exemplos: as letras do som vão entre colchetes.
import { SONS } from "./sons.js";

const som = (ipa, simples, como, ...exemplos) => ({ ipa, simples, como, exemplos });
const doCurso = (id, como, ...mais) => som(SONS[id].ipa, id === "x" ? "ch" : id, como, ...SONS[id].grafias.map(g => g.ex.replace(g.letras, "[$&]")), ...mais);

export const GRUPOS = [
  { id: "vogais", nome: "Vogais", texto: "O ar sai livre pela boca.", sons: [
    doCurso("a", "Boca bem aberta."),
    doCurso("é", "E aberto.", "f[e]sta"),
    doCurso("ê", "E fechado."),
    doCurso("i", "Língua alta, na frente."),
    doCurso("ó", "O aberto.", "b[o]la"),
    doCurso("ô", "O fechado."),
    doCurso("u", "Lábios redondos, quase fechados."),
  ] },
  { id: "fracas", nome: "Vogais fracas do fim", texto: "No fim da palavra, sem força, três vogais ficam mais curtas e fechadas.", variante: true, sons: [
    som("ɐ", "a", "A fraco, menos aberto.", "cam[a]"),
    som("ɪ", "i", "E final que soa quase I.", "leit[e]"),
    som("ʊ", "u", "O final que soa quase U.", "gat[o]"),
  ] },
  { id: "nasais", nome: "Vogais nasais", texto: "O ar sai pela boca e pelo nariz. O til em cima do símbolo marca isso.", sons: [
    doCurso("ã", "A nasal. Também se escreve /ɐ̃/.", "c[am]po", "c[an]to"),
    som("ẽ", "en", "E nasal.", "d[en]te", "t[em]po"),
    som("ĩ", "in", "I nasal.", "c[in]co", "l[im]po"),
    doCurso("õ", "O nasal.", "p[on]te", "b[om]ba"),
    som("ũ", "un", "U nasal.", "m[un]do", "ch[um]bo"),
  ] },
  { id: "semivogais", nome: "Semivogais", texto: "I e U rápidos, colados em outra vogal. Com ela formam o ditongo.", sons: [
    som("j", "i", "I rápido. Não é a letra J.", "pa[i]", "le[i]te"),
    som("w", "u", "U rápido.", "ma[u]", "q[u]atro"),
    som("j̃", "i", "I rápido e nasal.", "mã[e]", "põ[e]"),
    som("w̃", "u", "U rápido e nasal.", "pã[o]", "mã[o]"),
  ] },
  { id: "oclusivas", nome: "Consoantes que estouram", texto: "O ar para e sai de uma vez. No segundo som de cada par a garganta vibra.", sons: [
    doCurso("p", "Lábios fechados, sem vibrar."),
    doCurso("b", "Como /p/, com a garganta vibrando."),
    doCurso("t", "Língua nos dentes, sem vibrar."),
    doCurso("d", "Como /t/, com a garganta vibrando."),
    doCurso("k", "Fundo da língua no céu da boca, sem vibrar."),
    doCurso("g", "Como /k/, com a garganta vibrando."),
  ] },
  { id: "fricativas", nome: "Consoantes que sopram", texto: "O ar passa raspando, sem parar.", sons: [
    doCurso("f", "Dentes no lábio de baixo, sem vibrar."),
    doCurso("v", "Como /f/, com a garganta vibrando."),
    doCurso("s", "Ar entre a língua e os dentes, sem vibrar."),
    doCurso("z", "Como /s/, com a garganta vibrando."),
    doCurso("x", "O som de CH, sem vibrar."),
    doCurso("j", "Como /ʃ/, com a garganta vibrando. É o som da letra J."),
  ] },
  { id: "nasais-consoantes", nome: "Consoantes nasais", texto: "A boca fecha e o ar sai pelo nariz.", sons: [
    doCurso("m", "Lábios fechados."),
    doCurso("n", "Ponta da língua atrás dos dentes."),
    doCurso("nh", "Meio da língua no céu da boca."),
  ] },
  { id: "liquidas", nome: "L e R", texto: "O ar passa pelos lados da língua (L) ou a língua bate ou raspa (R).", sons: [
    doCurso("l", "Ponta da língua atrás dos dentes."),
    doCurso("lh", "Meio da língua no céu da boca."),
    doCurso("r", "R fraco: uma batida rápida da língua. No fim da sílaba, varia com a região."),
    doCurso("rr", "R forte: o ar raspa no fundo da boca."),
  ] },
  { id: "regiao", nome: "Conforme a região e a pessoa", texto: "A mesma palavra, outro jeito de falar.", variante: true, sons: [
    som("tʃ", "tch", "T antes do som de I, na maior parte do Brasil.", "[t]ia", "noi[t]e"),
    som("dʒ", "dj", "D antes do som de I, na maior parte do Brasil.", "[d]ia", "tar[d]e"),
    som("w", "u", "L no fim da sílaba, na maior parte do Brasil.", "sa[l]", "Brasi[l]"),
    som("ʃ", "ch", "S chiado no fim da sílaba, como no Rio de Janeiro e em partes do Nordeste.", "fe[s]ta"),
    som("ʒ", "j", "O mesmo S chiado antes de consoante que vibra.", "me[s]mo"),
    som("j̃", "i", "NH sem encostar a língua, na maior parte do Brasil.", "ni[nh]o"),
    som("h", "rr", "R forte soprado, bem leve. Em muitos lugares, também no fim da sílaba.", "[r]ato", "ca[rr]o", "po[r]ta"),
    som("x", "rr", "R forte raspado no fundo da boca. Não é a letra X.", "[r]ato", "ca[rr]o"),
    som("r", "rr", "R vibrante, com várias batidas da língua, em partes de São Paulo e do Sul.", "[r]ato", "ca[rr]o"),
    som("ɻ", "r", "R caipira, com a língua dobrada para trás, no interior de São Paulo e em áreas vizinhas.", "po[r]ta"),
    som("ŋ", "n", "N antes de K e G, com o fundo da língua, na fala de muita gente.", "ba[n]co", "ma[n]ga"),
  ] },
];

// vogal + semivogal na mesma sílaba
export const DITONGOS = [
  ["aj", "ai", "pai"], ["ej", "êi", "lei"], ["ɛj", "éi", "papéis"], ["oj", "ôi", "boi"], ["ɔj", "ói", "herói"], ["uj", "ui", "azuis"],
  ["aw", "au", "mau"], ["ew", "êu", "meu"], ["ɛw", "éu", "céu"], ["iw", "iu", "viu"], ["ow", "ôu", "vou"],
  ["ãw̃", "ão", "pão"], ["ãj̃", "ãi", "mãe"], ["õj̃", "õi", "põe"], ["ẽj̃", "ein", "bem"], ["ũj̃", "uin", "muito"],
];

export const MARCAS = [
  ["/ /", "Barras: o que está entre elas é som, não letra."],
  ["ˈ", "Vem antes da sílaba forte: café é /kaˈfɛ/."],
  [".", "Separa as sílabas: vida é /ˈvi.dɐ/."],
  ["˜", "Em cima do símbolo: som nasal, como em /lã/."],
];

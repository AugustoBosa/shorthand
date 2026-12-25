// Catálogo da área Praticar. `gera` = geradores de variantes.js; `rota` = tela própria.
// `estudo` = números do brainstorm (docs/metodologia/brainstorm-exercicios.md) que o treino cobre
import { G, conteudo } from "./variantes.js";
import { embaralhar } from "./util.js";
import { SONS } from "./fonetica/sons.js";
import { SINAIS_DO_CURSO } from "./curso.js";
import { qOuvir, qLetras } from "./fonetica/questoes.js";
import { perguntaSinal } from "./sessao.js";

const p = (id, nome, texto, gera, estudo, extra) => ({ id, nome, texto, gera: [].concat(gera), estudo, ...extra });
export const GRUPOS = [
  { id: "ler", nome: "Ler", gregg: "ler", praticas: [
    p("flash", "Flash", "A palavra aparece e some.", "flash", [2]),
    p("flash-comuns", "Flash das mais comuns", "As palavras que mais aparecem nos textos.", "flash", [57], { tema: "comuns" }),
    p("revelar", "Traço a traço", "Adivinhe com o menor número de sinais.", "revelar", [3, 150]),
    p("outra-mao", "Letra de outra pessoa", "A mesma palavra, com a mão tremida.", "outraMao", [5]),
    p("intruso", "Intruso", "Três têm o sinal. Uma não.", "intruso", [6]),
    p("erro-plantado", "Erro plantado", "Ache o sinal trocado.", ["erroPlantado", "vf"], [7, 36, 173]),
    p("versao-certa", "Versão certa", "Só um desenho está certo.", "versaoCerta", [8]),
    p("pares-minimos", "Pares mínimos", "Palavras que mudam em um sinal.", "paresMinimos", [9]),
    p("silabas", "Sílabas", "Leia consoante e vogal como um bloco.", "silaba", [129, 175]),
    p("frase", "Frases", "Ordene, complete e corrija frases.", ["ordenarFrase", "lacuna", "sobrando", "corrigir", "montarFrase"], [12, 104, 105, 106, 120, 139]),
    p("secreta", "Mensagem secreta", "Decifre a frase inteira.", "secreta", [16]),
    p("ouvir", "Ouvir e achar", "Ouça e ache entre seis desenhos.", "ouvirEscolher", [103], { som: true }),
    { id: "texto", nome: "Textos", texto: "Histórias, atas e receitas, no seu ritmo.", rota: "#/leitura", estudo: [4, 13, 14, 15, 62, 63, 107, 115, 128, 132, 137, 138, 140, 143, 144, 196, 197, 198, 199] },
  ] },
  { id: "escrever", nome: "Escrever", gregg: "escrever", praticas: [
    p("sobre", "Por cima do modelo", "O modelo fica no quadro.", "sobre", [19]),
    p("guia-some", "Modelo que some", "Ele aparece por um instante.", "guiaSome", [18]),
    p("consistencia", "Três vezes igual", "Escreva três vezes e compare.", "consistencia", [20]),
    p("sem-levantar", "Sem levantar a caneta", "A palavra toda num traço só.", "semLevantar", [167]),
    p("traco-some", "Traço que some", "Escreva sem ver o que já fez.", "tracoSome", [168]),
    p("pequeno", "Letra pequena", "Pauta estreita, sinal menor.", "pequeno", [166]),
    p("inclinada", "Pauta inclinada", "Linhas que mostram a inclinação.", "inclinada", [164]),
    p("laco", "O laço da vogal", "O círculo entre duas consoantes.", "laco", [24]),
    p("proporcao", "Curto e longo", "Meça o tamanho de um contra o outro.", "proporcao", [23, 165]),
    p("ditado", "Ditado na tela", "Ouça, escreva e veja cada sinal.", "ditadoTela", [25, 141], { som: true }),
    p("dica", "Com dica", "Peça um sinal por vez se travar.", "dica", [150]),
    p("abreviar", "Reescrever abreviando", "Palavras longas em dois sinais.", "abreviando", [142], { cap: 18 }),
    p("papel", "Papel com roteiro", "Confira tamanho, linha e ligação.", "copiarPapel", [30]),
    { id: "aquecer", nome: "Aquecimento", texto: "Ovais, retas e curvas com metrônomo.", rota: "#/aquecer", estudo: [21, 22, 155, 156, 157, 158, 163] },
    { id: "ditado-papel", nome: "Ditado no papel", texto: "Velocidade que sobe, com pausas.", rota: "#/ditado", estudo: [26, 29, 66, 130] },
  ] },
  { id: "sinais", nome: "Sinais", gregg: "sinais", praticas: [
    p("sinal", "Nome e desenho", "Ligue o sinal ao nome.", ["sinal", "parear"], [117]),
    p("cartoes", "Cartões", "Lembre antes de virar.", "cartao", [44, 114]),
    p("direcao", "Direção", "Sobe, desce ou vai para o lado?", ["direcao", "ondeComeca"], [84, 85, 92]),
    p("na-linha", "No lugar da linha", "O sinal encosta na pauta?", "noLugar", [86]),
    p("comprimento", "Régua", "Do mais curto ao mais longo.", "comprimento", [87, 88]),
    p("surdo", "Vibra ou não vibra", "Separe os pares de sons.", "surdoSonoro", [89]),
    p("ordem", "Ordem dos sinais", "Reordene os sinais da palavra.", ["reordenar", "proximo"], [90, 172]),
    p("partes", "Que parte é esta?", "Dê nome ao trecho destacado.", ["rotular", "completar"], [91]),
  ] },
  { id: "regras", nome: "Regras e sons", gregg: "regras", praticas: [
    p("qual-regra", "Qual regra?", "Descubra a regra da palavra.", "qualRegra", [32]),
    p("aplicar", "Aplicar a regra", "Escreva usando a regra pedida.", "aplicarRegra", [35]),
    p("baldes", "Usa ou não usa", "Separe as palavras pela regra.", "baldesRegra", [37]),
    p("excecao", "A que foge", "Em qual a regra não vale?", "excecao", [38]),
    p("quantos", "Quantos sinais?", "Conte antes de escrever.", "quantosSinais", [39]),
    p("com-sem", "Com e sem a regra", "Compare as duas formas.", "comSem", [46, 148, 174]),
    p("dividir", "Prefixo e sufixo", "Divida e junte palavras.", ["qualDividir", "radicalSufixo"], [41, 42]),
    p("familia", "Família de palavras", "O mesmo radical, várias palavras.", "familia", [43]),
    p("revisao", "Perguntas do curso", "Perguntas misturadas do que você viu.", ["perguntas", "cartaoRegra"], [45, 48]),
    p("contar-sons", "Contar sons", "Sons, não letras.", "contarSons", [49]),
    p("tonica", "Sílaba forte", "Ache a sílaba tônica.", "tonica", [51]),
    p("homofonas", "Mesmo som, outra letra", "Cela e sela têm o mesmo desenho.", "homofona", [186]),
    p("mudas", "Letra sem som", "O que não se escreve.", "mudas", [40, 55]),
    p("hiato", "Ditongo e hiato", "As vogais ficam juntas ou não?", "ditongoHiato", [53]),
  ] },
  { id: "jogos", nome: "Jogos", gregg: "jogos", praticas: [
    p("memoria", "Memória", "Ache os pares.", "memoria", [10], { n: 1 }),
    p("caca", "Caça-palavras", "Ache a palavra ou o sinal na grade.", ["cacaPalavra", "cacaSinal"], [11]),
    p("labirinto", "Labirinto", "Siga os sinais até o fim da palavra.", "labirinto", [154], { n: 3 }),
    p("sudoku", "Sudoku de sinais", "Quatro sinais, sem repetir.", "sudoku", [153], { n: 1 }),
    p("cruzada", "Cruzadinha", "Duas palavras, um sinal em comum.", "cruzada", [152], { n: 3 }),
    p("fecha", "Um lance", "Que sinal termina a palavra?", "fechar", [146]),
    p("proverbios", "Provérbios", "Leia o começo, ache o fim.", "proverbio", [193]),
  ] },
  { id: "ritmo", nome: "Velocidade", gregg: "ritmo", praticas: [
    p("sprint", "60 segundos", "Quantas você lê em um minuto?", ["ler", "paresMinimos", "sinal"], [61, 64, 147], { tempo: 60 }),
    p("relampago", "2 minutos", "Um pouco de cada treino.", ["ler", "montar", "sinal", "proximo", "versaoCerta"], [111], { tempo: 120 }),
    p("duelo", "Duelo com o robô", "O robô responde a cada 7 segundos. Quem faz 10 primeiro ganha.", ["ler", "sinal", "completar", "paresMinimos"], [116], { robo: 7 }),
    p("longo", "10 minutos", "Sessão longa, com um pouco de tudo.", ["ler", "montar", "tela", "digitar", "proximo", "versaoCerta", "erroPlantado", "completar"], [180], { tempo: 600 }),
    p("precisao", "Sem errar", "Até onde você vai sem erro?", ["ler", "sinal", "completar"], [124, 125], { semErro: true }),
    p("piramide", "Pirâmide", "Palavras cada vez maiores, e a volta.", "ler", [65], { piramide: true, n: 11 }),
    p("zen", "Sem pressa", "Sem tempo e sem fim. Pare quando quiser.", ["tela", "escreverSinal"], [126], { zen: true }),
    p("numeros", "Números", "Preços, horas e medidas.", "numeros", [27, 60, 191], { cap: 18 }),
  ] },
];
export const PRATICAS = GRUPOS.flatMap(g => g.praticas.map(x => ({ ...x, grupo: g.id })));
export const acharPratica = id => PRATICAS.find(x => x.id === id);

const chaveDe = q => JSON.stringify([q.tipo, q.variante, q.titulo, q.item?.palavra, q.sinal, q.estimulo, q.pergunta, q.resposta, q.sinais]);
// n questões sem repetir, alternando os geradores; menos quando falta material no nível
export function colherDe(gera, nivel, n, rng = Math.random, vistas = new Set()) {
  const qs = [];
  for (let k = 0, nulos = 0; qs.length < n && nulos < 24; k++) {
    const q = G[gera[k % gera.length]](nivel, rng), c = q && chaveDe(q);
    if (q && !vistas.has(c)) { vistas.add(c); qs.push(q); nulos = 0; } else nulos++;
  }
  return qs;
}
export function montarPratica(pr, nivel, rng = Math.random) {
  const niv = pr.cap ? { ...nivel, cap: pr.cap } : { ...nivel };
  // do tema, só as palavras que se escrevem com os sinais já ensinados
  if (pr.tema) niv.palavras = conteudo.temas.find(t => t.id === pr.tema).palavras.split(" ").filter(w => { const s = sinaisDe(w, niv.cap); return s.length && s.every(x => niv.ensinados.includes(x)); });
  if (pr.piramide) {
    const por = t => { const l = niv.palavras.filter(w => w.length === t); return l.length ? colherDe(["ler"], { ...niv, palavras: l.length > 5 ? l : niv.palavras.filter(w => Math.abs(w.length - t) < 2) }, 1, rng)[0] : null; };
    return [3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3].map(por).filter(Boolean);
  }
  return colherDe(pr.gera, niv, pr.tempo ? 60 : pr.semErro || pr.zen || pr.robo ? 40 : pr.n ?? 8, rng);
}

// sorteio com semente: o treino do dia é o mesmo o dia todo
export const semente = texto => { let h = 2166136261; for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619); let s = (h >>> 0) % 2147483646 + 1; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; };
const DO_DIA = ["ler", "montar", "tela", "proximo", "intruso", "paresMinimos", "versaoCerta", "erroPlantado", "completar", "rotular", "sinal", "digitar", "reordenar", "contarSons", "lacuna", "vf", "revelar", "outraMao"];
export const montarDoDia = (nivel, dia) => { const rng = semente(dia); return colherDe(embaralhar(DO_DIA, rng), nivel, 8, rng); };
const QUEBRA = ["sudoku", "labirinto", "cruzada", "memoria"];
export const montarQuebraCabeca = (nivel, dia) => { const rng = semente(`q${dia}`); return colherDe(embaralhar(QUEBRA, rng), nivel, 1, rng); };

// praticar meus erros: sons e sinais fracos; o sinal é reconhecido, escrito e achado dentro de palavras
export function montarErros(conceitos, nivel, rng = Math.random) {
  return conceitos.filter(c => SONS[c] || SINAIS_DO_CURSO.has(c)).slice(0, 5).flatMap(c => {
    if (SONS[c]) return [qOuvir(c, rng), qLetras(c, rng) ?? qOuvir(c, rng)];
    return montarFoco(c, nivel, rng, 1);
  });
}
// foco num sinal só
export function montarFoco(s, nivel, rng = Math.random, vezes = 3) {
  const saber = nivel.ensinados.includes(s) ? nivel.ensinados : [...nivel.ensinados, s], base = x => (x.startsWith("S (") ? "S" : x);
  const palavras = nivel.palavras.filter(w => formaTem(w, nivel, base(s)));
  const n = { ...nivel, ensinados: saber, palavras: palavras.length >= 6 ? palavras : nivel.palavras };
  const qs = [perguntaSinal(s, "nome", saber, rng), G.escreverSinal({ ...n, ensinados: [s] }, rng), perguntaSinal(s, "desenho", saber, rng)];
  if (palavras.length >= 6) qs.push(...colherDe(["ler", "tela", "montar"], n, vezes === 1 ? 1 : 6, rng));
  return qs.filter(Boolean);
}
import { sinaisDe } from "./palavras.js";
const formaTem = (w, nivel, s) => sinaisDe(w, nivel.cap).some(x => (x.startsWith("S (") ? "S" : x) === s);
// refaz as palavras erradas hoje, tal como foram perguntadas
export const errosDeHoje = (eventos, dia) => [...new Set(eventos.filter(e => !e.certo && e.tentativa === 1 && e.tipo !== "som" && new Date(e.ts).toDateString() === dia).map(e => e.palavra).filter(Boolean))];

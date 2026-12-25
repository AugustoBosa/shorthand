// Treinos inteiros: as paradas do curso (progressao.js diz onde), o treino do dia, foco e erros.
// `gera` = geradores de variantes.js; `rota` = tela própria
import { G, conteudo, chaveS } from "./variantes.js";
import { nivelEm } from "./nivel.js";
import { embaralhar } from "./util.js";
import { SONS } from "./fonetica/sons.js";
import { SINAIS_DO_CURSO, proximoPasso } from "./curso.js";
import { qOuvir, qLetras } from "./fonetica/questoes.js";
import { perguntaSinal } from "./sessao.js";

const p = (id, nome, texto, gera, extra) => ({ id, nome, texto, gera: [].concat(gera), ...extra }), r = (id, nome, texto, rota) => ({ id, nome, texto, rota });
export const PRATICAS = [
  p("memoria", "Memória", "Ache os pares.", "memoria", { n: 1 }),
  p("caca", "Caça-palavras", "Ache a palavra ou o sinal na grade.", ["cacaPalavra", "cacaSinal"]),
  p("labirinto", "Labirinto", "Siga os sinais até o fim da palavra.", "labirinto", { n: 3 }),
  p("sudoku", "Sudoku de sinais", "Quatro sinais, sem repetir.", "sudoku", { n: 1 }),
  p("cruzada", "Cruzadinha", "Duas palavras, um sinal em comum.", "cruzada", { n: 3 }),
  p("precisao", "Sem errar", "Até onde você vai sem erro?", ["ler", "sinal", "completar"], { semErro: true }),
  p("sprint", "60 segundos", "Quantas você lê em um minuto?", ["ler", "paresMinimos", "sinal"], { tempo: 60 }),
  p("relampago", "2 minutos", "Um pouco de cada exercício.", ["ler", "montar", "sinal", "proximo", "versaoCerta"], { tempo: 120 }),
  p("longo", "10 minutos", "Sessão longa, com um pouco de tudo.", ["ler", "montar", "tela", "digitar", "proximo", "versaoCerta", "erroPlantado", "completar"], { tempo: 600 }),
  p("duelo", "Duelo com o robô", "Ele responde a cada 7 segundos. Quem faz 10 primeiro ganha.", ["ler", "sinal", "completar", "paresMinimos"], { robo: 7 }),
  p("duelo-rapido", "Duelo com o robô rápido", "Agora ele responde a cada 4 segundos.", ["ler", "completar", "paresMinimos"], { robo: 4 }),
  p("piramide", "Pirâmide", "Palavras cada vez maiores, e a volta.", "ler", { piramide: true, n: 11 }),
  p("zen", "Sem pressa", "Escreva sem tempo e sem fim. Pare quando quiser.", ["tela", "escreverSinal"], { zen: true }),
  p("escrita", "Escrita em 1 minuto", "Escreva o máximo de palavras. O app guarda quantas por minuto.", "tela", { tempo: 60, mede: true }),
  p("frase", "Frases", "Ordene, complete e corrija frases.", ["ordenarFrase", "lacuna", "sobrando", "corrigir", "montarFrase"]),
  p("secreta", "Mensagem secreta", "Decifre a frase inteira.", "secreta", { n: 4 }),
  p("proverbios", "Provérbios", "Leia o começo, ache o fim.", "proverbio", { n: 6 }),
  p("flash-comuns", "Flash das mais comuns", "As palavras que mais aparecem nos textos.", "flash", { tema: "comuns" }),
  p("numeros", "Números", "Preços, horas e medidas.", "numeros"),
  p("enderecos", "Endereços", "Rua, número e CEP.", ["endereco", "endereco", "ditadoTela"], { tema: "enderecos" }),
  p("abreviar", "Reescrever abreviando", "Palavras longas em dois sinais.", "abreviando"),
  p("novas", "Palavras novas", "Só palavras que nunca apareceram para você.", ["digitar", "tela", "ler"], { novas: true }),
  p("antes", "Antes e agora", "Escreva de novo as primeiras palavras que você escreveu aqui.", "tela", { antes: true }),
  ...conteudo.temas.filter(t => !["comuns", "enderecos", "homofonas"].includes(t.id)).map(t => p(`tema-${t.id}`, t.nome, "Leia e escreva palavras deste tema.", ["ler", "tela", "digitar", "flash", "ditadoTela"], { tema: t.id })),
  r("aquecer", "Aquecimento", "Ovais, retas e curvas, no ritmo do metrônomo.", "#/aquecer"),
  r("imprimir", "Folha de caligrafia", "Imprima e escreva no papel.", "#/imprimir"),
  r("ditado", "Ditado no papel", "Ouça e escreva no ritmo que escolher.", "#/ditado"),
  r("dupla", "Em dupla", "Um escreve, o outro decifra.", "#/dupla"),
  r("postal", "Cartão-postal", "Escreva um cartão em Gregg para alguém.", "#/postal"),
  ...conteudo.textos.map(t => r(`texto-${t.id}`, `Texto: ${t.titulo}`, "Leia no seu ritmo e responda uma pergunta.", `#/leitura/${t.id}`)),
];
// o próximo passo do curso, com o nome do treino quando é uma parada
export const seguir = p => { const x = proximoPasso(p), t = x.parada && acharPratica(x.parada.treino); return t ? { ...x, titulo: t.nome } : x; };
export const acharPratica = id => PRATICAS.find(x => x.id === id);

const chaveDe = q => JSON.stringify([q.tipo, q.variante, q.titulo, q.item?.palavra, q.deitada,  q.sinal, q.estimulo, q.pergunta, q.resposta, q.sinais]);
// n questões sem repetir, alternando os geradores; menos quando falta material no nível
export function colherDe(gera, nivel, n, rng = Math.random, vistas = new Set()) {
  const qs = [];
  for (let k = 0, nulos = 0; qs.length < n && nulos < 24; k++) {
    const q = G[gera[k % gera.length]](nivel, rng), c = q && chaveDe(q);
    if (q && !vistas.has(c)) { vistas.add(c); qs.push(q); nulos = 0; } else nulos++;
  }
  return qs;
}
// eventos = histórico, só para "palavras novas" (nunca vistas) e "antes e agora" (as primeiras escritas)
export function montarPratica(pr, nivel, rng = Math.random, eventos = []) {
  const niv = { ...nivel };
  if (pr.novas) { const v = new Set(eventos.map(e => e.palavra)), l = nivel.palavras.filter(w => !v.has(w)); if (l.length >= 6) niv.palavras = l; }
  if (pr.antes) { const l = [...new Set(eventos.filter(e => e.tipo === "tela" && /^\p{Ll}{3,}$/u.test(e.palavra ?? "")).map(e => e.palavra))].slice(0, 6); if (l.length) niv.palavras = l; }
  // do tema, só as palavras que se escrevem com os sinais já ensinados
  if (pr.tema) niv.palavras = conteudo.temas.find(t => t.id === pr.tema).palavras.split(" ").filter(w => { const s = sinaisDe(w, niv.cap); return s.length && s.every(x => POSICAO.has(x) || niv.ensinados.some(e => chaveS(e) === chaveS(x))); });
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
// igual para todos no mesmo dia: usa sempre os sinais da Unidade I, qualquer que seja o nível de quem joga
export const montarQuebraCabeca = (dia, nivel = nivelEm("I.21")) => { const rng = semente(`q${dia}`); return colherDe(embaralhar(QUEBRA, rng), nivel, 1, rng); };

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
import { sinaisDe, POSICAO } from "./palavras.js";
const formaTem = (w, nivel, s) => sinaisDe(w, nivel.cap).some(x => (x.startsWith("S (") ? "S" : x) === s);
// refaz as palavras erradas hoje, tal como foram perguntadas
export const errosDeHoje = (eventos, dia) => [...new Set(eventos.filter(e => !e.certo && e.tentativa === 1 && e.tipo !== "som" && new Date(e.ts).toDateString() === dia).map(e => e.palavra).filter(Boolean))];

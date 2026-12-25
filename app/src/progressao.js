// Progressão de dificuldade: em que passo, com que dificuldade e a partir de que módulo cada formato entra no curso.
// 1 reconhecer o sinal · 2 comparar, com apoio · 3 montar, apoio que some · 4 fazer de memória · 5 em contexto ou sem ver o traço.
// `ate`: apoio que deixa de aparecer. `so: "regra"`: só nos módulos que ensinam uma regra.
const f = (id, passo, dif, desde, extra) => ({ id, passo, dif, desde, ...extra });
export const FORMATOS = [
  // sons (Fonética): não usam sinais
  f("mudas", "distinguir", 2, "F.01", { sons: true }), f("contarSons", "aplicar", 3, "F.01", { sons: true }), f("tonica", "distinguir", 2, "F.03", { sons: true }), f("ditongoHiato", "aplicar", 3, "F.11", { sons: true }),
  // ver
  f("direcao", "ver", 1, "I.03"), f("ondeComeca", "ver", 1, "I.03"), f("cartao", "ver", 1, "I.03"), f("noLugar", "ver", 1, "II.14"), f("cartaoRegra", "ver", 1, "II.12", { so: "regra" }),
  // distinguir
  f("intruso", "distinguir", 2, "I.10"), f("rotular", "distinguir", 2, "I.08"), f("surdoSonoro", "distinguir", 2, "I.15", { ate: "VI.18" }), f("comprimento", "distinguir", 2, "I.08", { ate: "VIII.06" }), f("paresMinimos", "distinguir", 2, "I.10"),
  f("comSem", "distinguir", 2, "II.12", { so: "regra" }), f("versaoCerta", "distinguir", 3, "I.12"), f("erroPlantado", "distinguir", 3, "I.12"), f("vf", "distinguir", 3, "I.12"), f("baldesRegra", "distinguir", 3, "II.13", { so: "regra" }),
  f("qualRegra", "distinguir", 3, "IV.03", { so: "regra" }), f("qualDividir", "distinguir", 3, "X.01", { so: "regra" }), f("radicalSufixo", "distinguir", 3, "X.03", { so: "regra" }), f("excecao", "distinguir", 4, "V.05", { so: "regra" }),
  // montar
  f("completar", "montar", 2, "I.08"), f("proximo", "montar", 3, "I.08"), f("reordenar", "montar", 3, "I.08"), f("fechar", "montar", 3, "I.12"),
  // escrever: o apoio some aos poucos
  f("sobre", "escrever", 2, "I.03", { ate: "VII.12" }), f("laco", "escrever", 2, "I.05", { ate: "VIII.06" }), f("proporcao", "escrever", 2, "I.06", { ate: "IV.14" }), f("guiaSome", "escrever", 3, "I.12"), f("dica", "escrever", 3, "II.03"),
  f("inclinada", "escrever", 3, "III.05"), f("semLevantar", "escrever", 3, "II.12"), f("consistencia", "escrever", 4, "II.08"), f("aplicarRegra", "escrever", 4, "III.07", { so: "regra" }), f("copiarPapel", "escrever", 4, "IV.01"),
  f("pequeno", "escrever", 4, "VIII.01"), f("ditadoTela", "escrever", 5, "V.05"), f("tracoSome", "escrever", 5, "X.01"), f("abreviando", "escrever", 5, "XVIII.01"),
  // usar: palavras e frases em contexto
  f("quantosSinais", "usar", 3, "I.08"), f("revelar", "usar", 3, "I.12"), f("cacaSinal", "usar", 3, "I.12"), f("cacaPalavra", "usar", 3, "I.12"), f("perguntas", "usar", 3, "I.16"), f("ouvirEscolher", "usar", 4, "II.03"), f("outraMao", "usar", 4, "II.08"),
  f("familia", "usar", 4, "VI.11"), f("homofona", "usar", 4, "V.11"), f("montarFrase", "usar", 4, "III.07"), f("ordenarFrase", "usar", 4, "III.10"), f("lacuna", "usar", 4, "III.13"), f("sobrando", "usar", 4, "IV.05"),
  f("corrigir", "usar", 5, "IV.10"), f("secreta", "usar", 5, "VI.04"), f("proverbio", "usar", 5, "VI.18"), f("numeros", "usar", 5, "XVI.05"), f("endereco", "usar", 5, "XVI.05"),
  // ritmo: só o que se responde num olhar
  f("silaba", "ritmo", 3, "I.09"), f("flash", "ritmo", 4, "I.12"),
];
// quantos formatos da tabela entram em cada passo; o resto são as perguntas de base do módulo (sinal, palavra, regra)
export const VARIADOS = { ver: 1, distinguir: 3, aplicar: 2, montar: 2, escrever: 3, usar: 4, ritmo: 2 };
const BASE = { som: 1, sinal: 1, escolha: 2, parear: 2, ler: 2, regra: 2, contornar: 2, montar: 3, digitar: 4, tela: 4 };
const porId = new Map(FORMATOS.map(x => [x.id, x]));
export const dificuldade = q => porId.get(q.variante)?.dif ?? BASE[q.tipo] ?? 3;

// ordem de preferência dos formatos em cada módulo e passo: o menos usado até ali vem primeiro, para todos voltarem ao longo do curso.
// Formato que estreia entra com a contagem do menos usado (não toma a vez dos outros); empate, o mais fácil antes
export function planoDe(modulos) {
  const usos = new Map(), plano = new Map(), indice = new Map(modulos.map((m, i) => [m.id, i]));
  modulos.forEach((m, i) => {
    for (const passo of Object.keys(VARIADOS)) {
      if (passo === "ver" && m.tipo === "par") continue; // o par já foi visto, sinal a sinal
      const c = FORMATOS.filter(x => x.passo === passo && !!x.sons === (m.tipo === "som") && indice.get(x.desde) <= i && (!x.ate || indice.get(x.ate) >= i) && (x.so !== "regra" || m.ensina));
      const velhos = c.filter(x => usos.has(x.id)).map(x => usos.get(x.id)), min = velhos.length ? Math.min(...velhos) : 0;
      c.forEach(x => { if (!usos.has(x.id)) usos.set(x.id, min - 1); });
      c.sort((a, b) => usos.get(a.id) - usos.get(b.id) || a.dif - b.dif);
      c.slice(0, VARIADOS[passo]).forEach(x => usos.set(x.id, usos.get(x.id) + 1));
      plano.set(`${m.id}/${passo}`, c.map(x => x.id));
    }
  });
  return plano;
}

// Paradas: treinos inteiros (jogo, texto, ditado, velocidade) no meio da unidade, depois do módulo em que já dá para fazer.
// [depois de, treino (praticas.js)]. Não travam o curso: o módulo seguinte abre com o anterior
export const PARADAS = [
  ["I.10", "memoria"], ["I.15", "precisao"], ["I.18", "aquecer"], ["I.21", "caca"],
  ["II.04", "imprimir"], ["II.08", "sudoku"], ["II.11", "sprint"], ["II.14", "zen"],
  ["III.05", "labirinto"], ["III.09", "duelo"], ["III.13", "cruzada"],
  ["IV.05", "frase"], ["IV.09", "piramide"], ["IV.12", "tema-verbos"], ["IV.14", "ditado"],
  ["V.05", "relampago"], ["V.08", "tema-coloquial"], ["V.11", "escrita"],
  ["VI.04", "secreta"], ["VI.07", "tema-comida"], ["VI.11", "flash-comuns"], ["VI.13", "texto-gato"], ["VI.16", "texto-recado"], ["VI.18", "texto-raposa"],
  ["VII.03", "tema-siglas"], ["VII.07", "texto-manha"], ["VII.09", "proverbios"], ["VII.12", "texto-corvo"],
  ["VIII.03", "tema-conjugados"], ["VIII.06", "texto-feira"],
  ["IX.04", "ditado"], ["IX.07", "texto-chuva"],
  ["X.03", "tema-aula"], ["X.06", "texto-aula"],
  ["XI.05", "dupla"], ["XI.10", "texto-cigarra"], ["XI.15", "escrita"],
  ["XII.05", "tema-profissoes"], ["XII.10", "texto-memoria"], ["XII.14", "duelo-rapido"],
  ["XIII.05", "tema-estrangeiras"], ["XIII.11", "texto-lebre"], ["XIII.16", "tema-dificeis"],
  ["XIV.05", "tema-carta"], ["XIV.09", "novas"], ["XIV.12", "texto-farol"],
  ["XV.04", "frase"], ["XV.07", "postal"],
  ["XVI.01", "tema-nomes"], ["XVI.03", "numeros"], ["XVI.05", "enderecos"],
  ["XVII.01", "aquecer"], ["XVII.02", "longo"], ["XVII.03", "ditado"], ["XVII.04", "antes"], ["XVII.04", "escrita"],
  ["XVIII.03", "tema-trabalho"], ["XVIII.05", "abreviar"], ["XIX.02", "texto-ata"], ["XX.03", "tema-cidades"], ["XX.04", "texto-bolo"],
].map(([depois, treino]) => ({ id: `${depois}+${treino}`, depois, treino }));
export const paradasDepois = id => PARADAS.filter(x => x.depois === id);

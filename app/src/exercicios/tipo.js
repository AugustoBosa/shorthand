// qual componente mostra a questão. Em movimento não dá para desenhar: tela/papel viram montar, contornar vira "qual sinal é este?"
const DIRETOS = ["sinal", "regra", "parear", "completar", "digitar", "som", "escolha", "opcao", "tocar", "ordenar", "baldes", "cartao", "memoria", "labirinto", "sudoku", "cruzada", "medir"];
export const tipoDe = (q, movimento) =>
  q.tipo === "contornar" ? (movimento ? "sinal" : "contornar")
  : DIRETOS.includes(q.tipo) ? q.tipo
  : movimento && q.pecas ? "montar"
  : q.tipo === "montar" && !q.pecas ? "papel"
  : q.tipo;

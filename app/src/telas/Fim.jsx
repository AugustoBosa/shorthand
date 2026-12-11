import { sequenciaAtual } from "../progresso.js";

export default function Fim({ resultado, progresso }) {
  const { trilhaId, titulo, cabecalho = "Lição concluída!", acertos, total, xpGanho } = resultado;
  return (
    <main className="fim">
      <h1>{cabecalho}</h1>
      <p>{titulo}</p>
      <ul className="numeros">
        <li><strong>+{xpGanho}</strong> XP</li>
        <li><strong>{acertos}/{total}</strong> acertos</li>
        <li><strong>🔥 {sequenciaAtual(progresso)}</strong> dias seguidos</li>
      </ul>
      <a className="botao principal" href={`#/trilha/${trilhaId}`}>Continuar</a>
    </main>
  );
}

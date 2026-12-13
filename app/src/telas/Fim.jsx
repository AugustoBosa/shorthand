import { sequenciaAtual, metaDe, xpHoje } from "../progresso.js";

export default function Fim({ resultado, progresso }) {
  const { trilhaId, titulo, cabecalho = "Lição concluída!", acertos, total, xpGanho } = resultado;
  return (
    <main className="fim">
      <h1>{cabecalho}</h1>
      <p>{titulo}</p>
      <ul className="numeros">
        <li><strong>+{xpGanho}</strong> XP</li>
        <li><strong>{total ? `${acertos}/${total}` : acertos}</strong> acertos</li>
        <li><strong>{Math.min(xpHoje(progresso), metaDe(progresso))}/{metaDe(progresso)}</strong> XP da meta de hoje{xpHoje(progresso) >= metaDe(progresso) ? " ✓" : ""}</li>
        <li><strong>🔥 {sequenciaAtual(progresso)}</strong> dias seguidos</li>
      </ul>
      <a className="botao principal" href={resultado.voltar ?? `#/trilha/${trilhaId}`}>Continuar</a>
    </main>
  );
}

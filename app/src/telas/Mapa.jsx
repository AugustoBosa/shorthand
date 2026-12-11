import { liberada } from "../progresso.js";

export default function Mapa({ trilha, progresso }) {
  return (
    <main>
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>{trilha.nome}</h1><a href={`#/sinais/${trilha.id}`}>Sinais</a><a href={`#/ditado/${trilha.id}`}>Ditado</a></header>
      <ol className="mapa">
        {trilha.licoes.map((l, i) => {
          const feita = progresso.licoes[l.id]?.concluida;
          const livre = liberada(trilha, progresso, i);
          return (
            <li key={l.id} className={feita ? "concluida" : livre ? "disponivel" : "bloqueada"}>
              {livre
                ? <a href={`#/licao/${l.id}`}>{feita ? "✓" : i + 1}<span>{l.titulo}</span></a>
                : <span aria-disabled="true">🔒<span>{l.titulo}</span></span>}
            </li>
          );
        })}
      </ol>
    </main>
  );
}

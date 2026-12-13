import { liberada, nivelDe, nivelLiberado } from "../progresso.js";

const NOMES = ["Reconhecer", "Montar e traçar", "De memória"];

// as seções cortam a lista em trechos seguidos: cada uma começa na lição `de`
export const secoesDe = trilha => {
  const grupos = [];
  trilha.licoes.forEach((l, i) => {
    const s = trilha.secoes?.find(x => x.de === l.id);
    if (s || !grupos.length) grupos.push({ nome: s?.nome ?? trilha.nome, guia: s?.guia, adicional: s?.adicional, licoes: [] });
    grupos.at(-1).licoes.push([l, i]);
  });
  return grupos;
};

export default function Mapa({ trilha, progresso }) {
  return (
    <main>
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>{trilha.nome}</h1><a href={`#/sinais/${trilha.id}`}>Sinais</a><a href={`#/ditado/${trilha.id}`}>Ditado</a></header>
      {trilha.introducao && (
        <details className="guia">
          <summary>Como estudar</summary>
          <ul>{trilha.introducao.map(t => <li key={t}>{t}</li>)}</ul>
        </details>
      )}
      {secoesDe(trilha).map((sec, n) => (
        <section key={sec.nome} className="secao">
          <h2>{sec.nome}{sec.adicional && <small className="selo"> fora do livro</small>}</h2>
          {sec.guia && <p className="guia-secao">{sec.guia}</p>}
          <ol className="mapa">
            {sec.licoes.map(([l, i]) => {
              const nivel = nivelDe(progresso.licoes[l.id]);
              const livre = liberada(trilha, progresso, i);
              const proximo = nivelLiberado(progresso, l.id);
              return (
                <li key={l.id} className={nivel ? "concluida" : livre ? "disponivel" : "bloqueada"}>
                  {livre ? (
                    <>
                      <a href={`#/licao/${l.id}/${nivel >= 3 ? 3 : proximo}`}>{nivel ? "✓" : i + 1}<span>{l.titulo}</span></a>
                      <span className="niveis" role="group" aria-label="Níveis">
                        {NOMES.map((n, k) => k < proximo
                          ? <a key={n} className={k < nivel ? "feito" : ""} href={`#/licao/${l.id}/${k + 1}`} aria-label={`Nível ${k + 1}: ${n}`} title={n}>{k + 1}</a>
                          : <span key={n} aria-disabled="true" title={n}>{k + 1}</span>)}
                      </span>
                    </>
                  ) : <span aria-disabled="true">🔒<span>{l.titulo}</span></span>}
                </li>
              );
            })}
          </ol>
          {sec.licoes.length > 1 && sec.licoes.every(([l]) => nivelDe(progresso.licoes[l.id]) >= 1)
            && <>
              <a className="botao desafio" href={`#/desafio/${trilha.id}/${n}`}>Desafio: {sec.nome}</a>
              {sec.licoes.some(([l]) => !l.fonetica) && <a className="botao desafio" href={`#/ditado/${trilha.id}/${n}`}>Ditado: {sec.nome}</a>}
            </>}
        </section>
      ))}
    </main>
  );
}

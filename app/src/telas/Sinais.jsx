import { tabelas } from "../motor/index.js";
import { trilhas } from "../trilhas/index.js";
import CartaoSinal from "../CartaoSinal.jsx";
import { dominio } from "../progresso.js";

const ROTULO = { novo: "ainda não visto", fraco: "precisa rever", aprendendo: "aprendendo", dominado: "dominado" };

export default function Sinais({ sistema, progresso }) {
  return (
    <main>
      <header className="topo"><a href={`#/trilha/${sistema}`} aria-label="Voltar">←</a><h1>Sinais: {trilhas[sistema].nome}</h1></header>
      <p className="aviso">Sinais desenhados por nós a partir das regras. Toque para repetir o traçado. A cor mostra o quanto você domina cada sinal.</p>
      {tabelas[sistema].map(([titulo, sub, sinais]) => (
        <section key={titulo}>
          <h2>{titulo}</h2>
          {sub && <p>{sub}</p>}
          <div className="grade">{sinais.map(([nome]) => {
            const d = progresso ? dominio(progresso, sistema, nome) : "novo";
            return <div key={nome} className={`dominio ${d}`}><CartaoSinal sistema={sistema} nome={nome} /><small>{ROTULO[d]}</small></div>;
          })}</div>
        </section>
      ))}
    </main>
  );
}

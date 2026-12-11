import { tabelas } from "../motor/index.js";
import { trilhas } from "../trilhas/index.js";
import CartaoSinal from "../CartaoSinal.jsx";

export default function Sinais({ sistema }) {
  return (
    <main>
      <header className="topo"><a href={`#/trilha/${sistema}`} aria-label="Voltar">←</a><h1>Sinais: {trilhas[sistema].nome}</h1></header>
      <p className="aviso">Sinais desenhados por nós a partir das regras. Toque para repetir o traçado.</p>
      {tabelas[sistema].map(([titulo, sub, sinais]) => (
        <section key={titulo}>
          <h2>{titulo}</h2>
          {sub && <p>{sub}</p>}
          <div className="grade">{sinais.map(([nome]) => <CartaoSinal key={nome} sistema={sistema} nome={nome} />)}</div>
        </section>
      ))}
    </main>
  );
}

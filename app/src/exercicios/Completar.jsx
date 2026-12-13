import { useMemo, useState } from "react";
import { tracar, tracarSinal } from "../motor/index.js";
import { Desenho } from "../Sinal.jsx";
import Retorno from "./Retorno.jsx";

function Peca({ nome, sistema }) {
  const { montado } = useMemo(() => tracarSinal(sistema, nome), [sistema, nome]);
  return montado ? <Desenho montado={montado} k={0.55} /> : <span>{nome}</span>;
}

// a palavra em sinais, com um buraco: o aluno escolhe o sinal que falta
export default function Completar({ questao, sistema, aoResponder }) {
  const { item, falta, opcoes } = questao;
  const { rotulos } = useMemo(() => tracar(sistema, item), [sistema, item]);
  const certo0 = rotulos[falta];
  const [escolha, setEscolha] = useState(null);
  const [verificado, setVerificado] = useState(false);
  const classe = o => !verificado ? (o === escolha ? "escolhida" : "") : o === certo0 ? "certa" : o === escolha ? "errada" : "";

  return (
    <section className="exercicio">
      <h2>Qual sinal falta?</h2>
      <p className="palavra">{item.palavra}</p>
      <div className="fileira" aria-label="Sinais da palavra">
        {rotulos.map((r, i) => (
          <span key={i} className={i === falta ? "peca-fileira vazio" : "peca-fileira"}>
            {i === falta ? (verificado ? <Peca nome={certo0} sistema={sistema} /> : "?") : <Peca nome={r} sistema={sistema} />}
          </span>
        ))}
      </div>
      <div className="opcoes desenhos">
        {opcoes.map(o => (
          <button key={o} aria-label={o} className={classe(o)} disabled={verificado} aria-pressed={o === escolha} onClick={() => setEscolha(o)}><Peca nome={o} sistema={sistema} /></button>
        ))}
      </div>
      {verificado
        ? <Retorno certo={escolha === certo0} resposta={certo0} motivo={`${certo0}: ${tracarSinal(sistema, certo0).dica}.`} aoContinuar={() => aoResponder(escolha === certo0, { dada: escolha })} />
        : <footer className="retorno"><button className="principal" disabled={escolha === null} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}

import { useMemo, useState } from "react";
import { tracar } from "../motor/index.js";
import Sinal from "../Sinal.jsx";
import Retorno from "./Retorno.jsx";

export default function Ler({ questao, sistema, aoResponder }) {
  const [escolha, setEscolha] = useState(null);
  const [verificado, setVerificado] = useState(false);
  const { item, opcoes } = questao;
  const montado = useMemo(() => tracar(sistema, item).montado, [sistema, item]);
  const certo = escolha === item.palavra;
  const motivo = !certo && escolha ? `“${item.palavra}”: ${tracar(sistema, item).rotulos.join(" · ")}. “${escolha}”: ${tracar(sistema, { ...item, palavra: escolha }).rotulos.join(" · ")}.` : "";
  const classe = o => !verificado ? (o === escolha ? "escolhida" : "") : o === item.palavra ? "certa" : o === escolha ? "errada" : "";

  return (
    <section className="exercicio">
      <h2>Que palavra é esta?</h2>
      <Sinal montado={montado} />
      <div className="opcoes">
        {opcoes.map(o => (
          <button key={o} className={classe(o)} disabled={verificado} aria-pressed={o === escolha} onClick={() => setEscolha(o)}>{o}</button>
        ))}
      </div>
      {verificado
        ? <Retorno certo={certo} resposta={item.palavra} motivo={motivo} aoContinuar={() => aoResponder(certo, { dada: escolha })} />
        : <footer className="retorno"><button className="principal" disabled={escolha === null} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}

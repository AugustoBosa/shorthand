import { useEffect, useState } from "react";
import { dizer, fala } from "../dizer.js";
import Retorno from "./Retorno.jsx";
import Fon from "../Fon.jsx";

// múltipla escolha escrita à mão no curso.json (compreensão da guia, ditongo × hiato…)
export default function Escolha({ questao, aoResponder }) {
  const { pergunta, opcoes, resposta, ouvir, explica } = questao;
  const [escolha, setEscolha] = useState(null);
  const [verificado, setVerificado] = useState(false);
  useEffect(() => { if (ouvir) dizer(ouvir); }, [ouvir]);
  const certo = escolha === resposta;
  const classe = o => !verificado ? (o === escolha ? "escolhida" : "") : o === resposta ? "certa" : o === escolha ? "errada" : "";
  return (
    <section className="exercicio">
      <h2><Fon>{pergunta}</Fon></h2>
      {ouvir && fala && <button onClick={() => dizer(ouvir)}>🔊 Ouvir “{ouvir}”</button>}
      <div className="opcoes">
        {opcoes.map(o => <button key={o} className={classe(o)} disabled={verificado} aria-pressed={o === escolha} onClick={() => setEscolha(o)}><Fon>{o}</Fon></button>)}
      </div>
      {verificado
        ? <Retorno certo={certo} resposta={resposta} motivo={explica} aoContinuar={() => aoResponder(certo, { dada: escolha })} />
        : <footer className="retorno"><button className="principal" disabled={escolha === null} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}

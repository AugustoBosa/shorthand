import { useContext, useEffect, useMemo, useState } from "react";
import { tracarSinal } from "../motor/index.js";
import { comparar } from "../correcao.js";
import { linhasDe, semPontos } from "../reconhecer.js";
import { reduzirTracos } from "../historico.js";
import { Cronometro } from "./cronometro.js";
import Quadro, { L, A } from "../Quadro.jsx";
import Retorno from "./Retorno.jsx";

// o sinal aparece esmaecido no quadro, centrado e ampliado; o aluno passa o dedo por cima
const MARGEM = 56;
export const encaixarGuia = ([x0, y0, x1, y1]) => {
  const s = Math.min((L - 2 * MARGEM) / ((x1 - x0) || 1), (A - 2 * MARGEM) / ((y1 - y0) || 1), 3);
  return `translate(${+(L / 2 - s * (x0 + x1) / 2).toFixed(2)} ${+(A / 2 - s * (y0 + y1) / 2).toFixed(2)}) scale(${+s.toFixed(3)})`;
};

export default function Contornar({ questao, sistema, aoResponder }) {
  const { sinal } = questao;
  const { montado } = useMemo(() => tracarSinal(sistema, sinal), [sistema, sinal]);
  const modelo = useMemo(() => {
    const [x0, , x1] = montado.caixa;
    return { montado, transform: encaixarGuia(montado.caixa), pauta: { x0: x0 - 12, x1: x1 + 12, base: montado.base ?? montado.postos[0].inicio[1] } };
  }, [montado]);
  const [tracos, setTracos] = useState([]);
  const [resultado, setResultado] = useState(null);
  const marcar = useContext(Cronometro);
  useEffect(() => { if (resultado) marcar?.(); }, [resultado]); // eslint-disable-line react-hooks/exhaustive-deps

  function conferir() {
    setResultado(comparar(semPontos(tracos), linhasDe(montado)));
  }

  return (
    <section className="exercicio">
      <h2>Passe o dedo por cima do sinal</h2>
      <p className="palavra">{sinal}</p>
      <Quadro tracos={tracos} aoMudar={setTracos} modelo={modelo} travado={!!resultado} />
      {resultado ? (
        <footer className={`retorno ${resultado.certo ? "ok" : "erro"}`} role="status">
          <strong>{resultado.certo ? "Correto!" : resultado.invertido ? "Você traçou no sentido contrário." : "Ficou diferente do modelo."}</strong>
          {resultado.certo
            ? <button className="principal" onClick={() => aoResponder(true, { dada: reduzirTracos(tracos) })} autoFocus>Continuar</button>
            : <div className="duplo">
                <button onClick={() => aoResponder(true, { dada: reduzirTracos(tracos) })}>Contar como certo</button>
                <button className="principal" onClick={() => aoResponder(false, { dada: reduzirTracos(tracos) })} autoFocus>Continuar</button>
              </div>}
        </footer>
      ) : (
        <footer className="retorno">
          <div className="duplo">
            <button onClick={() => setTracos([])} disabled={!tracos.length}>Limpar</button>
            <button className="principal" disabled={!semPontos(tracos).length} onClick={conferir}>Conferir</button>
          </div>
        </footer>
      )}
    </section>
  );
}

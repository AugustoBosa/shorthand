import { useContext, useMemo, useState } from "react";
import { tracarSinal } from "../motor/index.js";
import { diagnosticar, modeloDe } from "../motor/leitura.js";
import { reduzirTracos } from "../historico.js";
import { Cronometro } from "./cronometro.js";
import Quadro, { L, A } from "../Quadro.jsx";
import Partes, { pintar } from "../Partes.jsx";
import Retorno from "./Retorno.jsx";

// o sinal aparece esmaecido no quadro, centrado e ampliado; o aluno passa o dedo por cima
const MARGEM = 56;
export const escalaGuia = ([x0, y0, x1, y1]) => Math.min((L - 2 * MARGEM) / ((x1 - x0) || 1), (A - 2 * MARGEM) / ((y1 - y0) || 1), 3);
export const encaixarGuia = ([x0, y0, x1, y1]) => {
  const s = escalaGuia([x0, y0, x1, y1]);
  return `translate(${+(L / 2 - s * (x0 + x1) / 2).toFixed(2)} ${+(A / 2 - s * (y0 + y1) / 2).toFixed(2)}) scale(${+s.toFixed(3)})`;
};

export default function Contornar({ questao, sistema, aoResponder }) {
  const { sinal } = questao;
  const { montado } = useMemo(() => tracarSinal(sistema, sinal), [sistema, sinal]);
  const modelo = useMemo(() => {
    const [x0, , x1] = montado.caixa;
    return { montado, transform: encaixarGuia(montado.caixa), pauta: { x0: x0 - 12, x1: x1 + 12, base: montado.base ?? montado.postos[0].inicio[1] } };
  }, [montado]);
  const [tracos, setTracos] = useState([]), [d, setD] = useState(null), marcar = useContext(Cronometro);
  const conferir = () => { marcar?.(); setD(diagnosticar(tracos, montado, { modelo: modeloDe(montado), escala: escalaGuia(montado.caixa) })); };
  const responder = certo => aoResponder(certo, { dada: reduzirTracos(tracos), partes: d.partes.map(p => ({ s: p.rotulo, ok: p.ok, m: p.texto || undefined, p: p.parece })) });

  return (
    <section className="exercicio">
      <h2>Passe por cima do sinal</h2>
      <p className="palavra">{sinal}</p>
      <Quadro tracos={tracos} aoMudar={setTracos} modelo={modelo} travado={!!d} pintado={d ? pintar(d) : undefined} />
      {d ? (
        <>
          {!d.certo && <Partes d={d} />}
          <Retorno certo={d.certo} titulo={d.certo ? undefined : "Ficou diferente do modelo."} aoContinuar={() => responder(true)}
            acao={d.certo ? undefined : <div className="duplo"><button onClick={() => responder(true)}>Contar como certo</button><button className="principal" autoFocus onClick={() => responder(false)}>Continuar</button></div>} />
        </>
      ) : (
        <footer className="retorno"><div className="duplo">
          <button onClick={() => setTracos([])} disabled={!tracos.length}>Limpar</button>
          <button className="principal" disabled={!tracos.length} onClick={conferir}>Conferir</button>
        </div></footer>
      )}
    </section>
  );
}

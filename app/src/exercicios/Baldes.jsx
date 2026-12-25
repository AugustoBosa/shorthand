import { useState } from "react";
import { VistaPeca } from "../Vista.jsx";
import Retorno from "./Retorno.jsx";
import Verificar from "./Verificar.jsx";

// separar em dois grupos: cada item tem um botão por grupo (funciona com teclado e dedo, sem arrastar)
export default function Baldes({ questao, aoResponder }) {
  const { titulo, baldes, itens, motivo } = questao, cap = questao.item?.cap;
  const [em, setEm] = useState({}), [verificado, setVerificado] = useState(false);
  const erros = itens.filter(i => em[i.id] !== i.balde), certo = !erros.length;
  return (
    <section className="exercicio">
      <h2>{titulo}</h2>
      <ul className="baldes">
        {itens.map(it => (
          <li key={it.id} className={verificado ? (em[it.id] === it.balde ? "certa" : "errada") : ""}>
            <VistaPeca v={it.v} cap={cap} />
            <div className="duplo">{baldes.map((b, k) => <button key={b} aria-pressed={em[it.id] === k} disabled={verificado} className={verificado && k === it.balde ? "certa" : em[it.id] === k ? "escolhida" : ""} onClick={() => setEm(e => ({ ...e, [it.id]: k }))}>{b}</button>)}</div>
          </li>
        ))}
      </ul>
      {verificado
        ? <Retorno certo={certo} titulo={certo ? undefined : `${erros.length} no grupo errado`} motivo={motivo} aoContinuar={() => aoResponder(certo, { dada: itens.map(i => `${i.v.t ?? i.v.s}: ${baldes[em[i.id]]}`), falhas: erros.map(e => e.v.s).filter(Boolean) })} />
        : <Verificar pronto={itens.every(i => em[i.id] !== undefined)} aoVerificar={() => setVerificado(true)} />}
    </section>
  );
}

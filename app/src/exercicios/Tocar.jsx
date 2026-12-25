import { useEffect, useState } from "react";
import { dizer } from "../dizer.js";
import Vista, { VistaPeca } from "../Vista.jsx";
import Retorno from "./Retorno.jsx";
import Verificar from "./Verificar.jsx";

// marcar as partes certas (uma ou várias): sinais, palavras de uma frase, letras, sílabas, grade
export default function Tocar({ questao, aoResponder }) {
  const { titulo, estimulo, pecas, certas, motivo, grade, corrida, ouvir } = questao, cap = questao.item?.cap;
  const [marcadas, setMarcadas] = useState([]), [verificado, setVerificado] = useState(false), varias = certas.length > 1 || grade;
  useEffect(() => { if (ouvir) dizer(ouvir); }, [ouvir]);
  const certo = marcadas.length === certas.length && certas.every(c => marcadas.includes(c));
  const classe = id => (!verificado ? (marcadas.includes(id) ? "escolhida" : "") : certas.includes(id) ? "certa" : marcadas.includes(id) ? "errada" : "");
  const tocar = id => setMarcadas(m => (varias ? (m.includes(id) ? m.filter(x => x !== id) : [...m, id]) : [id]));
  return (
    <section className="exercicio">
      <h2>{titulo}</h2>
      {estimulo && <Vista v={estimulo} cap={cap} verificado={verificado} />}
      <div className={grade ? "opcoes desenhos tres" : corrida ? "corrida" : "corrida sinais"}>
        {pecas.map((p, i) => <button key={p.id} className={classe(p.id)} disabled={verificado} aria-pressed={marcadas.includes(p.id)} aria-label={p.v.t === undefined ? `Parte ${i + 1}` : undefined} onClick={() => tocar(p.id)}><VistaPeca v={p.v} cap={cap} />{verificado && p.v.w && <small>{p.v.w}</small>}</button>)}
      </div>
      {verificado
        ? <Retorno certo={certo} titulo={certo ? undefined : varias ? "Veja as marcadas em verde." : "Era a marcada em verde."} motivo={motivo} aoContinuar={() => aoResponder(certo, { dada: marcadas.map(i => { const v = pecas.find(p => p.id === i).v; return v.t ?? v.w ?? v.s; }) })} />
        : <Verificar pronto={marcadas.length > 0} aoVerificar={() => setVerificado(true)} />}
    </section>
  );
}

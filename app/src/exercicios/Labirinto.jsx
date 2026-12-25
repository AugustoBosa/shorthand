import { useState } from "react";
import { VistaPeca } from "../Vista.jsx";
import Retorno from "./Retorno.jsx";

// siga os sinais da palavra, de casa em casa vizinha
export default function Labirinto({ questao, aoResponder }) {
  const { palavra, lado, grade, seq, inicio } = questao;
  const [cam, setCam] = useState([inicio]), [erros, setErros] = useState(0), [ruim, setRuim] = useState(null);
  const pronto = cam.length === seq.length, u = cam.at(-1), base = s => (s.startsWith("S (") ? "S" : s);
  const vizinha = i => Math.abs(Math.floor(i / lado) - Math.floor(u / lado)) + Math.abs((i % lado) - (u % lado)) === 1;
  function tocar(i) {
    if (base(grade[i]) === base(seq[cam.length])) { setCam([...cam, i]); setRuim(null); } else { setErros(e => e + 1); setRuim(i); }
  }
  return (
    <section className="exercicio">
      <h2>Escreva “{palavra}” andando pela grade</h2>
      <p>Comece na casa marcada. Sinal {Math.min(cam.length + 1, seq.length)} de {seq.length}.</p>
      <div className="tabuleiro" style={{ "--lado": lado }}>
        {grade.map((s, i) => <button key={i} className={cam.includes(i) ? "certa" : i === ruim ? "errada" : ""} disabled={pronto || cam.includes(i) || !vizinha(i)} aria-label={s} onClick={() => tocar(i)}><VistaPeca v={{ s }} k={0.35} /></button>)}
      </div>
      {!pronto && cam.length > 1 && <button className="leve" onClick={() => setCam(c => c.slice(0, -1))}>Voltar uma casa</button>}
      {pronto && <Retorno certo={erros === 0} titulo={erros ? `Chegou, com ${erros} ${erros === 1 ? "desvio" : "desvios"}` : undefined} motivo={seq.join(" · ")} aoContinuar={() => aoResponder(erros === 0, { dada: `${erros} desvios` })} />}
    </section>
  );
}

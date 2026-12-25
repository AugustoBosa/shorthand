import { useState } from "react";
import { VistaPeca } from "../Vista.jsx";
import Retorno from "./Retorno.jsx";
import Verificar from "./Verificar.jsx";

export default function Sudoku({ questao, aoResponder }) {
  const { sinais, inicial, solucao } = questao;
  const [g, setG] = useState(inicial), [casa, setCasa] = useState(inicial.indexOf(null)), [verificado, setVerificado] = useState(false);
  const certo = g.every((x, i) => x === solucao[i]);
  return (
    <section className="exercicio">
      <h2>Cada sinal uma vez por linha, coluna e quadrado</h2>
      <div className="tabuleiro sudoku" style={{ "--lado": 4 }}>
        {g.map((s, i) => <button key={i} className={`${inicial[i] ? "fixa" : ""} ${verificado && !inicial[i] ? (s === solucao[i] ? "certa" : "errada") : i === casa ? "escolhida" : ""}`} disabled={!!inicial[i] || verificado} aria-label={`Linha ${Math.floor(i / 4) + 1}, coluna ${(i % 4) + 1}: ${s ?? "vazia"}`} onClick={() => setCasa(i)}>{s && <VistaPeca v={{ s }} k={0.35} />}</button>)}
      </div>
      {!verificado && <div className="opcoes desenhos quatro">{sinais.map(s => <button key={s} aria-label={s} onClick={() => { if (casa < 0) return; const h = g.map((x, i) => (i === casa ? s : x)); setG(h); setCasa(h.indexOf(null) >= 0 ? h.indexOf(null) : casa); }}><VistaPeca v={{ s }} k={0.4} /></button>)}</div>}
      {verificado
        ? <Retorno certo={certo} titulo={certo ? undefined : "Veja as casas em vermelho."} aoContinuar={() => aoResponder(certo, { dada: `${g.filter((x, i) => x === solucao[i]).length} de 16` })} />
        : <Verificar pronto={g.every(Boolean)} aoVerificar={() => setVerificado(true)} />}
    </section>
  );
}

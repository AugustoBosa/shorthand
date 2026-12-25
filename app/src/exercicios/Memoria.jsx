import { useEffect, useState } from "react";
import { VistaPeca } from "../Vista.jsx";
import Retorno from "./Retorno.jsx";

export default function Memoria({ questao, aoResponder }) {
  const { cartas, pares } = questao;
  const [abertas, setAbertas] = useState([]), [achados, setAchados] = useState([]), [jogadas, setJogadas] = useState(0);
  useEffect(() => {
    if (abertas.length < 2) return;
    const igual = cartas[abertas[0]].par === cartas[abertas[1]].par;
    const t = setTimeout(() => { if (igual) setAchados(a => [...a, cartas[abertas[0]].par]); setAbertas([]); }, igual ? 350 : 1100);
    return () => clearTimeout(t);
  }, [abertas, cartas]);
  const pronto = achados.length === pares.length, bom = jogadas <= pares.length * 2 + 2;
  return (
    <section className="exercicio">
      <h2>Ache os pares</h2>
      <p>{jogadas} jogadas · {achados.length} de {pares.length} pares</p>
      <div className="opcoes desenhos tres memoria">
        {cartas.map((c, i) => { const feita = achados.includes(c.par), vira = feita || abertas.includes(i); return (
          <button key={i} className={feita ? "certa" : vira ? "escolhida" : "virada"} disabled={vira || abertas.length === 2} aria-label={vira ? c.par : `Carta ${i + 1}`} onClick={() => { setAbertas(a => [...a, i]); if (abertas.length) setJogadas(j => j + 1); }}>{vira ? <VistaPeca v={c.v} k={0.4} /> : "?"}</button>
        ); })}
      </div>
      {pronto && <Retorno certo titulo={bom ? `Tudo em ${jogadas} jogadas!` : `Feito em ${jogadas} jogadas.`} aoContinuar={() => aoResponder(true, { dada: `${jogadas} jogadas` })} />}
    </section>
  );
}

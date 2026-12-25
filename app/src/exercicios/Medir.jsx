import { useMemo, useState } from "react";
import { tracarSinal } from "../motor/index.js";
import { compr, diagnosticar, linhasDe } from "../motor/leitura.js";
import { reduzirTracos } from "../historico.js";
import Quadro from "../Quadro.jsx";
import { VistaPeca } from "../Vista.jsx";
import Retorno from "./Retorno.jsx";

// escreve o curto e o longo e mede a proporção entre os dois
export default function Medir({ questao, aoResponder }) {
  const { sinais, razao } = questao, [a, b] = useMemo(() => sinais.map(s => tracarSinal("gregg", s).montado), [sinais]);
  const [tracos, setTracos] = useState([]), [r, setR] = useState(null);
  function conferir() {
    const [t1, t2] = tracos, feita = compr(t2) / compr(t1);
    // cada um na sua própria escala: aqui só a forma; o tamanho é a proporção
    const forma = [[t1, a], [t2, b]].map(([t, m]) => { const d = diagnosticar([t], m, { escala: compr(t) / compr(linhasDe(m)[0]) }); return d.partes[0].ok; });
    setR({ feita, forma, certo: forma.every(Boolean) && feita > razao * 0.72 && feita < razao * 1.4 });
  }
  return (
    <section className="exercicio">
      <h2>Escreva os dois, o curto e depois o longo</h2>
      <div className="corrida sinais">{sinais.map(s => <span key={s} className="peca-fileira"><VistaPeca v={{ s }} /></span>)}</div>
      <Quadro tracos={tracos} aoMudar={f => setTracos(t => f(t).slice(0, 2))} travado={!!r} guia />
      {r ? <Retorno certo={r.certo} titulo={r.certo ? "Boa proporção!" : r.forma.every(Boolean) ? `O longo ficou ${r.feita.toFixed(1)} vezes o curto` : `Confira a forma do ${sinais[r.forma.indexOf(false)]}`} motivo={`O longo mede cerca de ${razao.toFixed(1)} vezes o curto.`} nota={r.certo && <p>O seu longo mede {r.feita.toFixed(1)} vezes o curto. No modelo são {razao.toFixed(1)}.</p>} aoContinuar={() => aoResponder(r.certo, { dada: reduzirTracos(tracos) })} />
        : <footer className="retorno"><div className="duplo"><button disabled={!tracos.length} onClick={() => setTracos([])}>Limpar</button><button className="principal" disabled={tracos.length < 2 || tracos.some(t => compr(t) < 10)} onClick={conferir}>Medir</button></div></footer>}
    </section>
  );
}

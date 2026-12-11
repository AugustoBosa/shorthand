import { useMemo, useState } from "react";
import { tracar } from "../motor/index.js";
import { frasesGregg } from "../motor/gregg.js";
import Sinal from "../Sinal.jsx";

function Palavra({ palavra, sistema }) {
  const t = useMemo(() => tracar(sistema, { palavra }), [palavra, sistema]);
  return (
    <figure className="cartao-sinal">
      <Sinal montado={t.montado} />
      <figcaption>
        <strong>{palavra}</strong>
        <span>{t.rotulos.join(" · ")}</span>
        {t.avisos.map(a => <small key={a} className="selo">{a}</small>)}
      </figcaption>
    </figure>
  );
}

export default function Escrever() {
  const [texto, setTexto] = useState("casa de pedra");
  const [sistema, setSistema] = useState("gregg");
  // no Gregg, palavras que formam frase (cap. XVI) saem num traço só
  const palavras = (sistema === "gregg" ? frasesGregg(texto) : texto.split(/[^\p{L}]+/u).filter(Boolean)).slice(0, 12);
  return (
    <main>
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>Escrever</h1></header>
      <label className="campo">Texto
        <input value={texto} onChange={e => setTexto(e.target.value)} maxLength={120} autoComplete="off" />
      </label>
      <div className="duplo" role="group" aria-label="Sistema">
        {["gregg", "maron"].map(s => (
          <button key={s} aria-pressed={s === sistema} className={s === sistema ? "escolhida" : ""} onClick={() => setSistema(s)}>
            {s === "gregg" ? "Gregg" : "Maron"}
          </button>
        ))}
      </div>
      <p className="aviso">Escrita automática pelo som. Use acento para marcar e/o aberto (é, ó) ou fechado (ê, ô).</p>
      <div className="grade">{palavras.map((p, i) => <Palavra key={`${i}-${p}`} palavra={p} sistema={sistema} />)}</div>
    </main>
  );
}

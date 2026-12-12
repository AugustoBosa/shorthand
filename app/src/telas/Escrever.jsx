import { useMemo, useState } from "react";
import { tracar } from "../motor/index.js";
import { frasesGregg } from "../motor/gregg.js";
import Sinal from "../Sinal.jsx";

function Palavra({ palavra }) {
  const t = useMemo(() => tracar("gregg", { palavra }), [palavra]);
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
  // palavras que formam frase (cap. XVI) saem num traço só
  const palavras = frasesGregg(texto).slice(0, 20);
  return (
    <main>
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>Escrever</h1></header>
      <label className="campo">Texto
        <textarea value={texto} onChange={e => setTexto(e.target.value)} maxLength={120} rows={2} autoComplete="off" />
      </label>
      <p className="aviso">Escrita automática pelo som. Use acento para marcar e/o aberto (é, ó) ou fechado (ê, ô). Pontuação: . ? , ( ) - e travessão (--); Enter fecha o parágrafo.</p>
      <div className="grade">{palavras.map((p, i) => <Palavra key={`${i}-${p}`} palavra={p} />)}</div>
    </main>
  );
}

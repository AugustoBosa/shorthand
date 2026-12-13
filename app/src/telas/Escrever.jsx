import { useMemo, useState } from "react";
import { tracar } from "../motor/index.js";
import { frasesGregg } from "../motor/gregg.js";
import Sinal from "../Sinal.jsx";


function Palavra({ palavra, abrev }) {
  // palavras de 5 letras ou mais abreviam (dentro de frase também); as curtas e os sinais soltos (números, pontuação, iniciais) seguem pelo motor
  const item = useMemo(() => abrev && /^[\p{Ll}\s]*\p{Ll}{5}[\p{Ll}\s]*$/u.test(palavra) ? { palavra, abrev } : { palavra }, [palavra, abrev]);
  const t = useMemo(() => tracar("gregg", item), [item]);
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
  const [abrev, setAbrev] = useState(0); // 0 = escreve inteira; 1 a 3 = quantas consoantes ficam
  // palavras que formam frase (cap. XVI) saem num traço só
  const palavras = frasesGregg(texto).slice(0, 20);
  return (
    <main>
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>Escrever</h1></header>
      <label className="campo">Texto
        <textarea value={texto} onChange={e => setTexto(e.target.value)} maxLength={120} rows={2} autoComplete="off" />
      </label>
      <p className="aviso">Escrita automática pelo som. Use acento para marcar e/o aberto (é, ó) ou fechado (ê, ô). Pontuação: . ? , ( ) - e travessão (--); Enter fecha o parágrafo.</p>
      <label className="campo">Abreviar palavras longas
        <select value={abrev} onChange={e => setAbrev(Number(e.target.value))}>
          <option value={0}>Não abreviar</option>
          <option value={1}>1 consoante</option>
          <option value={2}>2 consoantes</option>
          <option value={3}>3 consoantes</option>
        </select>
      </label>
      {abrev > 0 && <p className="aviso">Crie as suas: sem vogais, só as primeiras consoantes. Confira se a forma não sai igual à de outra palavra que você usa; se sair, passe para mais uma consoante.</p>}
      <div className="grade">{palavras.map((p, i) => <Palavra key={`${i}-${p}-${abrev}`} palavra={p} abrev={abrev} />)}</div>
    </main>
  );
}

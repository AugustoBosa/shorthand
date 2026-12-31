import { GRUPOS, DITONGOS, MARCAS } from "../fonetica/alfabeto.js";
import { dizer, fala } from "../dizer.js";
import Fon from "../Fon.jsx";
import { Neutro } from "./Portal.jsx";

const limpa = ex => ex.replace(/[[\]]/g, "");

// palavra-exemplo: diz em voz alta ao tocar (sem voz no aparelho, é só texto)
function Palavra({ children, ex = children }) {
  const dentro = <span>{ex.split(/\[(.+?)\]/).map((t, i) => (i % 2 ? <b key={i}>{t}</b> : t))}</span>;
  return fala ? <button className="exemplo" onClick={() => dizer(limpa(ex))} aria-label={`Ouvir ${limpa(ex)}`}>{dentro}</button> : <span className="exemplo">{dentro}</span>;
}

export default function Sons() {
  const ir = id => { const e = document.getElementById(id); e.scrollIntoView({ block: "start" }); e.focus({ preventScroll: true }); };
  return (
    <Neutro atual="#/sons">
      <main className="larga">
        <h1>Alfabeto fonético do português</h1>
        <p className="abre">Cada símbolo vale um som, sempre o mesmo. Serve para qualquer método, porque quase toda taquigrafia escreve o que se ouve, não a letra. Embaixo do símbolo entre barras vem o som escrito com letras comuns: <span className="ipa">/ʃ/</span> é <b>ch</b>.{fala && " Toque numa palavra para ouvir."}</p>
        <nav className="indice" aria-label="Todos os símbolos">
          {GRUPOS.map(g => (
            <div key={g.id}>
              <span>{g.nome}</span>
              <p>{g.sons.map((s, i) => <button key={s.ipa} className="ipa" onClick={() => ir(`${g.id}-${i}`)} aria-label={`/${s.ipa}/, ${s.simples}: ${s.como}`}>/{s.ipa}/<small>{s.simples}</small></button>)}</p>
            </div>
          ))}
        </nav>
        {GRUPOS.map(g => (
          <section key={g.id}>
            <h2>{g.nome}</h2>
            <p>{g.texto}</p>
            <ul className="fonemas">
              {g.sons.map((s, i) => (
                <li key={s.ipa} id={`${g.id}-${i}`} tabIndex={-1}>
                  <strong><span className="ipa">/{s.ipa}/</span><small>{s.simples}</small></strong>
                  <div>
                    <p><Fon>{s.como}</Fon></p>
                    <p className="exemplos">{s.exemplos.map(ex => <Palavra key={ex}>{ex}</Palavra>)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section>
          <h2>Ditongos</h2>
          <p>Uma vogal e uma semivogal na mesma sílaba.</p>
          <ul className="ditongos">{DITONGOS.map(([ipa, simples, ex]) => <li key={ipa}><strong><span className="ipa">/{ipa}/</span><small>{simples}</small></strong><Palavra>{ex}</Palavra></li>)}</ul>
        </section>
        <section>
          <h2>Marcas</h2>
          <dl className="marcas">{MARCAS.map(([m, t]) => <div key={m}><dt className="ipa">{m}</dt><dd><Fon>{t}</Fon></dd></div>)}</dl>
        </section>
      </main>
    </Neutro>
  );
}

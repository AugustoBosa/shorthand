import { useState } from "react";
import { sequenciaAtual, metaDe, xpHoje } from "../progresso.js";
import { HUMORES, humorDe, guardarHumor } from "../humor.js";
import { Traco } from "./Escrita.jsx";
import { Gregg } from "../Casca.jsx";

export default function Fim({ resultado, progresso }) {
  const { titulo, cabecalho = "Lição concluída", acertos, total, xpGanho, rever = [], depois, escritas = [] } = resultado, [humor, setHumor] = useState(() => humorDe()), dias = sequenciaAtual(progresso);
  return (
    <main className="fim">
      <div className="folha"><Gregg palavra={total && acertos / total < 0.6 ? "calma" : "feito"} className="gregg grande" animado /></div>
      <h1>{cabecalho}</h1>
      <p>{titulo}</p>
      <ul className="numeros">
        <li><strong>{total ? `${acertos}/${total}` : acertos}</strong> acertos</li>
        <li><strong>+{xpGanho}</strong> XP</li>
        <li><strong>{dias}</strong> {dias === 1 ? "dia seguido" : "dias seguidos"}</li>
      </ul>
      <p>{xpHoje(progresso) >= metaDe(progresso) ? "Meta de hoje batida." : `Faltam ${metaDe(progresso) - xpHoje(progresso)} XP para a meta de hoje.`}</p>
      {rever.length > 0 && <section className="cartao"><h2>Para rever</h2><ul className="motivos">{rever.map(r => <li key={r.s}><strong>{r.s}</strong>: {r.m}</li>)}</ul><a href={`#/foco/${encodeURIComponent(rever[0].s)}`}>Treinar {rever[0].s}</a></section>}
      {escritas.length > 0 && <section className="cartao"><h2>Você escreveu</h2><div className="galeria">{escritas.map(e => <figure key={e.ts}><Traco dada={e.dada} /><figcaption>{e.palavra}</figcaption></figure>)}</div><a href="#/escrita">Ver toda a sua escrita</a></section>}
      <p>Como está o treino hoje?</p>
      <div className="escolhas" role="group" aria-label="Como está o treino hoje">{HUMORES.map(h => <button key={h} aria-pressed={h === humor} className={h === humor ? "escolhida" : ""} onClick={() => { guardarHumor(h); setHumor(h); }}>{h}</button>)}</div>
      <div className="acoes">
        <a className="botao principal" href={depois?.href ?? resultado.voltar ?? "#/curso"}>{depois ? `Seguir: ${depois.titulo}` : "Continuar"}</a>
        {resultado.denovo && <a className="botao" href={resultado.denovo}>Fazer de novo</a>}
        {depois && <a className="botao" href={depois.pular ?? resultado.voltar ?? "#/curso"}>{depois.pular ? "Pular a parada" : "Voltar"}</a>}
      </div>
    </main>
  );
}

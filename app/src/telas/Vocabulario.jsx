import { useState } from "react";
import { conteudo } from "../variantes.js";
import { lerPref } from "../prefs.js";
import { itemDe, nivelDe } from "../nivel.js";
import { tracar } from "../motor/index.js";
import Sinal from "../Sinal.jsx";
import { Topo, Ouvir } from "../Casca.jsx";
import { copiar } from "../compartilhar.js";

export default function Vocabulario({ id, progresso }) {
  const t = conteudo.temas.find(x => x.id === id), [cobrir, setCobrir] = useState(false), [msg, setMsg] = useState(""), [minha, setMinha] = useState("");
  if (!t) return (
    <main>
      <Topo titulo="Vocabulário" volta="#/curso" />
      <ul className="lista">{conteudo.temas.map(x => <li key={x.id}><a href={`#/vocabulario/${x.id}`}><span>{x.nome}</span><small>{x.palavras.split(" ").length} palavras</small></a></li>)}</ul>
      <h2>A sua lista</h2>
      <label className="campo">Palavras separadas por espaço ou vírgula: nomes da família, matéria da prova…<textarea rows={3} maxLength={400} value={minha} onChange={e => setMinha(e.target.value)} /></label>
      <div className="acoes"><a className="botao principal" aria-disabled={!minha.trim()} href={minha.trim() ? `#/lista/${encodeURIComponent(minha.trim().split(/[\s,]+/).join(","))}` : undefined}>Treinar a lista</a>
        <button disabled={!minha.trim()} onClick={async () => setMsg(await copiar(`${location.href.split("#")[0]}#/lista/${encodeURIComponent(minha.trim().split(/[\s,]+/).join(","))}`))}>Copiar link para a turma</button></div>
      <p role="status">{msg}</p>
    </main>
  );
  const { cap } = nivelDe(progresso, lerPref("tudo", false)), ws = t.palavras.split(" ");
  return (
    <main className="larga">
      <Topo titulo={t.nome} volta="#/vocabulario" />
      <div className="acoes"><a className="botao principal" href={`#/lista/${encodeURIComponent(t.palavras.replaceAll(" ", ","))}`}>Treinar estas palavras</a><button aria-pressed={cobrir} onClick={() => setCobrir(!cobrir)}>{cobrir ? "Mostrar as palavras" : "Cobrir as palavras"}</button></div>
      <div className="grade">{ws.map(w => <figure key={w} className="cartao-sinal"><Sinal montado={tracar("gregg", itemDe(w, cap)).montado} /><figcaption><strong className={cobrir ? "coberta" : ""} tabIndex={cobrir ? 0 : undefined}>{w}</strong> <Ouvir palavra={w} /></figcaption></figure>)}</div>
    </main>
  );
}

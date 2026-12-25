import { useMemo, useState } from "react";
import { baixarPng, copiar, cartaoPostal } from "../compartilhar.js";
import { frasesGregg } from "../motor/gregg.js";
import { Topo } from "../Casca.jsx";

export default function Postal() {
  const [texto, setTexto] = useState("saudade de você, volte logo"), [para, setPara] = useState(""), [msg, setMsg] = useState("");
  const svg = useMemo(() => cartaoPostal(frasesGregg(texto).slice(0, 14), para), [texto, para]);
  return (
    <main>
      <Topo titulo="Cartão-postal" volta="#/curso" />
      <img className="postal" src={`data:image/svg+xml,${encodeURIComponent(svg)}`} alt={`Cartão-postal em Gregg: ${texto}`} />
      <label className="campo">Mensagem<textarea rows={2} maxLength={90} value={texto} onChange={e => setTexto(e.target.value)} /></label>
      <label className="campo">Para<input value={para} maxLength={40} autoComplete="off" onChange={e => setPara(e.target.value)} /></label>
      <div className="acoes"><button className="principal" disabled={!texto.trim()} onClick={() => baixarPng(svg, "cartao-postal.png")}>Baixar o cartão</button>
        <button disabled={!texto.trim()} onClick={async () => setMsg(await copiar(`${location.href.split("#")[0]}#/leitura/livre/${encodeURIComponent(texto)}`))}>Copiar link para decifrar</button></div>
      <p role="status">{msg || "O cartão vai só em Gregg. O link abre a mesma mensagem no app, para a pessoa conferir."}</p>
    </main>
  );
}

import { useMemo, useState } from "react";
import { nivelDe, itemDe } from "../nivel.js";
import { lerPref } from "../prefs.js";
import { tracar, tracarSinal } from "../motor/index.js";
import { SINAL_SOM } from "../fonetica/sons.js";
import { embaralhar } from "../util.js";
import { Desenho } from "../Sinal.jsx";
import { Topo } from "../Casca.jsx";

const TIPOS = [["sinais", "Caligrafia de sinais"], ["decalque", "Decalque de palavras"], ["cartoes", "Cartões"], ["ditado", "Ditado com gabarito"]];

export default function Imprimir({ progresso }) {
  const [tipo, setTipo] = useState("sinais"), [vez, setVez] = useState(0), n = nivelDe(progresso, lerPref("tudo", false));
  const palavras = useMemo(() => embaralhar(n.palavras.filter(w => w.length > 2)).slice(0, 20), [n, vez]); // eslint-disable-line react-hooks/exhaustive-deps
  const sinais = n.ensinados.filter(s => SINAL_SOM[s]).slice(0, 24), des = w => tracar("gregg", itemDe(w, n.cap)).montado;
  return (
    <main className="larga">
      <div className="nao-imprime">
        <Topo titulo="Folhas para imprimir" volta="#/praticar" />
        <div className="escolhas" role="group" aria-label="Tipo de folha">{TIPOS.map(([id, nome]) => <button key={id} aria-pressed={tipo === id} className={tipo === id ? "escolhida" : ""} onClick={() => setTipo(id)}>{nome}</button>)}</div>
        <div className="acoes"><button className="principal" onClick={() => print()}>Imprimir</button><button onClick={() => setVez(vez + 1)}>Trocar as palavras</button></div>
      </div>
      <div className={`impressa ${tipo}`}>
        {tipo === "sinais" && sinais.map(s => { const m = tracarSinal("gregg", s).montado; return <div key={s} className="faixa"><strong>{s}</strong><Desenho montado={m} k={0.6} />{Array.from({ length: 4 }, (_, i) => <span key={i} className="claro"><Desenho montado={m} k={0.6} /></span>)}<span className="pautada" /></div>; })}
        {tipo === "decalque" && palavras.slice(0, 12).map(w => <div key={w} className="faixa"><strong>{w}</strong><span className="claro"><Desenho montado={des(w)} k={0.8} /></span><span className="claro"><Desenho montado={des(w)} k={0.8} /></span><span className="pautada" /></div>)}
        {tipo === "cartoes" && palavras.map(w => <div key={w} className="carta"><Desenho montado={des(w)} k={0.7} /><span>{w}</span></div>)}
        {tipo === "ditado" && <><h2>Ditado</h2>{palavras.map((w, i) => <div key={w} className="faixa"><strong>{i + 1}. {w}</strong><span className="pautada" /></div>)}<h2 className="quebra">Gabarito</h2><div className="grade">{palavras.map((w, i) => <figure key={w} className="cartao-sinal"><Desenho montado={des(w)} k={0.6} /><figcaption>{i + 1}. {w}</figcaption></figure>)}</div></>}
      </div>
    </main>
  );
}

import { useMemo, useState } from "react";
import { hoje } from "../progresso.js";
import { Topo } from "../Casca.jsx";

const tracado = d => Array.isArray(d) && Array.isArray(d[0]) && Array.isArray(d[0][0]);
const data = ts => hoje(new Date(ts)).split("-").reverse().join("/");
export const Traco = ({ dada, vez = 0 }) => <svg key={vez} viewBox="0 0 320 200" className="traco-mini escrevendo">{dada.map((t, i) => <path key={i} pathLength="1" d={`M${t.map(p => p.join(" ")).join(" L")}`} />)}</svg>;
// escritas agrupadas por palavra, da mais treinada para a menos; dentro da palavra, da primeira à última
export function porPalavra(eventos) {
  const m = new Map();
  for (const e of eventos) if (e.tipo === "tela" && tracado(e.dada)) { const w = e.palavra ?? e.pergunta; m.set(w, [...(m.get(w) ?? []), e]); }
  return [...m].map(([w, l]) => ({ w, l: l.sort((a, b) => a.ts - b.ts) })).sort((a, b) => b.l.length - a.l.length || b.l.at(-1).ts - a.l.at(-1).ts);
}
const Quadrinho = ({ e, vez, legenda }) => <figure className={e.certo ? "certa" : "errada"}><Traco dada={e.dada} vez={vez} /><figcaption>{legenda}<small>{e.certo ? "certa" : "a rever"}</small></figcaption></figure>;

export default function Escrita({ eventos }) {
  const ws = useMemo(() => porPalavra(eventos), [eventos]), [palavra, setPalavra] = useState(null), [vez, setVez] = useState(0), [quantas, setQuantas] = useState(24);
  const atual = ws.find(x => x.w === palavra) ?? ws.find(x => x.l.length > 1), todas = useMemo(() => ws.flatMap(x => x.l).sort((a, b) => b.ts - a.ts), [ws]);
  if (!ws.length) return <main><Topo titulo="Sua escrita" volta="#/progresso" /><p>O que você escrever nos módulos aparece aqui, com a data.</p><a className="botao principal" href="#/hoje">Continuar o curso</a></main>;
  return (
    <main className="larga">
      <Topo titulo="Sua escrita" volta="#/progresso" />
      {atual && <>
        <h2>Linha do tempo</h2>
        <label className="campo">Palavra<select value={atual.w} onChange={e => setPalavra(e.target.value)}>{ws.filter(x => x.l.length > 1).map(x => <option key={x.w} value={x.w}>{x.w} ({x.l.length} vezes)</option>)}</select></label>
        <div className="galeria">{atual.l.map(e => <Quadrinho key={e.ts} e={e} vez={vez} legenda={data(e.ts)} />)}</div>
        <button onClick={() => setVez(vez + 1)}>Rever o traço, devagar</button>
      </>}
      <h2>Tudo o que você escreveu</h2>
      <div className="galeria">{todas.slice(0, quantas).map(e => <Quadrinho key={e.ts} e={e} legenda={`${e.palavra ?? e.pergunta} · ${data(e.ts)}`} />)}</div>
      {todas.length > quantas && <button onClick={() => setQuantas(quantas + 24)}>Mostrar mais 24</button>}
    </main>
  );
}

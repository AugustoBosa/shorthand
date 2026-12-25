import { useEffect, useState } from "react";
import { tracarSinal } from "../motor/index.js";
import { compr, diagnosticar } from "../motor/leitura.js";
import { bip } from "../prefs.js";
import Quadro from "../Quadro.jsx";
import { Mini } from "../Partes.jsx";
import { Topo } from "../Casca.jsx";

const SERIES = [["Ovais grandes", ["A"]], ["Ovais pequenas", ["Ê"]], ["Grande e pequena", ["A", "Ê"]], ["Retas deitadas", ["N", "M"]], ["Retas que sobem", ["T", "D"]], ["Curvas por cima", ["K", "G"]], ["Curvas por baixo", ["R", "L"]], ["Descidas", ["P", "B", "F", "V"]]];

// aquecimento: repetir o mesmo sinal no ritmo do metrônomo; mede forma e regularidade
export default function Aquecer() {
  const [s, setS] = useState(0), [tracos, setTracos] = useState([]), [r, setR] = useState(null), [bpm, setBpm] = useState(0);
  const [nome, sinais] = SERIES[s];
  useEffect(() => { if (!bpm) return; const t = setInterval(() => bip(), 60000 / bpm); return () => clearInterval(t); }, [bpm]);
  const trocar = i => { setS(i); setTracos([]); setR(null); };
  function conferir() {
    const ts = tracos.filter(t => compr(t) > 6), res = ts.map((t, i) => { const m = tracarSinal("gregg", sinais[i % sinais.length]).montado; return { ok: diagnosticar([t], m, { trocas: false, escala: 0.6 }).partes[0].erro < 1.25, l: compr(t) }; });
    // variação do tamanho entre as repetições do mesmo sinal
    const cv = sinais.map((_, k) => { const l = res.filter((_, i) => i % sinais.length === k).map(x => x.l), m = l.reduce((a, b) => a + b, 0) / l.length; return l.length < 2 ? 0 : Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / l.length) / m; });
    setR({ n: res.length, certas: res.filter(x => x.ok).length, cv: Math.max(...cv), res, ts });
  }
  return (
    <main>
      <Topo titulo="Aquecimento" volta="#/praticar" />
      <div className="escolhas" role="group" aria-label="Série">{SERIES.map(([n], i) => <button key={n} aria-pressed={i === s} className={i === s ? "escolhida" : ""} onClick={() => trocar(i)}>{n}</button>)}</div>
      <p>Encha o quadro com {nome.toLowerCase()}, um traço por vez{sinais.length > 1 ? `, nesta ordem: ${sinais.join(", ")}` : ""}.</p>
      <div className="lendo">{sinais.map(x => <Mini key={x} nome={x} k={0.55} />)}</div>
      <Quadro tracos={tracos} aoMudar={setTracos} travado={!!r} guia altura={48} pintado={r?.ts.map((t, i) => ({ linhas: [t], classe: r.res[i].ok ? "certa" : "errada" }))} />
      <label className="campo">Metrônomo: {bpm ? `${bpm} por minuto` : "desligado"}<input type="range" min="0" max="120" step="10" value={bpm} onChange={e => setBpm(Number(e.target.value))} /></label>
      {r && <p className="centro" role="status"><strong>{r.certas} de {r.n} com a forma certa.</strong> Tamanho {r.cv < 0.12 ? "muito regular" : r.cv < 0.25 ? "regular" : "variando bastante"}.</p>}
      <div className="acoes"><button disabled={!tracos.length} onClick={() => { setTracos([]); setR(null); }}>{r ? "Outra vez" : "Limpar"}</button><button className="principal" disabled={!!r || tracos.length < 3} onClick={conferir}>Conferir</button></div>
    </main>
  );
}

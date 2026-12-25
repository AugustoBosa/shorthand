import { useEffect, useMemo, useState } from "react";
import { ligar, tracar, tracarSinal } from "./motor/index.js";
import { linhasDe } from "./motor/leitura.js";
import Sinal, { Desenho } from "./Sinal.jsx";

// a mesma palavra com a mão de outra pessoa: ondas suaves de tremor, inclinação e proporção um pouco diferentes
export function comMao(m, semente) {
  const r = i => { const x = Math.sin(semente * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
  const giro = (r(1) - 0.5) * 0.22, larg = 0.9 + r(2) * 0.25, f = [r(3), r(4), r(5), r(6)].map(x => x * 6), forca = 1.3 + r(7) * 1.2;
  let ac = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const linhas = [...linhasDe(m), ...m.postos.flatMap(p => p.t.filter(d => /h0\.1$/.test(d)).map(d => { const [x, y] = d.match(/-?[\d.]+/g).map(Number); return [[x * p.s + p.dx, y * p.s + p.dy], [x * p.s + p.dx + 0.1, y * p.s + p.dy]]; }))].map(l => l.map(([x, y], i) => {
    if (i) ac += Math.hypot(x - l[i - 1][0], y - l[i - 1][1]);
    const X = (x + forca * (Math.sin(ac / 15 + f[0]) + Math.sin(ac / 37 + f[1]))) * larg, Y = y + forca * (Math.sin(ac / 17 + f[2]) + Math.sin(ac / 33 + f[3])), p = [X * Math.cos(giro) - Y * Math.sin(giro), X * Math.sin(giro) + Y * Math.cos(giro)];
    x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    return p;
  }));
  const t = linhas.map(l => `M${l.map(p => p.map(v => v.toFixed(1)).join(" ")).join(" L")}`);
  return { postos: [{ rotulo: "", t, s: 1, dx: 0, dy: 0, inicio: linhas[0][0] }], extras: [], caixa: [x0, y0, x1, y1], base: linhas[0][0][1] };
}

export function montadoDa(v, cap = 18) {
  if (v.seq) return v.seq.length ? ligar(v.seq) : null;
  if (v.s) return tracarSinal("gregg", v.s).montado;
  if (!v.w) return null;
  const m = tracar("gregg", { palavra: v.w, cap: v.cap ?? cap, estrito: true }).montado;
  return m && v.mao ? comMao(m, v.mao) : m;
}

// vista pequena, dentro de um botão
export function VistaPeca({ v, cap, k = 0.5 }) {
  const m = useMemo(() => montadoDa(v, cap), [v, cap]);
  if (v.t !== undefined) return <span className="texto-peca">{v.t}</span>;
  return m ? <Desenho montado={m} k={v.s ? Math.max(k, 0.55) : k} desce={v.desce} bola={v.bola ?? null} pauta={!v.mao} /> : <span>{v.w ?? v.s}</span>;
}

// uma frase desenhada, palavra a palavra, na mesma linha
export function Frase({ itens, atual = null, k = 0.62 }) {
  return (
    <div className="frase-gregg" role="img" aria-label="Frase em Gregg">
      {itens.map((it, i) => { const m = tracar("gregg", it).montado; return <span key={i} className={i === atual ? "atual" : ""}>{m ? <Desenho montado={m} k={k} bola={null} pauta={false} /> : it.palavra}</span>; })}
    </div>
  );
}

// vista grande, o enunciado da questão. some = ms até desaparecer; revelar = um sinal por toque; destaque = índice
export default function Vista({ v, cap, verificado }) {
  const m = useMemo(() => montadoDa(v, cap), [v, cap]);
  const [sumiu, setSumiu] = useState(false), [ate, setAte] = useState(v.revelar ? 1 : Infinity), [vez, setVez] = useState(0);
  useEffect(() => {
    if (!v.some) return;
    setSumiu(false);
    const t = setTimeout(() => setSumiu(true), v.some);
    return () => clearTimeout(t);
  }, [v, vez]);
  if (v.frase) return <Frase itens={v.frase} />;
  if (v.t !== undefined) return <p className="palavra">{v.t}</p>;
  if (!m) return <p className="palavra">{v.w ?? v.s}</p>;
  if (v.some && sumiu && !verificado) return <div className="sinal escondido"><button className="leve" onClick={() => setVez(x => x + 1)}>Ver de novo</button></div>;
  if (v.revelar && !verificado) return (
    <div className="sinal">
      <Desenho montado={m} ate={ate} />
      {ate < m.postos.length && <button className="leve" onClick={() => setAte(a => a + 1)}>Mostrar mais um sinal ({ate} de {m.postos.length})</button>}
    </div>
  );
  if (v.parado || v.destaque !== undefined || v.some) return <div className="sinal"><Desenho montado={m} destaque={verificado ? null : v.destaque ?? null} bola={v.semInicio && !verificado ? null : "inicio"} /></div>;
  return <Sinal montado={m} />;
}

import { useEffect, useRef } from "react";
import { parado } from "./prefs.js";
import { linhaDoPath } from "./motor/leitura.js";

export const LINHA = 60; // distância entre linhas da pauta, em unidades do desenho (ponytail: calibrar olhando os sinais; K ≈ 58 de largura, L ≈ 111)
export const FIO = 1.8; // espessura da "caneta", em px

// cada traço é um path com pathLength=1, revelado em ordem por stroke-dashoffset (de animar em sinais.html)
function animar(svg) {
  if (parado()) return;
  let atraso = 0;
  for (const p of svg.querySelectorAll("path")) {
    const dur = Math.max(250, p.getTotalLength() * 8);
    p.getAnimations().forEach(a => a.cancel());
    p.animate([{ strokeDasharray: "1 2", strokeDashoffset: 1, visibility: "visible" },
               { strokeDasharray: "1 2", strokeDashoffset: 0, visibility: "visible" }],
              { duration: dur, delay: atraso, fill: "backwards" });
    if (atraso) p.animate([{ visibility: "hidden" }, { visibility: "hidden" }], { duration: atraso });
    atraso += dur + 200;
  }
}

// os traços, sem moldura (dentro de outro svg). A espessura vem de --fio (definida por quem desenha)
// ate = quantos sinais mostrar; destaque = índice do sinal realçado
export function Tracos({ montado: m, ate = Infinity, destaque = null }) {
  return (
    <>
      {m.postos.map((p, i) => i < ate && (
        <g key={i} className={destaque === null ? undefined : i === destaque ? "destaque" : "apagado"} transform={`translate(${p.dx} ${p.dy}) scale(${p.s})`}>
          {p.t.map((d, j) => <path key={j} d={d} pathLength="1" style={p.s !== 1 ? { strokeWidth: `calc(var(--fio, 4) / ${p.s})` } : undefined} />)}
        </g>
      ))}
      {ate >= m.postos.length && m.extras.map((d, i) => <path key={`e${i}`} d={d} pathLength="1" className={d.endsWith("h0.1") ? "ponto" : undefined} />)}
    </>
  );
}

const fimDe = m => { const l = linhaDoPath(m.postos[0].t[0]).at(-1), p = m.postos[0]; return [l[0] * p.s + p.dx, l[1] * p.s + p.dy]; };

// só o desenho, parado (peças, miniaturas). k = px por unidade: mesmo k = mesmo tamanho, então dá para comparar sinais.
// A pauta (linha de base e as vizinhas) fica atrás para servir de régua.
// desce = afasta a linha do sinal (exercício "no lugar certo"); bola = onde fica a bolinha de início (null = sem)
export function Desenho({ montado: m, svgRef, k = 0.9, pauta = true, ate, destaque, desce = 0, bola = "inicio" }) {
  const [x0, y0, x1, y1] = m.caixa, base = (m.base ?? m.postos[0].inicio[1]) + desce;
  const topo = Math.min(y0 - 12, pauta ? base - LINHA : Infinity), fundo = Math.max(y1 + 12, pauta ? base + LINHA : -Infinity);
  const w = x1 - x0 + 24, h = fundo - topo, fio = FIO / k;
  const [ix, iy] = bola === "fim" ? fimDe(m) : m.postos[0].inicio;
  return (
    <svg ref={svgRef} className="tracado" viewBox={`${x0 - 12} ${topo} ${w} ${h}`} aria-hidden="true"
      style={{ width: w * k, maxWidth: "100%", height: "auto", "--fio": fio }}>
      {pauta && (
        <g className="pauta">
          {[-1, 0, 1].map(n => <line key={n} className={n ? "vizinha" : "base"} x1={x0 - 12} x2={x1 + 12} y1={base + n * LINHA} y2={base + n * LINHA} />)}
        </g>
      )}
      <Tracos montado={m} ate={ate} destaque={destaque} />
      {bola && <circle className="inicio" cx={ix} cy={iy} r={fio * 1.6} />}
    </svg>
  );
}

export default function Sinal({ montado: m, k, destaque }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) animar(ref.current); }, [m]);
  if (!m) return <p>Sem desenho para esta palavra.</p>;
  return (
    <button type="button" className="sinal" onClick={() => animar(ref.current)} aria-label="Repetir a animação do traçado">
      <Desenho montado={m} svgRef={ref} k={k} destaque={destaque} />
    </button>
  );
}

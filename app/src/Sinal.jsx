import { useEffect, useRef } from "react";

// cada traço é um path com pathLength=1, revelado em ordem por stroke-dashoffset (de animar em sinais.html)
function animar(svg) {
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

// os traços, sem moldura (dentro de outro svg)
export function Tracos({ montado: m }) {
  return (
    <>
      {m.postos.map((p, i) => (
        <g key={i} transform={`translate(${p.dx} ${p.dy}) scale(${p.s})`}>
          {p.t.map((d, j) => <path key={j} d={d} pathLength="1" style={p.s !== 1 ? { strokeWidth: 4 / p.s } : undefined} />)}
        </g>
      ))}
      {m.extras.map((d, i) => <path key={`e${i}`} d={d} pathLength="1" />)}
    </>
  );
}

// só o desenho, parado (peças, miniaturas)
export function Desenho({ montado: m, svgRef }) {
  const [x0, y0, x1, y1] = m.caixa, w = x1 - x0 + 24, h = y1 - y0 + 24;
  const [ix, iy] = m.postos[0].inicio;
  return (
    <svg ref={svgRef} viewBox={`${x0 - 12} ${y0 - 12} ${w} ${h}`} aria-hidden="true">
      <Tracos montado={m} />
      <circle className="inicio" cx={ix} cy={iy} r="4" />
    </svg>
  );
}

export default function Sinal({ montado: m }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) animar(ref.current); }, [m]);
  if (!m) return <p>Sem desenho para esta palavra.</p>;
  return (
    <button type="button" className="sinal" onClick={() => animar(ref.current)} aria-label="Repetir a animação do traçado">
      <Desenho montado={m} svgRef={ref} />
    </button>
  );
}

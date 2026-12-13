import { useRef } from "react";
import { Tracos, LINHA } from "./Sinal.jsx";

export const L = 320, A = 200;

// área de desenho com dedo ou mouse. Controlado: quem usa guarda os traços (lista de listas de pontos).
// ajustado = { montado, transform }: mostra o traçado limpo no lugar do rabisco
export default function Quadro({ tracos, aoMudar, ajustado, travado, guia, modelo, aoComecar, aoSoltar }) {
  const ref = useRef(null), desenhando = useRef(false);
  const ponto = e => {
    const r = ref.current.getBoundingClientRect();
    return [((e.clientX - r.left) * L) / r.width, ((e.clientY - r.top) * A) / r.height];
  };
  const comecar = e => {
    if (travado || ajustado) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    desenhando.current = true;
    aoComecar?.();
    aoMudar(t => [...t, [ponto(e)]]);
  };
  const mover = e => {
    if (!desenhando.current) return;
    const p = ponto(e);
    aoMudar(t => [...t.slice(0, -1), [...t.at(-1), p]]);
  };
  const parar = () => {
    if (!desenhando.current) return;
    desenhando.current = false;
    aoSoltar?.();
  };
  return (
    <svg ref={ref} className="quadro" viewBox={`0 0 ${L} ${A}`} role="img" aria-label="Área para desenhar o sinal com o dedo ou o mouse"
      onPointerDown={comecar} onPointerMove={mover} onPointerUp={parar} onPointerCancel={parar}>
      {guia && [-1, 0, 1].map(n => <line key={n} className={n ? "guia vizinha" : "guia"} x1="12" x2={L - 12} y1={A / 2 + n * 64} y2={A / 2 + n * 64} />)}
      {modelo && <g className="modelo" transform={modelo.transform}>
        {modelo.pauta && <g className="pauta">{[-1, 0, 1].map(n => <line key={n} className={n ? "vizinha" : "base"} x1={modelo.pauta.x0} x2={modelo.pauta.x1} y1={modelo.pauta.base + n * LINHA} y2={modelo.pauta.base + n * LINHA} />)}</g>}
        <Tracos montado={modelo.montado} />
      </g>}
      {ajustado
        ? <g className="limpo" transform={ajustado.transform}><Tracos montado={ajustado.montado} /></g>
        : tracos.map((t, i) => <polyline key={i} points={t.map(p => p.join(",")).join(" ")} />)}
    </svg>
  );
}

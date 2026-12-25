import { useEffect, useRef } from "react";
import { Tracos, LINHA } from "./Sinal.jsx";

export const L = 320, A = 200;
const VAZIO = [];

// área de desenho com dedo, mouse ou caneta. Controlado: quem usa guarda os traços (lista de listas de pontos).
// ajustado = { montado, transform }: mostra o traçado limpo no lugar do rabisco
// pintado = [{ linhas, classe }]: pinta trechos do próprio traço (certo, errado) por cima dele
// some = o traço desaparece ao soltar; inclinada = pauta com as linhas de inclinação da letra
export default function Quadro({ tracos, aoMudar, ajustado, travado, guia, modelo, pintado = VAZIO, some, inclinada, altura = 64, aoComecar, aoSoltar }) {
  const ref = useRef(null), ativo = useRef(null), caneta = useRef(false);
  const ponto = e => {
    const r = ref.current.getBoundingClientRect();
    return [((e.clientX - r.left) * L) / r.width, ((e.clientY - r.top) * A) / r.height];
  };
  const comecar = e => {
    if (travado || ajustado || ativo.current !== null || e.button > 0) return;
    // com caneta em uso, o toque é a palma da mão
    if (e.pointerType === "pen") caneta.current = true;
    else if (caneta.current && e.pointerType === "touch") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    ativo.current = e.pointerId;
    aoComecar?.();
    const p = ponto(e);
    aoMudar(t => [...t, [p]]);
  };
  const mover = e => {
    if (ativo.current !== e.pointerId) return;
    // todos os pontos que o aparelho mediu entre dois quadros da tela
    const evs = e.nativeEvent.getCoalescedEvents?.() ?? [], ps = (evs.length ? evs : [e]).map(ponto);
    aoMudar(t => [...t.slice(0, -1), [...t.at(-1), ...ps]]);
  };
  const parar = e => {
    if (ativo.current !== e.pointerId) return;
    ativo.current = null;
    aoSoltar?.();
  };
  useEffect(() => { if (travado) ativo.current = null; }, [travado]);
  return (
    <svg ref={ref} className={`quadro${some ? " some" : ""}`} viewBox={`0 0 ${L} ${A}`} role="img" aria-label="Área para escrever com o dedo, o mouse ou a caneta"
      onPointerDown={comecar} onPointerMove={mover} onPointerUp={parar} onPointerCancel={parar}>
      {inclinada && Array.from({ length: 9 }, (_, i) => <line key={i} className="inclinada" x1={i * 44 - 60} x2={i * 44 + 86} y1={A} y2="0" />)}
      {guia && [-1, 0, 1].map(n => <line key={n} className={n ? "guia vizinha" : "guia"} x1="12" x2={L - 12} y1={A / 2 + n * altura} y2={A / 2 + n * altura} />)}
      {modelo && <g className="modelo" transform={modelo.transform}>
        {modelo.pauta && <g className="pauta">{[-1, 0, 1].map(n => <line key={n} className={n ? "vizinha" : "base"} x1={modelo.pauta.x0} x2={modelo.pauta.x1} y1={modelo.pauta.base + n * LINHA} y2={modelo.pauta.base + n * LINHA} />)}</g>}
        <Tracos montado={modelo.montado} />
      </g>}
      {ajustado
        ? <g className="limpo" transform={ajustado.transform}><Tracos montado={ajustado.montado} /></g>
        : tracos.map((t, i) => <polyline key={i} className="tinta" points={t.map(p => p.join(",")).join(" ")} />)}
      {!ajustado && pintado.map(({ linhas, classe }, i) => linhas.map((l, j) => <polyline key={`${i}-${j}`} className={`trecho ${classe}`} points={l.map(p => p.join(",")).join(" ")} />))}
    </svg>
  );
}

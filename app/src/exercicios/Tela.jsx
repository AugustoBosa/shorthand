import { useMemo, useRef, useState } from "react";
import { tracar } from "../motor/index.js";
import { comparar } from "../correcao.js";
import Sinal from "../Sinal.jsx";

const L = 320, A = 200, NS = "http://www.w3.org/2000/svg";

// pontos do modelo, traço a traço, na ordem de escrita; pontinhos (marcas) ficam de fora
function amostrar(m) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("style", "position:absolute;width:0;height:0;visibility:hidden");
  document.body.append(svg);
  const linhas = [];
  for (const p of m.postos) for (const d of p.t) {
    const el = document.createElementNS(NS, "path");
    el.setAttribute("d", d);
    svg.append(el);
    const total = el.getTotalLength();
    if (total < 3) continue;
    linhas.push(Array.from({ length: 21 }, (_, i) => {
      const q = el.getPointAtLength((total * i) / 20);
      return [q.x * p.s + p.dx, q.y * p.s + p.dy];
    }));
  }
  svg.remove();
  return linhas;
}

export default function Tela({ questao, sistema, aoResponder }) {
  const montado = useMemo(() => tracar(sistema, questao.item).montado, [sistema, questao.item]);
  const [tracos, setTracos] = useState([]);
  const [resultado, setResultado] = useState(null);
  const ref = useRef(null), desenhando = useRef(false);

  const ponto = e => {
    const r = ref.current.getBoundingClientRect();
    return [((e.clientX - r.left) * L) / r.width, ((e.clientY - r.top) * A) / r.height];
  };
  const comecar = e => {
    if (resultado) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    desenhando.current = true;
    setTracos(t => [...t, [ponto(e)]]);
  };
  const mover = e => {
    if (!desenhando.current) return;
    const p = ponto(e);
    setTracos(t => [...t.slice(0, -1), [...t.at(-1), p]]);
  };
  const parar = () => { desenhando.current = false; };

  return (
    <section className="exercicio">
      <h2>Escreva na tela</h2>
      <p className="palavra">{questao.item.palavra}</p>
      <svg ref={ref} className="quadro" viewBox={`0 0 ${L} ${A}`} role="img" aria-label="Área para desenhar o sinal com o dedo ou o mouse"
        onPointerDown={comecar} onPointerMove={mover} onPointerUp={parar} onPointerCancel={parar}>
        {tracos.map((t, i) => <polyline key={i} points={t.map(p => p.join(",")).join(" ")} />)}
      </svg>
      {resultado ? (
        <>
          <p>Modelo:</p>
          <Sinal montado={montado} />
          <footer className={`retorno ${resultado.certo ? "ok" : "erro"}`} role="status">
            <strong>{resultado.certo ? "Correto!" : resultado.invertido ? "Parece que você traçou no sentido contrário." : "Ficou diferente do modelo."}</strong>
            {resultado.certo
              ? <button className="principal" onClick={() => aoResponder(true)} autoFocus>Continuar</button>
              : <div className="duplo">
                  <button onClick={() => aoResponder(true)}>Contar como certo</button>
                  <button className="principal" onClick={() => aoResponder(false)} autoFocus>Continuar</button>
                </div>}
          </footer>
        </>
      ) : (
        <footer className="retorno">
          <div className="duplo">
            <button onClick={() => setTracos([])} disabled={!tracos.length}>Limpar</button>
            <button className="principal" disabled={!tracos.length} onClick={() => setResultado(comparar(tracos, amostrar(montado)))}>Conferir</button>
          </div>
        </footer>
      )}
    </section>
  );
}

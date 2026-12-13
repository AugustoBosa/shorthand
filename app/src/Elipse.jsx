import { INCLINACAO } from "./motor/gregg.js";

// Figura do I.01: a elipse inclinada de onde saem os sinais. Desenho nosso (não copia figura de livro).
// Em cima ficam os arcos do K (curto) e do G (longo); embaixo, o R (curto) e o L (longo). O círculo inteiro são as vogais.
const C = [160, 100], A = 80, B = 42, TH = INCLINACAO * Math.PI / 180;
const ponto = (t, e = 1) => {
  const r = t * Math.PI / 180, x = A * e * Math.cos(r), y = B * e * Math.sin(r);
  return [C[0] + x * Math.cos(TH) - y * Math.sin(TH), C[1] + x * Math.sin(TH) + y * Math.cos(TH)];
};
const f = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const arco = (t0, t1, e) => `M${f(ponto(t0, e))} A${A * e} ${B * e} ${INCLINACAO} ${t1 - t0 > 180 ? 1 : 0} 1 ${f(ponto(t1, e))}`;
// t em graus no parâmetro da elipse (-90 = topo antes de inclinar)
const ARCOS = [
  { id: "K", t0: -125, t1: -55, e: 1, cor: "#c2551c" },
  { id: "G", t0: -160, t1: -20, e: 1.2, cor: "#1d6a8a" },
  { id: "R", t0: 55, t1: 125, e: 1, cor: "#2f7d32" },
  { id: "L", t0: 20, t1: 160, e: 1.2, cor: "#8a4f9e" },
];

export default function Elipse() {
  return (
    <figure className="elipse">
      <svg viewBox="0 0 320 200" role="img" aria-label="Elipse inclinada: os arcos de cima são o K e o G, os de baixo são o R e o L; o círculo inteiro é a vogal." style={{ width: "100%", maxWidth: 360, height: "auto" }}>
        <ellipse cx={C[0]} cy={C[1]} rx={A} ry={B} transform={`rotate(${INCLINACAO} ${C[0]} ${C[1]})`} fill="none" stroke="var(--borda)" strokeWidth="2" />
        {ARCOS.map(a => <path key={a.id} d={arco(a.t0, a.t1, a.e)} fill="none" stroke={a.cor} strokeWidth="4" strokeLinecap="round" />)}
        {ARCOS.map(a => {
          // curto (K, R): rótulo por dentro; longo (G, L): por fora — assim não se sobrepõem
          const [x, y] = ponto((a.t0 + a.t1) / 2, a.e === 1 ? 0.7 : a.e + 0.22);
          return <text key={a.id} x={x} y={y} fill={a.cor} fontWeight="700" fontSize="16" textAnchor="middle" dominantBaseline="middle">{a.id}</text>;
        })}
        <text x={C[0]} y={C[1]} fill="var(--suave)" fontSize="14" textAnchor="middle" dominantBaseline="middle">vogais</text>
      </svg>
      <figcaption><small>A elipse inteira, como círculo, é a vogal. Pedaços dela são as consoantes.</small></figcaption>
    </figure>
  );
}

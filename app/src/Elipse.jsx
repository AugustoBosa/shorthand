import { INCLINACAO } from "./motor/gregg.js";

// Figura do I.01: a elipse inclinada de onde saem os sinais. Desenho nosso (não copia figura de livro).
// Em cima ficam os arcos do K (curto) e do G (longo); embaixo, o R (curto) e o L (longo). As retas que a cortam são N/M (deitada)
// e T/D (subindo). As vogais não saem da elipse (Harter, §2 e §5–6): são círculos.
const C = [160, 100], A = 80, B = 42, TH = INCLINACAO * Math.PI / 180;
const ponto = (t, e = 1) => {
  const r = t * Math.PI / 180, x = A * e * Math.cos(r), y = B * e * Math.sin(r);
  return [C[0] + x * Math.cos(TH) - y * Math.sin(TH), C[1] + x * Math.sin(TH) + y * Math.cos(TH)];
};
const f = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const arco = (t0, t1, e) => `M${f(ponto(t0, e))} A${A * e} ${B * e} ${INCLINACAO} ${t1 - t0 > 180 ? 1 : 0} 1 ${f(ponto(t1, e))}`;
// t em graus no parâmetro da elipse (-90 = topo antes de inclinar)
const ARCOS = [
  { id: "K", t0: -125, t1: -55, e: 1, cor: "var(--c1)" },
  { id: "G", t0: -160, t1: -20, e: 1.2, cor: "var(--c2)" },
  { id: "R", t0: 55, t1: 125, e: 1, cor: "var(--c3)" },
  { id: "L", t0: 20, t1: 160, e: 1.2, cor: "var(--c4)" },
];

// retas que cortam a elipse: N/M deitada (pela largura), T/D subindo (inclinação da escrita, ~60°)
const RETAS = [
  { id: "N, M", de: [52, 100], ate: [268, 100], rot: [292, 100], cor: "var(--suave)" },
  { id: "T, D", de: [125, 165], ate: [195, 35], rot: [205, 22], cor: "var(--c5)" },
];

export default function Elipse() {
  return (
    <figure className="elipse">
      <svg viewBox="0 0 320 200" role="img" aria-label="Elipse inclinada: os arcos de cima são o K e o G, os de baixo são o R e o L; a reta deitada que a corta é o N e o M, a que sobe é o T e o D." style={{ width: "100%", maxWidth: 360, height: "auto" }}>
        <ellipse cx={C[0]} cy={C[1]} rx={A} ry={B} transform={`rotate(${INCLINACAO} ${C[0]} ${C[1]})`} fill="none" stroke="var(--borda)" strokeWidth="2" />
        {ARCOS.map(a => <path key={a.id} d={arco(a.t0, a.t1, a.e)} fill="none" stroke={a.cor} strokeWidth="4" strokeLinecap="round" />)}
        {ARCOS.map(a => {
          // curto (K, R): rótulo por dentro; longo (G, L): por fora — assim não se sobrepõem
          const [x, y] = ponto((a.t0 + a.t1) / 2, a.e === 1 ? 0.7 : a.e + 0.22);
          return <text key={a.id} x={x} y={y} fill={a.cor} fontWeight="700" fontSize="16" textAnchor="middle" dominantBaseline="middle">{a.id}</text>;
        })}
        {RETAS.map(r => <g key={r.id}><line x1={r.de[0]} y1={r.de[1]} x2={r.ate[0]} y2={r.ate[1]} stroke={r.cor} strokeWidth="3" strokeLinecap="round" />
          <text x={r.rot[0]} y={r.rot[1]} fill={r.cor} fontWeight="700" fontSize="14" textAnchor="middle" dominantBaseline="middle">{r.id}</text></g>)}
      </svg>
      <figcaption><small>As curvas são arcos da elipse; as retas seguem as linhas que a cortam. As vogais são círculos à parte.</small></figcaption>
    </figure>
  );
}

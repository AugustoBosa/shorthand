import { useMemo } from "react";
import { tracar } from "./motor/index.js";
import { Tracos } from "./Sinal.jsx";
import { dizer, fala } from "./dizer.js";
import Apontar from "./Apontar.jsx";

// palavra em Gregg como desenho solto (menu, títulos): sem pauta nem bolinha, ajustada à caixa
export function Gregg({ palavra, className = "gregg", animado }) {
  const m = useMemo(() => tracar("gregg", { palavra }).montado, [palavra]);
  if (!m) return null;
  const [x0, y0, x1, y1] = m.caixa, [w, h, px] = animado ? [320, 150, 3] : [44, 28, 2]; // caixa na tela e grossura do traço, em px
  return <svg className={`tracado ${className}${animado ? " escrevendo" : ""}`} style={{ "--fio": px / Math.min(w / (x1 - x0 + 10), h / (y1 - y0 + 10)) }} viewBox={`${x0 - 5} ${y0 - 5} ${x1 - x0 + 10} ${y1 - y0 + 10}`} aria-hidden="true"><Tracos montado={m} /></svg>;
}

const ITENS = [["hoje", "Hoje", "#/hoje"], ["curso", "Curso", "#/curso"], ["escrever", "Escrever", "#/escrever"], ["sinais", "Sinais", "#/sinais"]];

// menu fixo: embaixo no celular, à esquerda na tela larga. Nas sessões ele não aparece (menos distração)
export default function Casca({ atual, children }) {
  return (
    <div className="casca">
      <nav className="menu" aria-label="Principal">
        {ITENS.map(([g, nome, href]) => <a key={href} href={href} aria-current={atual === href ? "page" : undefined}><Gregg palavra={g} /><span>{nome}</span></a>)}
      </nav>
      {children}
      <Apontar key={location.hash} />
    </div>
  );
}

// botão que diz a palavra (só onde há voz)
export const Ouvir = ({ palavra }) => (fala && /\p{L}/u.test(palavra ?? "") ? <button className="leve ouvir" aria-label={`Ouvir ${palavra}`} onClick={() => dizer(palavra)}>🔊</button> : null);

// cabeçalho de tela, com volta opcional
export const Topo = ({ titulo, volta, children }) => <header className="topo">{volta && <a href={volta} aria-label="Voltar">←</a>}<h1>{titulo}</h1>{children}</header>;

import { useMemo } from "react";
import { tracarSinal } from "./motor/index.js";
import { Desenho } from "./Sinal.jsx";

export const Mini = ({ nome, k = 0.4 }) => {
  const { montado } = useMemo(() => tracarSinal("gregg", nome), [nome]);
  return montado ? <Desenho montado={montado} k={k} pauta={false} /> : nome;
};
const estadoDe = p => (p.ok ? "certa" : p.tipo === "espera" ? "espera" : p.fazendo ? "fazendo" : "errada");

// o resultado do diagnóstico, sinal a sinal: o que saiu certo e o que houve com os outros
// resumido: só a fila de sinais (enquanto escreve)
export default function Partes({ d, resumido, aoTocar }) {
  const erradas = d.partes.filter(p => !p.ok && p.tipo !== "espera");
  return (
    <div className="partes">
      <ol className="fila-sinais" aria-label="Sinais da palavra">
        {d.partes.map((p, i) => (
          <li key={i} className={estadoDe(p)}>
            <button type="button" tabIndex={aoTocar ? 0 : -1} onClick={() => aoTocar?.(i)} aria-label={`${p.rotulo}: ${p.ok ? "certo" : p.texto || "falta escrever"}`}>
              <Mini nome={p.rotulo} /><small>{p.ok ? "✓" : p.tipo === "espera" ? "…" : p.fazendo ? "✎" : "✗"}</small>
            </button>
          </li>
        ))}
      </ol>
      {!resumido && erradas.length > 0 && (
        <ul className="motivos">
          {erradas.slice(0, 4).map((p, i) => <li key={i}><strong>{p.rotulo}</strong>: {p.texto}</li>)}
          {d.avisos.map(a => <li key={a}>{a}</li>)}
        </ul>
      )}
      {!resumido && !erradas.length && d.avisos.map(a => <p key={a} className="motivo">{a}</p>)}
    </div>
  );
}

// trechos do traço pintados por sinal, para o Quadro
export const pintar = d => [...d.partes.filter(p => p.trecho && !p.fazendo).map(p => ({ linhas: p.trecho, classe: p.ok ? "certa" : "errada" })), ...d.sobras.map(l => ({ linhas: l, classe: "errada" }))];
// durante a escrita, o último sinal em andamento ainda não está errado
export const aoVivo = d => { const i = d.partes.findLastIndex(p => p.trecho); return { ...d, partes: d.partes.map((p, k) => (k >= i && !p.ok && p.tipo !== "espera" ? { ...p, fazendo: true } : p)) }; };

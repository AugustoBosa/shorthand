import { SONS, SINAL_SOM, SINAL_SEQ, rotulo, simbolo } from "./fonetica/sons.js";
import { dizer, fala } from "./dizer.js";

// o som que o sinal escreve: o som vem antes do desenho
export default function CartaoSom({ sinal }) {
  const seq = SINAL_SEQ[sinal];
  if (seq) return <p className="som-seq">Sons deste sinal: <strong>{seq.map(simbolo).join(" · ")}</strong>. Escreve-se na ordem em que se ouve.</p>;
  const ids = SINAL_SOM[sinal];
  if (!ids) return null;
  return (
    <div className="sons">
      {ids.map(id => {
        const s = SONS[id], ex = s.grafias[0].ex;
        return (
          <figure key={id} className="cartao-som">
            <strong className="simbolo">{s.simbolo}</strong>
            <figcaption>
              <span>{rotulo(id)}{s.nome ? ` · ${s.nome}` : ""}</span>
              <button onClick={() => dizer(ex)} aria-label={`Ouvir ${ex}`}>{fala ? "🔊" : ""} {ex}</button>
              <small>Escreve-se: {s.grafias.map(g => `${g.letras}${g.quando ? ` (${g.quando})` : ""}`).join("; ")}</small>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

import { SONS, SINAL_SOM, SINAL_SEQ, ANCORA, simbolo } from "./fonetica/sons.js";
import { dizer, fala } from "./dizer.js";
import Fon from "./Fon.jsx";

// o som que o sinal escreve: o som vem antes do desenho. `sons`: ids direto (lição só de sons)
export default function CartaoSom({ sinal, sons }) {
  const seq = !sons && SINAL_SEQ[sinal];
  if (seq) return <p className="som-seq">Sons deste sinal: <strong><Fon>{seq.map(simbolo).join(" ")}</Fon></strong>. Escreve-se na ordem em que se ouve.</p>;
  const ids = sons ?? SINAL_SOM[sinal];
  if (!ids) return null;
  return (
    <div className="sons">
      {ids.map(id => {
        const s = SONS[id], ex = s.grafias[0].ex;
        return (
          <figure key={id} className="cartao-som">
            <strong className="simbolo ipa">/{s.ipa}/</strong>
            <figcaption>
              <span>{s.nome ?? s.grupo}</span>
              <button onClick={() => dizer(ex)} aria-label={`Ouvir ${ex}`}>{fala ? "🔊" : ""} {ex}</button>
              {fala && ANCORA[id] && <button onClick={() => dizer(ANCORA[id])} aria-label={`Ouvir o som ${s.ipa}`}>🔊 só o som</button>}
              <small>Escreve-se: {s.grafias.map(g => `${g.letras}${g.quando ? ` (${g.quando})` : ""}`).join("; ")}</small>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

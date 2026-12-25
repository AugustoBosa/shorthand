import { useState } from "react";
import { VistaPeca } from "../Vista.jsx";
import Retorno from "./Retorno.jsx";
import Verificar from "./Verificar.jsx";

// pôr em ordem: palavras de uma frase, sinais de uma palavra, tamanhos. Peças iguais valem uma pela outra
export default function Ordenar({ questao, aoResponder }) {
  const { titulo, pecas, ordem, chave, resposta, motivo } = questao, cap = questao.item?.cap;
  const [ids, setIds] = useState([]), [verificado, setVerificado] = useState(false);
  const valor = id => pecas.find(p => p.id === id)[chave], certo = ids.length === ordem.length && ids.every((id, i) => valor(id) === ordem[i]);
  return (
    <section className="exercicio">
      <h2>{titulo}</h2>
      <div className="corrida linha-escrita" aria-label="Sua ordem">
        {ids.map((id, i) => <button key={id} className={verificado ? (valor(id) === ordem[i] ? "certa" : "errada") : ""} disabled={verificado} aria-label={`Tirar ${valor(id)}`} onClick={() => setIds(l => l.filter(x => x !== id))}><VistaPeca v={pecas.find(p => p.id === id).v} cap={cap} /></button>)}
        {!ids.length && <small>Toque nas peças, na ordem.</small>}
      </div>
      <div className="corrida">
        {pecas.map(p => !ids.includes(p.id) && <button key={p.id} disabled={verificado} aria-label={chave === "w" && p.v.w ? "Palavra em Gregg" : String(p[chave])} onClick={() => setIds(l => [...l, p.id])}><VistaPeca v={p.v} cap={cap} /></button>)}
      </div>
      {verificado
        ? <Retorno certo={certo} resposta={resposta ?? ordem.join(" · ")} motivo={motivo} aoContinuar={() => aoResponder(certo, { dada: ids.map(valor) })} />
        : <Verificar pronto={ids.length >= ordem.length} aoVerificar={() => setVerificado(true)} />}
    </section>
  );
}

import { useState } from "react";
import { VistaPeca } from "../Vista.jsx";
import Retorno from "./Retorno.jsx";
import Verificar from "./Verificar.jsx";

// duas palavras que se cruzam num sinal: preencher as casas com as peças
export default function Cruzada({ questao, aoResponder }) {
  const { deitada, empe, ia, ib, pecas } = questao, cols = deitada.seq.length;
  // casa da grade -> sinal certo; a deitada fica na linha ib, a em pé na coluna ia
  const casas = new Map([...deitada.seq.map((s, c) => [ib * cols + c, s]), ...empe.seq.map((s, l) => [l * cols + ia, s])]), ordem = [...casas.keys()];
  const [posta, setPosta] = useState({}), [casa, setCasa] = useState(ordem[0]), [verificado, setVerificado] = useState(false);
  const usadas = Object.values(posta), nome = id => pecas.find(p => p.id === id)?.nome, certo = ordem.every(k => nome(posta[k]) === casas.get(k));
  function por(id) { const n = { ...posta, [casa]: id }; setPosta(n); setCasa(ordem.find(k => n[k] === undefined) ?? casa); }
  return (
    <section className="exercicio">
      <h2>Preencha as duas palavras</h2>
      <p>Deitada: <strong>{deitada.palavra}</strong> · Em pé: <strong>{empe.palavra}</strong></p>
      <div className="tabuleiro cruzada" style={{ "--lado": cols }}>
        {Array.from({ length: cols * empe.seq.length }, (_, k) => casas.has(k)
          ? <button key={k} disabled={verificado} className={verificado ? (nome(posta[k]) === casas.get(k) ? "certa" : "errada") : k === casa ? "escolhida" : ""} aria-label={`Casa ${ordem.indexOf(k) + 1}: ${nome(posta[k]) ?? "vazia"}`} onClick={() => { setCasa(k); setPosta(({ [k]: _x, ...r }) => r); }}>{posta[k] !== undefined && <VistaPeca v={{ s: nome(posta[k]) }} k={0.35} />}</button>
          : <span key={k} />)}
      </div>
      <div className="corrida sinais">{pecas.map(p => <button key={p.id} aria-label={p.nome} disabled={verificado || usadas.includes(p.id)} onClick={() => por(p.id)}><VistaPeca v={{ s: p.nome }} k={0.4} /></button>)}</div>
      {verificado
        ? <Retorno certo={certo} titulo={certo ? undefined : "Veja as casas em vermelho."} motivo={`${deitada.palavra}: ${deitada.seq.join(" · ")}. ${empe.palavra}: ${empe.seq.join(" · ")}.`} aoContinuar={() => aoResponder(certo, { dada: ordem.map(k => nome(posta[k])) })} />
        : <Verificar pronto={usadas.length === ordem.length} aoVerificar={() => setVerificado(true)} />}
    </section>
  );
}

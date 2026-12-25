import { useEffect, useState } from "react";
import { dizer, fala } from "../dizer.js";
import Vista, { VistaPeca } from "../Vista.jsx";
import Retorno from "./Retorno.jsx";
import Verificar from "./Verificar.jsx";

// escolher uma entre várias: o formato de quase todos os treinos (variantes.js)
export default function Opcao({ questao, aoResponder }) {
  const { titulo, estimulo, ouvir, opcoes, resposta, motivo } = questao, cap = questao.cap ?? questao.item?.cap;
  const [escolha, setEscolha] = useState(null), [verificado, setVerificado] = useState(false);
  useEffect(() => { if (ouvir) dizer(ouvir); }, [ouvir]);
  // no histórico entra o que a pessoa leu na opção, não o id
  const nome = id => { const v = opcoes.find(o => o.id === id)?.v ?? {}; return v.t ?? v.w ?? v.s ?? v.seq?.join(" ") ?? id; };
  const certo = escolha === resposta, desenho = opcoes.some(o => o.v.t === undefined);
  const classe = id => (!verificado ? (id === escolha ? "escolhida" : "") : id === resposta ? "certa" : id === escolha ? "errada" : "");
  return (
    <section className="exercicio">
      <h2>{titulo}</h2>
      {ouvir && (fala ? <button className="leve" onClick={() => dizer(ouvir)}>🔊 Ouvir</button> : <p className="palavra">{ouvir}</p>)}
      {estimulo && <Vista v={estimulo} cap={cap} verificado={verificado} />}
      <div className={`opcoes${desenho ? " desenhos" : ""}${opcoes.length > 4 ? " tres" : ""}`}>
        {opcoes.map((o, i) => <button key={o.id} className={classe(o.id)} disabled={verificado} aria-pressed={o.id === escolha} aria-label={o.v.t === undefined ? `Desenho ${i + 1}` : undefined} onClick={() => setEscolha(o.id)}><VistaPeca v={o.v} cap={cap} />{verificado && o.v.w && <small>{o.v.w}</small>}</button>)}
      </div>
      {verificado
        ? <Retorno certo={certo} resposta={questao.respostaTexto ?? resposta} motivo={motivo} aoContinuar={() => aoResponder(certo, { dada: nome(escolha), gabarito: questao.respostaTexto ?? nome(resposta) })} />
        : <Verificar pronto={escolha !== null} aoVerificar={() => setVerificado(true)} />}
    </section>
  );
}

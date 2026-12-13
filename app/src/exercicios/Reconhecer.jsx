import { useMemo, useState } from "react";
import { tracarSinal } from "../motor/index.js";
import Sinal, { Desenho } from "../Sinal.jsx";
import Retorno from "./Retorno.jsx";

// sinal isolado: modo "nome" mostra o desenho e pede o nome; modo "desenho" mostra o nome e pede o desenho
function Opcao({ nome, modo, ...resto }) {
  const { montado } = useMemo(() => tracarSinal(resto.sistema, nome), [resto.sistema, nome]);
  const { sistema, ...btn } = resto; // eslint-disable-line no-unused-vars
  return <button {...btn} aria-label={nome}>{modo === "desenho" && montado ? <Desenho montado={montado} k={0.55} /> : nome}</button>;
}

export default function Reconhecer({ questao, sistema, aoResponder }) {
  const { sinal, opcoes, modo } = questao;
  const [escolha, setEscolha] = useState(null);
  const [verificado, setVerificado] = useState(false);
  const { montado, dica } = useMemo(() => tracarSinal(sistema, sinal), [sistema, sinal]);
  const dicaEscolha = escolha && escolha !== sinal ? tracarSinal(sistema, escolha).dica : "";
  const motivo = [dica && `${sinal}: ${dica}.`, dicaEscolha && `${escolha}: ${dicaEscolha}.`].filter(Boolean).join(" ");
  const certo = escolha === sinal;
  const classe = o => !verificado ? (o === escolha ? "escolhida" : "") : o === sinal ? "certa" : o === escolha ? "errada" : "";

  return (
    <section className="exercicio">
      <h2>{modo === "nome" ? "Que sinal é este?" : "Qual é o sinal?"}</h2>
      {modo === "nome" ? <Sinal montado={montado} /> : <p className="palavra">{sinal}</p>}
      <div className={`opcoes ${modo === "desenho" ? "desenhos" : ""}`}>
        {opcoes.map(o => (
          <Opcao key={o} nome={o} modo={modo} sistema={sistema} className={classe(o)} disabled={verificado} aria-pressed={o === escolha} onClick={() => setEscolha(o)} />
        ))}
      </div>
      {verificado
        ? <Retorno certo={certo} resposta={sinal} motivo={motivo} aoContinuar={() => aoResponder(certo, { dada: escolha })} />
        : <footer className="retorno"><button className="principal" disabled={escolha === null} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}

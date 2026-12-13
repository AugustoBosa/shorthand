import { useMemo, useState } from "react";
import { tracar } from "../motor/index.js";
import { Desenho } from "../Sinal.jsx";
import Retorno from "./Retorno.jsx";

// a mesma palavra escrita sem e com a regra do capítulo: o aluno escolhe a que segue a regra
export default function Regra({ questao, sistema, aoResponder }) {
  const { item, ordem } = questao; // ordem: [0, 1] ou [1, 0]; 0 = com a regra, 1 = sem
  const [escolha, setEscolha] = useState(null);
  const [verificado, setVerificado] = useState(false);
  const formas = useMemo(() => [tracar(sistema, item).montado, tracar(sistema, { ...item, cap: item.cap - 1 }).montado], [sistema, item]);
  const certo = escolha === 0;
  const classe = i => !verificado ? (i === escolha ? "escolhida" : "") : i === 0 ? "certa" : i === escolha ? "errada" : "";

  return (
    <section className="exercicio">
      <h2>{/[\s-]/.test(item.palavra) ? "Qual forma liga as palavras num traço só?" : "Qual forma segue a regra da lição?"}</h2>
      <p className="palavra">{item.palavra}</p>
      <div className="opcoes formas">
        {ordem.map((i, pos) => (
          <button key={i} className={classe(i)} disabled={verificado} aria-pressed={i === escolha} aria-label={`Forma ${pos + 1}`} onClick={() => setEscolha(i)}>
            {formas[i] ? <span className="sinal"><Desenho montado={formas[i]} k={0.65} /></span> : <span>sem desenho</span>}
          </button>
        ))}
      </div>
      {verificado
        ? <Retorno certo={certo} resposta="a forma com a regra" aoContinuar={() => aoResponder(certo, { dada: escolha === 0 ? "com a regra" : "sem a regra" })} />
        : <footer className="retorno"><button className="principal" disabled={escolha === null} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}

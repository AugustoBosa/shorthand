import { useEffect, useMemo, useState } from "react";
import { tracarSinal } from "../motor/index.js";
import { Desenho } from "../Sinal.jsx";
import { SONS, ANCORA, rotulo } from "../fonetica/sons.js";
import { dizer, fala } from "../dizer.js";
import Retorno from "./Retorno.jsx";
import Fon from "../Fon.jsx";

// letra sem acento, mesmo tamanho: acha "o" dentro de "avô"
const base = s => [...s].map(c => c.normalize("NFD")[0]).join("");
function Destaque({ ex, letras }) {
  const i = base(ex).indexOf(base(letras));
  if (i < 0) return <>{ex}</>;
  return <>{ex.slice(0, i)}<mark>{ex.slice(i, i + letras.length)}</mark>{ex.slice(i + letras.length)}</>;
}

const TITULO = {
  som: "Que som têm as letras em destaque?",
  sinal: "Que sinal escreve o som destacado?",
  sons: "Como esta palavra soa?",
  letras: "Marque todas as formas de escrever este som",
  armadilha: "Que som tem esta letra aqui?",
};

export default function Som({ questao, sistema, aoResponder }) {
  const { modo, opcoes, resposta, ex, letras, palavra, alvo } = questao;
  const [marcadas, setMarcadas] = useState([]);
  const [verificado, setVerificado] = useState(false);
  const multi = modo === "letras";
  const falada = palavra ?? ex;
  useEffect(() => { if (falada) dizer(falada); }, [falada]);

  const certo = multi ? marcadas.length === resposta.length && resposta.every(r => marcadas.includes(r)) : marcadas[0] === resposta;
  const escolher = o => setMarcadas(m => multi ? (m.includes(o) ? m.filter(x => x !== o) : [...m, o]) : [o]);
  const classe = o => !verificado ? (marcadas.includes(o) ? "escolhida" : "")
    : (multi ? resposta.includes(o) : o === resposta) ? "certa" : marcadas.includes(o) ? "errada" : "";
  const rot = o => modo === "som" ? rotulo(o) : o; // opções de sons (armadilha, sons) já vêm em IPA
  const motivo = modo === "som" || modo === "sinal" ? `“${ex}”: ${letras} = ${rotulo(questao.sons[0])}.`
    : modo === "armadilha" ? `Em “${ex}”, ${letras} = ${resposta}.` : modo === "sons" ? `Escreve-se o som, não a letra: ${resposta}.` : "";

  return (
    <section className="exercicio">
      <h2>{TITULO[modo]}</h2>
      {modo === "letras" && <p className="palavra"><Fon>{rotulo(alvo)}</Fon> <small>{SONS[alvo].nome ?? ""}</small></p>}
      {modo === "letras" && fala && ANCORA[alvo] && <button onClick={() => dizer(ANCORA[alvo])}>🔊 Ouvir o som</button>}
      {modo === "sons" && <p className="palavra">{palavra}</p>}
      {(modo === "som" || modo === "sinal") && <p className="palavra"><Destaque ex={ex} letras={letras} /></p>}
      {modo === "armadilha" && <p className="palavra">“<Destaque ex={ex} letras={letras} />”</p>}
      {falada && modo !== "letras" && (fala
        ? <button onClick={() => dizer(falada)}>🔊 Ouvir</button>
        : <p className="aviso">Este navegador não fala: leia a palavra.</p>)}
      <div className={`opcoes ${modo === "sinal" ? "desenhos" : ""}`}>
        {opcoes.map(o => (
          <button key={o} className={classe(o)} disabled={verificado} aria-pressed={marcadas.includes(o)} aria-label={modo === "sinal" ? o : undefined} onClick={() => escolher(o)}>
            {modo === "sinal" ? <Miniatura sistema={sistema} nome={o} /> : <Fon>{rot(o)}</Fon>}
          </button>
        ))}
      </div>
      {verificado
        ? <Retorno certo={certo} resposta={multi ? resposta.join("; ") : modo === "som" ? rotulo(resposta) : resposta} motivo={motivo} aoContinuar={() => aoResponder(certo, { dada: multi ? [...marcadas].sort() : marcadas[0] })} />
        : <footer className="retorno"><button className="principal" disabled={!marcadas.length} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}

function Miniatura({ sistema, nome }) {
  const { montado } = useMemo(() => tracarSinal(sistema, nome), [sistema, nome]);
  return montado ? <Desenho montado={montado} k={0.55} /> : nome;
}

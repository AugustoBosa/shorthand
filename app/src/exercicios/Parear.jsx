import { useMemo, useState } from "react";
import { tracarSinal } from "../motor/index.js";
import { Desenho } from "../Sinal.jsx";
import Retorno from "./Retorno.jsx";

// liga cada desenho ao seu nome: toca num desenho e depois no nome
function Lado({ nome, sistema }) {
  const { montado } = useMemo(() => tracarSinal(sistema, nome), [sistema, nome]);
  return montado ? <Desenho montado={montado} k={0.55} /> : nome;
}

export default function Parear({ questao, sistema, aoResponder }) {
  const { sinais, nomes } = questao; // nomes: os mesmos sinais, em outra ordem
  const [feitos, setFeitos] = useState([]);
  const [aberto, setAberto] = useState(null);
  const [errado, setErrado] = useState(null);
  const [erros, setErros] = useState(0);
  const [falhas, setFalhas] = useState([]); // sinais em que o aluno errou o nome: só eles contam como erro
  const pronto = feitos.length === sinais.length;

  function nomear(nome) {
    if (aberto === null || feitos.includes(nome)) return;
    if (nome === aberto) { setFeitos([...feitos, nome]); setAberto(null); setErrado(null); return; }
    setErros(erros + 1);
    setFalhas(f => f.includes(aberto) ? f : [...f, aberto]);
    setErrado(nome);
  }

  return (
    <section className="exercicio">
      <h2>Ligue cada sinal ao nome</h2>
      <div className="parear">
        <div className="coluna">
          {sinais.map(s => (
            <button key={s} aria-label={`Sinal ${s}`} className={feitos.includes(s) ? "certa" : s === aberto ? "escolhida" : ""} disabled={feitos.includes(s)}
              onClick={() => { setAberto(s); setErrado(null); }}>
              <Lado nome={s} sistema={sistema} />
            </button>
          ))}
        </div>
        <div className="coluna">
          {nomes.map(n => (
            <button key={n} className={feitos.includes(n) ? "certa" : n === errado ? "errada" : ""} disabled={feitos.includes(n) || aberto === null} onClick={() => nomear(n)}>{n}</button>
          ))}
        </div>
      </div>
      {pronto && <Retorno certo={erros === 0} resposta={`${erros} ${erros === 1 ? "erro" : "erros"}`} aoContinuar={() => aoResponder(erros === 0, { falhas, dada: falhas })} />}
    </section>
  );
}

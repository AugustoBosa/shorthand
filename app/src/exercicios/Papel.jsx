import { useMemo, useState } from "react";
import { tracar, adiantadas, variacoes } from "../motor/index.js";
import Nota from "./Nota.jsx";
import Sinal from "../Sinal.jsx";

const ROTEIRO = ["Os curtos e os longos têm tamanhos diferentes", "A primeira consoante encosta na linha", "Os sinais estão ligados, sem levantar a caneta", "Os círculos estão no lado certo", "Os pontos e riscos estão no lugar"];

export default function Papel({ questao, sistema, aoResponder }) {
  const [revelado, setRevelado] = useState(false), [feitos, setFeitos] = useState([]);
  const montado = useMemo(() => tracar(sistema, questao.item).montado, [sistema, questao.item]);
  const ad = useMemo(() => adiantadas(sistema, questao.item), [sistema, questao.item]);
  return (
    <section className="exercicio">
      <h2>Escreva no papel</h2>
      <p className="palavra">{questao.item.palavra}</p>
      {revelado ? (
        <>
          <Sinal montado={montado} />
          {questao.checklist && <ul className="roteiro">{ROTEIRO.map(t => <li key={t}><label className="marcar"><input type="checkbox" checked={feitos.includes(t)} onChange={e => setFeitos(l => (e.target.checked ? [...l, t] : l.filter(x => x !== t)))} /> {t}</label></li>)}</ul>}
          <footer className="retorno">
            <Nota ad={ad} outra={variacoes(sistema, questao.item).outra} />
            <p>O seu traçado ficou igual?</p>
            <div className="duplo">
              <button className="errada" onClick={() => aoResponder(false, { dada: feitos })}>Errei</button>
              <button className="certa" onClick={() => aoResponder(true, { dada: feitos })}>Acertei</button>
            </div>
          </footer>
        </>
      ) : (
        <footer className="retorno"><button className="principal" onClick={() => setRevelado(true)}>Revelar</button></footer>
      )}
    </section>
  );
}

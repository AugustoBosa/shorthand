import { useMemo, useState } from "react";
import { tracar, adiantadas } from "../motor/index.js";
import Nota from "./Nota.jsx";
import Sinal from "../Sinal.jsx";

export default function Papel({ questao, sistema, aoResponder }) {
  const [revelado, setRevelado] = useState(false);
  const montado = useMemo(() => tracar(sistema, questao.item).montado, [sistema, questao.item]);
  const ad = useMemo(() => adiantadas(sistema, questao.item), [sistema, questao.item]);
  return (
    <section className="exercicio">
      <h2>Escreva no papel</h2>
      <p className="palavra">{questao.item.palavra}</p>
      {revelado ? (
        <>
          <Sinal montado={montado} />
          <footer className="retorno">
            <Nota ad={ad} />
            <p>O seu traçado ficou igual?</p>
            <div className="duplo">
              <button className="errada" onClick={() => aoResponder(false)}>Errei</button>
              <button className="certa" onClick={() => aoResponder(true)}>Acertei</button>
            </div>
          </footer>
        </>
      ) : (
        <footer className="retorno"><button className="principal" onClick={() => setRevelado(true)}>Revelar</button></footer>
      )}
    </section>
  );
}

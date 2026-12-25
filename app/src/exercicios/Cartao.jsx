import { useState } from "react";
import Vista from "../Vista.jsx";

// cartão de memória: tentar lembrar, virar e dizer se lembrou (a resposta entra na revisão espaçada)
export default function Cartao({ questao, aoResponder }) {
  const { titulo, frente, tras, nota } = questao, cap = questao.item?.cap;
  const [virado, setVirado] = useState(false);
  return (
    <section className="exercicio">
      <h2>{titulo}</h2>
      <Vista v={frente} cap={cap} />
      {virado && <><Vista v={tras} cap={cap} />{nota && <p className="centro">{nota}</p>}</>}
      {virado
        ? <footer className="retorno"><p>Você lembrou?</p><div className="duplo"><button onClick={() => aoResponder(false, { dada: "não lembrou" })}>Não</button><button className="principal" onClick={() => aoResponder(true, { dada: "lembrou" })}>Lembrei</button></div></footer>
        : <footer className="retorno"><button className="principal" onClick={() => setVirado(true)}>Virar</button></footer>}
    </section>
  );
}

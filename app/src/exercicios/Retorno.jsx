import { useContext, useEffect } from "react";
import Fon from "../Fon.jsx";
import { Cronometro } from "./cronometro.js";

export default function Retorno({ certo, resposta, motivo, nota, aoContinuar }) {
  const marcar = useContext(Cronometro);
  useEffect(() => { marcar?.(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <footer className={`retorno ${certo ? "ok" : "erro"}`} role="status">
      <strong>{certo ? "Correto!" : <>Resposta: <Fon>{resposta}</Fon></>}</strong>
      {!certo && motivo && <p className="motivo"><Fon>{motivo}</Fon></p>}
      {nota}
      <button className="principal" onClick={aoContinuar} autoFocus>Continuar</button>
    </footer>
  );
}

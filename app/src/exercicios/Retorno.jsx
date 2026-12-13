import Fon from "../Fon.jsx";

export default function Retorno({ certo, resposta, motivo, nota, aoContinuar }) {
  return (
    <footer className={`retorno ${certo ? "ok" : "erro"}`} role="status">
      <strong>{certo ? "Correto!" : <>Resposta: <Fon>{resposta}</Fon></>}</strong>
      {!certo && motivo && <p className="motivo"><Fon>{motivo}</Fon></p>}
      {nota}
      <button className="principal" onClick={aoContinuar} autoFocus>Continuar</button>
    </footer>
  );
}

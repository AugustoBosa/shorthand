export default function Retorno({ certo, resposta, motivo, aoContinuar }) {
  return (
    <footer className={`retorno ${certo ? "ok" : "erro"}`} role="status">
      <strong>{certo ? "Correto!" : `Resposta: ${resposta}`}</strong>
      {!certo && motivo && <p className="motivo">{motivo}</p>}
      <button className="principal" onClick={aoContinuar} autoFocus>Continuar</button>
    </footer>
  );
}

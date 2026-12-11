export default function Retorno({ certo, resposta, aoContinuar }) {
  return (
    <footer className={`retorno ${certo ? "ok" : "erro"}`} role="status">
      <strong>{certo ? "Correto!" : `Resposta: ${resposta}`}</strong>
      <button className="principal" onClick={aoContinuar} autoFocus>Continuar</button>
    </footer>
  );
}

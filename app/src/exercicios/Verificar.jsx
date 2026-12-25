import { useContext, useEffect } from "react";
import { lerPref } from "../prefs.js";
import { Ritmo } from "./cronometro.js";

// barra de baixo antes da resposta. Com "dizer se tenho certeza" ligado, o botão vira dois
export default function Verificar({ pronto, aoVerificar, texto = "Verificar" }) {
  const { rapido, certeza } = useContext(Ritmo);
  useEffect(() => { if (rapido && pronto) aoVerificar(); }, [rapido, pronto]); // eslint-disable-line react-hooks/exhaustive-deps
  if (rapido) return null;
  if (lerPref("certeza", false) && certeza) return (
    <footer className="retorno"><div className="duplo">
      <button disabled={!pronto} onClick={() => { certeza(false); aoVerificar(); }}>Estou na dúvida</button>
      <button className="principal" disabled={!pronto} onClick={() => { certeza(true); aoVerificar(); }}>Tenho certeza</button>
    </div></footer>
  );
  return <footer className="retorno"><button className="principal" disabled={!pronto} onClick={aoVerificar}>{texto}</button></footer>;
}

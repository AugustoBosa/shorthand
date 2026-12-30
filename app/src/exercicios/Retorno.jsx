import { useContext, useEffect, useState } from "react";
import Fon from "../Fon.jsx";
import { Ouvir } from "../Casca.jsx";
import { avisar } from "../prefs.js";
import { Cronometro, Ritmo } from "./cronometro.js";
import Apontar from "../Apontar.jsx";

const CAUSAS = ["tamanho", "direção", "vogal", "regra", "distração"];

// resultado da questão. acao = botões próprios no lugar do "Continuar"
export default function Retorno({ certo, titulo, resposta, motivo, nota, acao, aoContinuar }) {
  const marcar = useContext(Cronometro), { rapido, confundiu, palavra, questao, onde, anotou, falaDiferente } = useContext(Ritmo), [causa, setCausa] = useState(null);
  useEffect(() => {
    marcar?.(); avisar(certo);
    if (rapido && certo) { const t = setTimeout(aoContinuar, 320); return () => clearTimeout(t); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <footer className={`retorno ${certo ? "ok" : "erro"}`} role="status">
      <strong>{titulo ?? (certo ? "Correto!" : <>Resposta: <Fon>{resposta}</Fon></>)} {!rapido && <Ouvir palavra={palavra} />}</strong>
      {!certo && motivo && <p className="motivo"><Fon>{motivo}</Fon></p>}
      {nota}
      {!certo && !rapido && confundiu && (
        <div className="causas" role="group" aria-label="O que te confundiu?">
          <small>O que confundiu?</small>
          {CAUSAS.map(c => <button key={c} aria-pressed={causa === c} className={causa === c ? "escolhida" : ""} onClick={() => { setCausa(c); confundiu(c); }}>{c}</button>)}
        </div>
      )}
      {!certo && !rapido && falaDiferente && <button className="leve" onClick={() => { falaDiferente(); aoContinuar(); }}>Falo diferente: contar como certo</button>}
      {!rapido && questao && <Apontar questao={questao} onde={onde} aoAnotar={anotou} />}
      {acao ?? <button className="principal" onClick={aoContinuar} autoFocus>Continuar</button>}
    </footer>
  );
}

import { useMemo, useState } from "react";
import { tracar } from "../motor/index.js";
import Sinal from "../Sinal.jsx";
import Retorno from "./Retorno.jsx";

// maiúscula, acento e espaços sobrando não contam: o que se confere é a leitura
export const normalizar = t => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

export default function Digitar({ questao, sistema, aoResponder }) {
  const { item } = questao;
  const montado = useMemo(() => tracar(sistema, item).montado, [sistema, item]);
  const [texto, setTexto] = useState("");
  const [verificado, setVerificado] = useState(false);
  const certo = normalizar(texto) === normalizar(item.palavra);

  return (
    <section className="exercicio">
      <h2>Leia e digite a palavra</h2>
      <Sinal montado={montado} />
      <input className="digitar" value={texto} disabled={verificado} autoCapitalize="none" autoComplete="off" spellCheck={false} aria-label="Palavra"
        onChange={e => setTexto(e.target.value)} onKeyDown={e => e.key === "Enter" && texto.trim() && !verificado && setVerificado(true)} />
      {verificado
        ? <Retorno certo={certo} resposta={item.palavra} aoContinuar={() => aoResponder(certo, { dada: texto.trim() })} />
        : <footer className="retorno"><button className="principal" disabled={!texto.trim()} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}

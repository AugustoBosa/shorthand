import { useMemo, useState } from "react";
import { tracar } from "../motor/index.js";
import Sinal from "../Sinal.jsx";
import { Frase } from "../Vista.jsx";
import Retorno from "./Retorno.jsx";

// maiúscula, acento e espaços sobrando não contam: o que se confere é a leitura
export const normalizar = t => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

export default function Digitar({ questao, sistema, aoResponder }) {
  const { item, frase, titulo = "Leia e digite a palavra" } = questao, resposta = questao.resposta ?? item.palavra;
  const montado = useMemo(() => (frase ? null : tracar(sistema, item).montado), [sistema, item, frase]);
  const [texto, setTexto] = useState("");
  const [verificado, setVerificado] = useState(false);
  const limpa = t => normalizar(frase ? t.replace(/[.,\s-]/g, "") : t), certo = limpa(texto) === limpa(resposta); // em frase, vírgula, hífen e espaço não contam

  return (
    <section className="exercicio">
      <h2>{titulo}</h2>
      {frase ? <Frase itens={frase} /> : <Sinal montado={montado} />}
      <input className="digitar" value={texto} disabled={verificado} autoCapitalize="none" autoComplete="off" spellCheck={false} aria-label="Sua leitura"
        onChange={e => setTexto(e.target.value)} onKeyDown={e => e.key === "Enter" && texto.trim() && !verificado && setVerificado(true)} />
      {verificado
        ? <Retorno certo={certo} resposta={resposta} aoContinuar={() => aoResponder(certo, { dada: texto.trim() })} />
        : <footer className="retorno"><button className="principal" disabled={!texto.trim()} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}

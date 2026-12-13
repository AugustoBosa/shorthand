import { useContext, useEffect, useMemo, useState } from "react";
import { tracar, adiantadas } from "../motor/index.js";
import Nota from "./Nota.jsx";
import { comparar, LIMITE } from "../correcao.js";
import { linhasDe, semPontos, reconhecer, encaixar, todosSinais, candidatoPalavra } from "../reconhecer.js";
import { usePref } from "../prefs.js";
import { reduzirTracos } from "../historico.js";
import { Cronometro } from "./cronometro.js";
import Quadro from "../Quadro.jsx";
import Sinal from "../Sinal.jsx";

// palavras: itens da sessão, para reconhecer quando o usuário escreve outra palavra da lição
export default function Tela({ questao, sistema, aoResponder, palavras = [] }) {
  const montado = useMemo(() => tracar(sistema, questao.item).montado, [sistema, questao.item]);
  const ad = useMemo(() => adiantadas(sistema, questao.item), [sistema, questao.item]);
  const [tracos, setTracos] = useState([]);
  const [resultado, setResultado] = useState(null);
  const marcar = useContext(Cronometro);
  useEffect(() => { if (resultado) marcar?.(); }, [resultado]); // eslint-disable-line react-hooks/exhaustive-deps
  const [ajustado, setAjustado] = useState(null);
  const [autoajuste, setAutoajuste] = usePref("autoajuste", true);

  function conferir() {
    const desenho = semPontos(tracos);
    // a forma da lição e as formas mais curtas de capítulos adiante: a mais próxima do traço vale
    const alvos = [montado, ...ad.formas.map(f => f.montado)].map(m => ({ m, r: comparar(desenho, linhasDe(m)) }));
    const melhorAlvo = alvos.find(a => a.r.certo) ?? alvos.reduce((a, b) => (b.r.distancia < a.r.distancia ? b : a));
    const r = melhorAlvo.r, usouCurta = melhorAlvo.m !== montado;
    let outro = null, mostrar = null;
    if (r.certo) mostrar = melhorAlvo.m;
    else if (autoajuste) {
      // parece outro sinal ou palavra? mostra o que ele escreveu, limpo
      const cands = [...todosSinais(), ...palavras.map(i => candidatoPalavra(i, sistema))].filter(c => c && c.nome !== questao.item.palavra);
      const melhor = reconhecer(desenho, cands)[0];
      if (melhor && melhor.distancia < LIMITE) [outro, mostrar] = [melhor.nome, melhor.montado];
    }
    if (autoajuste && mostrar) setAjustado({ montado: mostrar, transform: encaixar(mostrar.caixa, desenho) });
    setResultado({ ...r, outro, usouCurta });
  }

  return (
    <section className="exercicio">
      <h2>Escreva na tela</h2>
      <p className="palavra">{questao.item.palavra}</p>
      <Quadro tracos={tracos} aoMudar={setTracos} ajustado={ajustado} travado={!!resultado} guia />
      {resultado ? (
        <>
          <p>Modelo:</p>
          <Sinal montado={montado} />
          <footer className={`retorno ${resultado.certo ? "ok" : "erro"}`} role="status">
            <strong>{resultado.certo ? "Correto!"
              : resultado.outro ? `Parece que você escreveu “${resultado.outro}”.`
              : resultado.invertido ? "Parece que você traçou no sentido contrário." : "Ficou diferente do modelo."}</strong>
            <Nota ad={ad} usouCurta={resultado.usouCurta} />
            {resultado.certo
              ? <button className="principal" onClick={() => aoResponder(true, { dada: reduzirTracos(tracos) })} autoFocus>Continuar</button>
              : <div className="duplo">
                  <button onClick={() => aoResponder(true, { dada: reduzirTracos(tracos) })}>Contar como certo</button>
                  <button className="principal" onClick={() => aoResponder(false, { dada: reduzirTracos(tracos) })} autoFocus>Continuar</button>
                </div>}
          </footer>
        </>
      ) : (
        <>
          <label className="marcar"><input type="checkbox" checked={autoajuste} onChange={e => setAutoajuste(e.target.checked)} /> Auto-ajuste: limpar o traço ao conferir</label>
          <footer className="retorno">
            <div className="duplo">
              <button onClick={() => setTracos([])} disabled={!tracos.length}>Limpar</button>
              <button className="principal" disabled={!semPontos(tracos).length} onClick={conferir}>Conferir</button>
            </div>
          </footer>
        </>
      )}
    </section>
  );
}

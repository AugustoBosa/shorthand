import { useEffect, useRef, useState } from "react";
import { EXERCICIOS, tipoDe, Cronometro } from "../exercicios/index.js";
import { usePref } from "../prefs.js";

// Toca uma lista de questões. Erro na 1ª tentativa volta no fim (sem contar de novo); 2 erros seguidos põem
// uma questão mais fácil logo depois; o tempo vai até a resposta ser verificada.
export default function Rodada({ questoes, titulo, sair, aoResponder, facil, aoTerminar, pausada = false }) {
  const [fila, setFila] = useState(questoes);
  const [k, setK] = useState(0);
  const [seguidos, setSeguidos] = useState(0);
  const [movimento, setMovimento] = usePref("movimento", false);
  const inicio = useRef(performance.now()), verificado = useRef(null), resultados = useRef([]);
  const [agora, setAgora] = useState(0);
  const q = fila[k];

  useEffect(() => { inicio.current = performance.now(); verificado.current = null; }, [k]);
  useEffect(() => {
    if (!q?.limiteMs) return;
    const t = setInterval(() => setAgora(performance.now() - inicio.current), 200);
    return () => clearInterval(t);
  }, [k, q?.limiteMs]);

  // guia reaberta por cima: o tempo parado não conta (a Rodada fica montada, escondida)
  useEffect(() => {
    if (!pausada) return;
    const t0 = performance.now();
    return () => { const d = performance.now() - t0; inicio.current += d; if (verificado.current) verificado.current += d; };
  }, [pausada]);

  function responder(certo, extra = {}) {
    const tempoMs = Math.round((verificado.current ?? performance.now()) - inicio.current);
    const estourou = !!q.limiteMs && tempoMs > q.limiteMs;
    const primeira = !q.repeticao;
    aoResponder(q, { certo, dada: extra.dada, falhas: extra.falhas, tempoMs, estourou, tentativa: q.repeticao || q.refazer ? 2 : 1 });
    if (primeira && !q.facil) resultados.current.push({ q, certo: certo && !estourou });
    let nova = !certo && primeira ? [...fila, { ...q, repeticao: true }] : fila;
    const s = primeira && !certo ? seguidos + 1 : 0;
    const extraFacil = s >= 2 ? facil?.() : null;
    if (extraFacil) nova = [...nova.slice(0, k + 1), { ...extraFacil, facil: true }, ...nova.slice(k + 1)];
    setSeguidos(extraFacil ? 0 : s);
    if (k + 1 < nova.length) { setFila(nova); setK(k + 1); setAgora(0); return; }
    aoTerminar(resultados.current);
  }

  if (!q) return <main className="sessao"><p>Nada para fazer aqui.</p><a href={sair}>Voltar</a></main>;
  const tipo = tipoDe(q, movimento), Exercicio = EXERCICIOS[tipo];
  return (
    <main className="sessao">
      <header className="topo">
        <a href={sair} aria-label="Sair">✕</a>
        <progress value={k} max={fila.length} aria-label={`Questão ${k + 1} de ${fila.length}`} />
        {q.repeticao && <span>Tente de novo</span>}
        {q.facil && <span>Mais fácil</span>}
        {q.reforco && <span>Reforço</span>}
      </header>
      {titulo}
      {q.limiteMs && <progress className="tempo" value={Math.max(0, q.limiteMs - agora)} max={q.limiteMs} aria-label="Tempo restante" />}
      <label className="marcar"><input type="checkbox" checked={movimento} onChange={e => setMovimento(e.target.checked)} /> Estou em movimento (sem desenhar)</label>
      <Cronometro.Provider value={() => { verificado.current ??= performance.now(); }}>
        <Exercicio key={`${k}-${tipo}`} questao={q} sistema="gregg" aoResponder={responder} palavras={fila.map(x => x.item).filter(Boolean)} />
      </Cronometro.Provider>
    </main>
  );
}

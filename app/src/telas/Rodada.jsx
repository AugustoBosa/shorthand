import { useEffect, useMemo, useRef, useState } from "react";
import { EXERCICIOS, tipoDe, Cronometro, Ritmo } from "../exercicios/index.js";
import { usePref, lerPref } from "../prefs.js";
import { dizer } from "../dizer.js";
import { criarNota, mudarNota, notaDe } from "../notas.js";

// Toca uma lista de questões. Erro na 1ª tentativa volta no fim (sem contar de novo); 2 erros seguidos põem
// uma questão mais fácil logo depois; o tempo vai até a resposta ser verificada.
// robo = segundos por acerto do adversário, primeiro a 10 ganha; tempo = segundos da rodada inteira; semErro = para no 1º erro; zen = sem fim, a pessoa para quando quiser
export default function Rodada({ questoes, titulo, sair, aoResponder, facil, aoTerminar, pausada = false, tempo = 0, semErro = false, zen = false, robo = 0, onde }) {
  const [fila, setFila] = useState(questoes);
  const [k, setK] = useState(0);
  const [seguidos, setSeguidos] = useState(0), [combo, setCombo] = useState(0);
  const [movimento, setMovimento] = usePref("movimento", false);
  const inicio = useRef(performance.now()), comeco = useRef(performance.now()), verificado = useRef(null), resultados = useRef([]), extras = useRef({}), acabou = useRef(false);
  const [agora, setAgora] = useState(0), [resta, setResta] = useState(tempo);
  const q = fila[k], livre = tempo || semErro || zen || robo;
  const acabar = () => { if (acabou.current) return; acabou.current = true; aoTerminar(resultados.current); };

  useEffect(() => { inicio.current = performance.now(); verificado.current = null; extras.current = {}; }, [k]);
  useEffect(() => {
    if (!q?.limiteMs) return;
    const t = setInterval(() => setAgora(performance.now() - inicio.current), 200);
    return () => clearInterval(t);
  }, [k, q?.limiteMs]);
  useEffect(() => {
    if (!tempo) return;
    const t = setInterval(() => { const r = tempo - (performance.now() - comeco.current) / 1000; setResta(Math.max(0, r)); if (r <= 0) { clearInterval(t); acabar(); } }, 200);
    return () => clearInterval(t);
  }, [tempo]); // eslint-disable-line react-hooks/exhaustive-deps

  const [doRobo, setDoRobo] = useState(0), meus = resultados.current.filter(r => r.certo).length;
  useEffect(() => { if (!robo) return; const t = setInterval(() => setDoRobo(x => x + 1), robo * 1000); return () => clearInterval(t); }, [robo]);
  useEffect(() => { if (robo && doRobo >= 10) acabar(); }, [doRobo]); // eslint-disable-line react-hooks/exhaustive-deps

  // "ler as perguntas em voz alta": diz o título de cada questão, menos onde ele já é ditado
  useEffect(() => { if (lerPref("narrar", false) && !q?.ouvir && !q?.escrita?.ditado && q?.tipo !== "som") { const t = document.querySelector(".sessao:not([hidden]) .exercicio h2")?.innerText; if (t) dizer(t); } }, [k]); // eslint-disable-line react-hooks/exhaustive-deps

  // guia reaberta por cima: o tempo parado não conta (a Rodada fica montada, escondida)
  useEffect(() => {
    if (!pausada) return;
    const t0 = performance.now();
    return () => { const d = performance.now() - t0; inicio.current += d; if (verificado.current) verificado.current += d; };
  }, [pausada]);

  // teclado: 1 a 9 escolhem a opção, Enter verifica e continua
  useEffect(() => {
    if (pausada) return;
    const tecla = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== "checkbox") return;
      if (/^[1-9]$/.test(e.key)) document.querySelectorAll(".sessao:not([hidden]) .opcoes button:not(:disabled)")[e.key - 1]?.click();
      else if (e.key === "Enter") { const b = document.querySelector(".retorno .principal:not(:disabled)"); if (b && e.target !== b && !e.target.closest?.(".retorno")) { e.preventDefault(); b.click(); } }
    };
    addEventListener("keydown", tecla);
    return () => removeEventListener("keydown", tecla);
  }, [pausada]);

  function responder(certo0, extra0 = {}) {
    if (acabou.current) return;
    // "falo diferente": vale como certa, e os sinais que saíram com outro som não contam como erro
    const { notas = [], aceita, ...extrasDaVez } = extras.current, certo = certo0 || !!aceita, extra = aceita ? { ...extra0, partes: undefined } : extra0;
    notas.forEach(id => mudarNota(id, { dada: extra.dada ?? null, acertou: certo }));
    const tempoMs = Math.round((verificado.current ?? performance.now()) - inicio.current);
    const estourou = !!q.limiteMs && tempoMs > q.limiteMs;
    const primeira = !q.repeticao;
    aoResponder(q, { ...extrasDaVez, certo, dada: extra.dada, falhas: extra.falhas, gabarito: extra.gabarito, partes: extra.partes, tempoMs, estourou, tentativa: q.repeticao || q.refazer ? 2 : 1 });
    if (primeira && !q.facil) resultados.current.push({ q, certo: certo && !estourou, tempoMs });
    setCombo(certo ? combo + 1 : 0);
    if (semErro && !certo) return acabar();
    if (robo && resultados.current.filter(r => r.certo).length >= 10) return acabar();
    let nova = !certo && primeira && !livre ? [...fila, { ...q, repeticao: true }] : fila;
    const s = primeira && !certo ? seguidos + 1 : 0;
    const extraFacil = s >= 2 && !livre ? facil?.() : null;
    if (extraFacil) nova = [...nova.slice(0, k + 1), { ...extraFacil, facil: true }, ...nova.slice(k + 1)];
    setSeguidos(extraFacil ? 0 : s);
    if (k + 1 < nova.length) { setFila(nova); setK(k + 1); setAgora(0); return; }
    acabar();
  }
  const ritmo = useMemo(() => ({ rapido: !!tempo, certeza: v => { extras.current.certeza = v; }, palavra: q?.item?.palavra ?? q?.palavra ?? null, confundiu: q?.tipo === "som" ? null : v => { extras.current.causa = v; },
    questao: q, onde, anotou: id => { (extras.current.notas ??= []).push(id); },
    falaDiferente: ["som", "montar", "tela", "completar"].includes(q?.tipo) ? () => {
      const n = notaDe({ questao: q, onde, tela: location.hash, tipo: "pronuncia", automatica: true });
      extras.current.aceita = true;
      if (criarNota(n)) (extras.current.notas ??= []).push(n.id);
    } : null }), [tempo, q, onde?.modulo, onde?.passo]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!q) return <main className="sessao vazia"><h1>Ainda sem material</h1><p>Este treino usa sinais ou regras que você ainda não estudou. Faça mais módulos do curso ou volte aqui depois.</p><a className="botao principal" href={sair}>Voltar</a></main>;
  const tipo = tipoDe(q, movimento), Exercicio = EXERCICIOS[tipo], desenha = ["tela", "papel", "contornar", "medir"].includes(q.tipo);
  return (
    <main className="sessao">
      <header className="topo">
        <a href={sair} aria-label="Sair">✕</a>
        {tempo ? <progress value={resta} max={tempo} aria-label={`${Math.ceil(resta)} segundos`} /> : robo ? <span className="conta duelo">Você {meus} <progress value={meus} max={10} aria-label={`Você, ${meus} de 10`} /> Robô {doRobo} <progress value={doRobo} max={10} aria-label={`Robô, ${doRobo} de 10`} /></span> : zen || semErro ? <span className="conta">{resultados.current.length} feitas</span>
          : <progress value={k} max={fila.length} aria-label={`Questão ${k + 1} de ${fila.length}`} />}
        {tempo > 0 && <span className="conta">{Math.ceil(resta)} s</span>}
        {combo >= 3 && <span className="selo combo">{combo} seguidas</span>}
        {q.repeticao && <span className="selo">Tente de novo</span>}
        {q.facil && <span className="selo">Mais fácil</span>}
        {q.reforco && <span className="selo">Reforço</span>}
        {zen && <button className="leve" onClick={acabar}>Terminar</button>}
      </header>
      {titulo}
      {q.limiteMs && <progress className="tempo" value={Math.max(0, q.limiteMs - agora)} max={q.limiteMs} aria-label="Tempo restante" />}
      <Cronometro.Provider value={() => { verificado.current ??= performance.now(); }}>
        <Ritmo.Provider value={ritmo}>
          <Exercicio key={`${k}-${tipo}`} questao={q} sistema="gregg" aoResponder={responder} palavras={fila.map(x => x.item).filter(Boolean)} />
        </Ritmo.Provider>
      </Cronometro.Provider>
      {(desenha || movimento) && <label className="marcar discreto"><input type="checkbox" checked={movimento} onChange={e => setMovimento(e.target.checked)} /> Estou em movimento: trocar desenho por toque</label>}
    </main>
  );
}

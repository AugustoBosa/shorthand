import { useContext, useEffect, useMemo, useState } from "react";
import { tracar, adiantadas, variacoes } from "../motor/index.js";
import { diagnosticar, ler, traduzir, modeloDe, compr } from "../motor/leitura.js";
import { comparar } from "../correcao.js";
import { vocabDe } from "../nivel.js";
import { reduzirTracos } from "../historico.js";
import { usePref } from "../prefs.js";
import { dizer, fala } from "../dizer.js";
import { useAoVivo } from "../aoVivo.js";
import Nota from "./Nota.jsx";
import Retorno from "./Retorno.jsx";
import { Cronometro } from "./cronometro.js";
import Quadro, { L, A } from "../Quadro.jsx";
import Partes, { Mini, pintar, aoVivo } from "../Partes.jsx";
import Sinal from "../Sinal.jsx";

const util = ts => ts.filter(t => t.length > 1 || compr(t) === 0);
const MODO = {}; // sem modo: escrever de memória, com correção sinal a sinal

// modelo no tamanho da pauta, centrado; palavra comprida encolhe para caber
const sobre = m => { const [x0, y0, x1, y1] = m.caixa, s = Math.min(1.07, (L - 36) / (x1 - x0), (A - 24) / (y1 - y0)); return { montado: m, transform: `translate(${(L / 2 - s * (x0 + x1) / 2).toFixed(1)} ${(A / 2 - s * (y0 + y1) / 2).toFixed(1)}) scale(${s.toFixed(3)})` }; };

// escrever no quadro. `escrita` liga as variantes: guia ("fixa" | "some"), vezes, umTraco, some, altura, inclinada, ditado, dica, mostra, aviso
export default function Tela({ questao, sistema, aoResponder, palavras = [] }) {
  const { item } = questao, modo = questao.escrita ?? MODO, vezes = modo.vezes ?? 1;
  const { montado } = useMemo(() => tracar(sistema, item), [sistema, item]);
  const modelo = useMemo(() => modeloDe(montado), [montado]);
  const ad = useMemo(() => adiantadas(sistema, item), [sistema, item]);
  const va = useMemo(() => variacoes(sistema, item), [sistema, item]);
  const [tracos, setTracos] = useState([]), [d, setD] = useState(null), [feitas, setFeitas] = useState([]);
  const [verGuia, setVerGuia] = useState(!!modo.guia), [dicas, setDicas] = useState(0), [limpo, setLimpo] = useState(false);
  const [vivo, setVivo] = usePref("vivo", true), marcar = useContext(Cronometro);
  const aberto = modo.guia === "fixa" || modo.mostra; // o modelo já está à vista: dá para acompanhar sinal a sinal
  const agora = useAoVivo(tracos, ts => (aberto ? aoVivo(diagnosticar(util(ts), montado, { parcial: true, modelo })) : ler(util(ts), { escalas: [0.85, 1.07, 1.35] }).sinais), { ligado: vivo && !d });
  useEffect(() => { if (modo.guia !== "some") return; const t = setTimeout(() => setVerGuia(false), 1800); return () => clearTimeout(t); }, [modo.guia, feitas.length]);
  useEffect(() => { if (modo.ditado) dizer(item.palavra); }, [modo.ditado, item.palavra]);

  function conferir() {
    marcar?.();
    const ts = util(tracos), escala = (modo.altura ?? 64) / 60;
    // a forma da lição primeiro; se não bater, as formas mais curtas de capítulos adiante também valem
    let r = diagnosticar(ts, montado, { modelo, escala }), curta = null, variou = null;
    // a mesma palavra com outro sotaque também vale
    if (!r.certo) for (const f of va.formas) { const x = diagnosticar(ts, f.montado, { escala }); if (x.certo) { r = x; variou = f; break; } }
    if (!r.certo) for (const f of ad.formas) { const x = diagnosticar(ts, f.montado, { escala }); if (x.certo) { r = x; curta = f; break; } }
    const levantou = modo.umTraco && ts.filter(t => compr(t) > 18).length > 1;
    // nada bate: talvez seja outra palavra da sessão
    const outra = r.certas < r.partes.length / 2 ? traduzir(ts, vocabDe([...new Set(palavras.map(i => i.palavra))].filter(w => w !== item.palavra && /^\p{Ll}+$/u.test(w)), item.cap)).palavras[0] : null;
    const res = { ...r, curta, variou, levantou, certo: r.certo && !levantou, outra: outra && outra.custo < 0.7 ? outra.palavra : null, tracos: ts };
    if (feitas.length + 1 < vezes) { setFeitas(l => [...l, res]); setTracos([]); return; }
    setFeitas(l => [...l, res]); setD(res);
  }
  const partes = d?.curta || d?.variou ? [] : (d?.partes ?? []).map(p => ({ s: p.rotulo, ok: p.ok, m: p.texto || undefined, p: p.parece }));
  const responder = certo => aoResponder(certo, { dada: reduzirTracos(tracos), partes });
  // consistência: quanto as escritas diferem entre si
  const variacao = vezes > 1 && feitas.length === vezes ? feitas.flatMap((a, i) => feitas.slice(i + 1).map(b => comparar(a.tracos, b.tracos).distancia)).reduce((x, y) => x + y, 0) / (vezes * (vezes - 1) / 2) : null;
  const certo = d && (vezes > 1 ? feitas.every(f => f.certo) : d.certo);

  return (
    <section className="exercicio">
      <h2>{modo.ditado ? "Ouça e escreva" : vezes > 1 ? `Escreva ${vezes} vezes igual (${Math.min(feitas.length + 1, vezes)} de ${vezes})` : modo.umTraco ? "Escreva sem levantar a caneta" : modo.guia === "fixa" ? "Escreva por cima" : "Escreva"}</h2>
      {modo.ditado && fala && !d ? <button className="leve centro" onClick={() => dizer(item.palavra)}>🔊 Ouvir de novo</button> : <p className="palavra">{item.palavra}</p>}
      {modo.aviso && <p className="centro">{modo.aviso}</p>}
      {modo.mostra && !d && <Sinal montado={montado} k={0.7} />}
      {dicas > 0 && !d && <div className="lendo" aria-label="Dica">{modelo.partes.slice(0, dicas).map((p, i) => <Mini key={i} nome={p.rotulo} />)}</div>}
      <Quadro tracos={tracos} aoMudar={setTracos} travado={!!d} guia altura={modo.altura} inclinada={modo.inclinada} some={modo.some && !d}
        modelo={(verGuia && !d) || limpo ? sobre(montado) : null} pintado={d && !d.curta && !d.variou ? pintar(d) : undefined} />
      {!d && vivo && (aberto ? agora && <Partes d={agora} resumido /> : (
        <div className="lendo" aria-label="O que o app está lendo">
          {agora?.length ? <><small>Lendo</small>{agora.map((s, i) => <span key={i} title={s.rotulo}><Mini nome={s.rotulo} /></span>)}</> : <small>Escreva: o app lê os sinais enquanto você traça.</small>}
        </div>
      ))}
      {d ? (
        <>
          {!d.curta && !d.variou && <Partes d={d} />}
          <div className="modelo-certo"><small>Modelo (toque para repetir)</small><Sinal montado={(d.curta ?? d.variou)?.montado ?? montado} k={0.8} /></div>
          <Retorno certo={certo}
            titulo={certo ? undefined : vezes > 1 ? `${feitas.filter(f => f.certo).length} de ${vezes} certas` : d.outra ? `Parece “${d.outra}”.` : d.levantou && d.certas === d.partes.length ? "Os sinais estão certos, mas a caneta levantou." : `${d.certas} de ${d.partes.length} sinais certos`}
            motivo={d.partes.filter(p => !p.ok).slice(0, 2).map(p => `${p.rotulo}: ${p.texto}`).join(". ")}
            nota={<>{variacao !== null && <p>Diferença entre as três: {variacao < 0.05 ? "quase nenhuma" : variacao < 0.1 ? "pequena" : "grande"}.</p>}{certo && <Nota ad={ad} usouCurta={!!d.curta} outra={va.outra} variou={!!d.variou} />}</>}
            acao={certo ? undefined : <div className="duplo"><button onClick={() => responder(true)}>Contar como certo</button><button className="principal" autoFocus onClick={() => responder(false)}>Continuar</button></div>}
            aoContinuar={() => responder(true)} />
        </>
      ) : (
        <footer className="retorno">
          <div className="ferramentas">
            {modo.guia === "some" && !verGuia && <button className="leve" onClick={() => { setVerGuia(true); setTimeout(() => setVerGuia(false), 1200); }}>Ver o modelo</button>}
            {modo.dica && dicas < modelo.partes.length && <button className="leve" onClick={() => setDicas(x => x + 1)}>Dica: {dicas ? "mais um sinal" : "primeiro sinal"}</button>}
            <button className="leve" aria-pressed={vivo} onClick={() => setVivo(!vivo)}>{vivo ? "Parar de ler ao vivo" : "Ler ao vivo"}</button>
          </div>
          <div className="duplo tres">
            <button onClick={() => setTracos(t => t.slice(0, -1))} disabled={!tracos.length}>Desfazer</button>
            <button onClick={() => setTracos([])} disabled={!tracos.length}>Limpar</button>
            <button className="principal" disabled={!util(tracos).length} onClick={conferir}>Conferir</button>
          </div>
        </footer>
      )}
    </section>
  );
}

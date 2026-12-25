import { useEffect, useMemo, useRef, useState } from "react";
import { conteudo } from "../variantes.js";
import { itemDe, nivelDe } from "../nivel.js";
import { lerPref, usePref, bip } from "../prefs.js";
import { registrarLeitura, melhorLeitura } from "../progresso.js";
import { sinaisDe, POSICAO } from "../palavras.js";
import { Desenho } from "../Sinal.jsx";
import { tracar } from "../motor/index.js";
import { Topo } from "../Casca.jsx";
import Escolha from "../exercicios/Escolha.jsx";
import { embaralhar } from "../util.js";
import { copiar } from "../compartilhar.js";

const MODOS = [["livre", "No meu ritmo"], ["marca", "Seguir a marca"], ["uma", "Uma palavra por vez"], ["rola", "Linha que anda"], ["volta", "De trás para a frente"]];
export const palavrasDoTexto = t => t.match(/[\p{L}\d%-]+[.,?]?/gu) ?? [];
const limpa = w => w.replace(/[.,?]$/, "");

function Lista() {
  const [meu, setMeu] = useState("");
  return (
    <main>
      <Topo titulo="Textos" volta="#/praticar" />
      <ul className="lista">{conteudo.textos.map(t => <li key={t.id}><a href={`#/leitura/${t.id}`}><span>{t.titulo}</span><small>{t.tipo} · {palavrasDoTexto(t.texto).length} palavras</small></a></li>)}</ul>
      <h2>Trava-línguas</h2>
      <ul className="lista">{conteudo.travalinguas.map(t => <li key={t}><a href={`#/leitura/livre/${encodeURIComponent(t)}`}><span>{t}</span></a></li>)}</ul>
      <h2>O seu texto</h2>
      <label className="campo">Cole ou escreva até 600 letras<textarea rows={4} maxLength={600} value={meu} onChange={e => setMeu(e.target.value)} /></label>
      <a className="botao principal" aria-disabled={!meu.trim()} href={meu.trim() ? `#/leitura/livre/${encodeURIComponent(meu.trim())}` : undefined}>Ler em Gregg</a>
    </main>
  );
}

function Texto({ t, progresso, atualizar }) {
  const nivel = nivelDe(progresso, lerPref("tudo", false)), ws = useMemo(() => palavrasDoTexto(t.texto).slice(0, 160), [t]);
  const itens = useMemo(() => ws.map(w => { const p = limpa(w); return { p, fim: w.slice(p.length), m: tracar("gregg", itemDe(p, nivel.cap)).montado }; }), [ws, nivel]);
  const novos = useMemo(() => { const s = x => (x.startsWith("S (") ? "S" : x), sei = new Set(nivel.ensinados.map(s)); return ws.filter(w => sinaisDe(limpa(w).toLowerCase(), nivel.cap).some(x => !POSICAO.has(x) && !sei.has(s(x)))).length; }, [ws, nivel]);
  const [modo, setModo] = useState("livre"), [ppm, setPpm] = useState(30), [bate, setBate] = usePref("metronomo", false);
  const [fase, setFase] = useState("pronto"), [i, setI] = useState(0), [ms, setMs] = useState(0), [vistas, setVistas] = useState([]), [pergunta] = useState(() => t.pergunta && { ...t, opcoes: embaralhar(t.opcoes) });
  const [msg, setMsg] = useState("");
  const t0 = useRef(0), melhor = melhorLeitura(progresso, t.id), alvo = melhor || 20;
  const ordem = modo === "volta" ? [...itens.keys()].reverse() : [...itens.keys()], anda = modo === "marca" || modo === "uma" || modo === "rola";
  useEffect(() => {
    if (fase !== "lendo") return;
    const passo = 60000 / ppm, r = setInterval(() => {
      const d = performance.now() - t0.current; setMs(d);
      if (anda) setI(a => { const n = Math.floor(d / passo); if (n !== a && bate) bip(); return Math.min(n, itens.length); });
    }, 60);
    return () => clearInterval(r);
  }, [fase, ppm, anda, bate, itens.length]);
  function terminar() { const d = performance.now() - t0.current; setMs(d); setFase("fim"); }
  useEffect(() => { if (anda && fase === "lendo" && i >= itens.length) terminar(); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const comecar = () => { t0.current = performance.now(); setI(0); setMs(0); setVistas([]); setFase("lendo"); };
  const lidos = Math.round(itens.length / (ms / 60000 || 1));
  const guardar = certo => { atualizar(p => registrarLeitura(p, { id: t.id, ppm: anda ? ppm : lidos, certo })); setFase("feito"); };
  const P = ({ k }) => { const it = itens[k], v = vistas.includes(k) || fase === "fim" || fase === "feito"; return <button className={`palavra-gregg${modo === "marca" && fase === "lendo" && k === i ? " atual" : ""}`} aria-label={v ? it.p : "Palavra em Gregg, toque para ver"} onClick={() => setVistas(l => [...l, k])}>{it.m ? <Desenho montado={it.m} k={0.62} bola={null} pauta={false} /> : it.p}<small>{v ? it.p + it.fim : it.fim || " "}</small></button>; };
  return (
    <main className="larga">
      <Topo titulo={t.titulo} volta="#/leitura" />
      {fase === "pronto" && <>
        <p>{itens.length} palavras.{novos > 0 && ` ${novos} têm sinais que você ainda não estudou: toque na palavra para ver a tradução.`}</p>
        <div className="escolhas" role="group" aria-label="Como ler">{MODOS.map(([id, n]) => <button key={id} aria-pressed={modo === id} className={modo === id ? "escolhida" : ""} onClick={() => setModo(id)}>{n}</button>)}</div>
        {(modo === "marca" || modo === "uma" || modo === "rola") && <>
          <label className="campo">Velocidade: {ppm} palavras por minuto<input type="range" min="10" max="180" step="5" value={ppm} onChange={e => setPpm(Number(e.target.value))} /></label>
          <label className="marcar"><input type="checkbox" checked={bate} onChange={e => setBate(e.target.checked)} /> Metrônomo</label>
        </>}
        {!anda && <p>{melhor ? `Seu melhor: ${melhor} palavras por minuto. Uma barra mostra esse ritmo enquanto você lê.` : "Uma barra anda a 20 palavras por minuto, para comparar."}</p>}
        <div className="acoes"><button className="principal" onClick={comecar}>Começar a ler</button><button onClick={async () => setMsg(await copiar(`${location.href.split("#")[0]}#/leitura/livre/${encodeURIComponent(t.texto)}`))}>Copiar link do texto</button></div>
        <p role="status">{msg}</p>
      </>}
      {fase !== "pronto" && <>
        {!anda && fase === "lendo" && <progress className="tempo" value={Math.min(1, ms / (itens.length / alvo * 60000))} max={1} aria-label={`Ritmo de ${alvo} palavras por minuto`} />}
        {modo === "uma" && fase === "lendo" ? <div className="folha uma">{itens[Math.min(i, itens.length - 1)].m && <Desenho montado={itens[Math.min(i, itens.length - 1)].m} k={1.1} bola={null} pauta={false} />}</div>
          : modo === "rola" && fase === "lendo" ? <div className="folha rola"><div style={{ transform: `translateX(-${(100 * Math.min(1, ms / (itens.length / ppm * 60000))).toFixed(2)}%)` }} className="fita">{ordem.map(k => <P key={k} k={k} />)}</div></div>
          : <div className="folha texto">{ordem.map(k => <P key={k} k={k} />)}</div>}
      </>}
      {fase === "lendo" && <footer className="retorno"><button className="principal" onClick={terminar}>Terminei de ler</button></footer>}
      {fase === "fim" && (pergunta ? <Escolha questao={pergunta} aoResponder={guardar} /> : <footer className="retorno"><button className="principal" onClick={() => guardar(true)}>Guardar o tempo</button></footer>)}
      {fase === "feito" && <><p className="centro"><strong>{anda ? ppm : lidos} palavras por minuto</strong>{vistas.length ? `, com ${vistas.length} consultas` : ""}.</p><div className="acoes"><button className="principal" onClick={comecar}>Ler de novo e comparar</button><a className="botao" href="#/leitura">Outro texto</a></div></>}
    </main>
  );
}

export default function Leitura({ id, texto, progresso, atualizar }) {
  const t = id === "livre" && texto ? { id: `livre:${texto.slice(0, 24)}`, titulo: "Leitura livre", texto } : conteudo.textos.find(x => x.id === id);
  return t ? <Texto key={t.id} t={t} progresso={progresso} atualizar={atualizar} /> : <Lista />;
}

import { useState } from "react";
import { filtrar, historicoValido, substituir } from "../historico.js";
import { hoje } from "../progresso.js";
import Fon from "../Fon.jsx";

const tracado = d => Array.isArray(d) && Array.isArray(d[0]) && Array.isArray(d[0][0]);
function Resposta({ dada }) {
  if (dada === null || dada === undefined) return "—";
  if (tracado(dada)) return <svg viewBox="0 0 320 200" className="traco-mini" aria-label="Traço">{dada.map((t, i) => <polyline key={i} points={t.map(p => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="3" />)}</svg>;
  return <Fon>{Array.isArray(dada) ? dada.join("; ") : String(dada)}</Fon>;
}

export default function Historico({ eventos, setEventos }) {
  const [soErros, setSoErros] = useState(false);
  const [modulo, setModulo] = useState("");
  const [sinal, setSinal] = useState("");
  const [msg, setMsg] = useState("");
  const modulos = [...new Set(eventos.map(e => e.modulo).filter(Boolean))];
  const sinais = [...new Set(eventos.flatMap(e => e.conceitos ?? []))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const lista = filtrar(eventos, { modulo, sinal, soErros }).slice(-200).reverse();

  function baixar() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(eventos)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: `taquigrafia-historico-${hoje()}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function abrir(ev) {
    const arquivo = ev.target.files[0];
    ev.target.value = "";
    if (!arquivo) return;
    try {
      const l = JSON.parse(await arquivo.text());
      if (!historicoValido(l)) throw new Error();
      if (!window.confirm(`Trocar ${eventos.length} respostas por ${l.length} do arquivo?`)) return;
      await substituir(l);
      setEventos(l);
      setMsg(`${l.length} respostas importadas.`);
    } catch { setMsg("Arquivo inválido: nada foi alterado."); }
  }

  return (
    <main>
      <header className="topo"><a href="#/progresso" aria-label="Voltar">←</a><h1>Histórico</h1></header>
      <p>{eventos.length} respostas guardadas neste navegador. {eventos.filter(e => !e.certo).length} erros.</p>
      <label className="marcar"><input type="checkbox" checked={soErros} onChange={e => setSoErros(e.target.checked)} /> Só os erros</label>
      <select value={modulo} onChange={e => setModulo(e.target.value)} aria-label="Módulo">
        <option value="">Todos os módulos</option>
        {modulos.map(m => <option key={m}>{m}</option>)}
      </select>
      <select value={sinal} onChange={e => setSinal(e.target.value)} aria-label="Sinal ou som">
        <option value="">Todos os sinais</option>
        {sinais.map(s => <option key={s}>{s}</option>)}
      </select>
      <ol className="historico">
        {lista.map(e => (
          <li key={`${e.ts}-${e.pergunta}-${e.tentativa}`} className={e.certo ? "certa" : "errada"}>
            <small>{new Date(e.ts).toLocaleString("pt-BR")} · {e.modulo ?? "—"}{e.passo ? ` · ${e.passo}` : ""}{e.tentativa > 1 ? " · repetição" : ""}{e.tempoMs ? ` · ${(e.tempoMs / 1000).toFixed(1)} s` : ""}{e.estourou ? " · passou do tempo" : ""}</small>
            <div><strong>{e.certo ? "✓" : "✗"}</strong> <Fon>{e.pergunta}</Fon></div>
            <div>Sua resposta: <Resposta dada={e.dada} /></div>
            {e.partes?.some(p => !p.ok) && <div>Sinais: {e.partes.map((p, i) => <span key={i} className={p.ok ? "ok-texto" : "erro-texto"}>{p.s}{p.ok ? "" : ` (${p.m})`}{i < e.partes.length - 1 ? " · " : ""}</span>)}</div>}
            {!e.certo && <div>Gabarito: <Fon>{Array.isArray(e.gabarito) ? e.gabarito.join("; ") : String(e.gabarito ?? "—")}</Fon></div>}
          </li>
        ))}
      </ol>
      <div className="pilha">
        <button onClick={baixar} disabled={!eventos.length}>Exportar histórico</button>
        <label className="botao">Importar histórico<input type="file" accept="application/json,.json" onChange={abrir} hidden /></label>
      </div>
      <p role="status">{msg}</p>
    </main>
  );
}

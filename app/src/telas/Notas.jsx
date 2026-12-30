import { useState } from "react";
import { TIPOS, lerNotas, guardarNotas, paraMd } from "../notas.js";
import { baixar } from "../compartilhar.js";
import { hoje } from "../progresso.js";
import { Topo } from "../Casca.jsx";
import Fon from "../Fon.jsx";

const texto = v => (Array.isArray(v) ? (Array.isArray(v[0]) ? "desenho" : v.join(" · ")) : String(v));
export default function Notas() {
  const [notas, setNotas] = useState(lerNotas), [msg, setMsg] = useState("");
  const mudar = l => { if (guardarNotas(l)) { setNotas(l); setMsg(""); } else setMsg("Não deu para guardar a mudança."); };
  const editar = (id, muda) => mudar(notas.map(n => (n.id === id ? { ...n, ...muda } : n)));
  const abertas = notas.filter(n => !n.resolvida).length, ordem = [...notas].sort((a, b) => a.resolvida - b.resolvida || b.data.localeCompare(a.data));
  const apagar = (l, frase) => { if (confirm(`${frase} Isso não pode ser desfeito.`)) mudar(l); };
  return (
    <main>
      <Topo titulo="Log de correções" volta="#/progresso" />
      <p>{notas.length ? `Em aberto: ${abertas}. Resolvidas: ${notas.length - abertas}. O log fica só neste navegador até você baixar.` : "Nada anotado ainda. Use “Apontar erro” em qualquer tela, ou “Falo diferente” quando errar por causa da pronúncia."}</p>
      <div className="acoes">
        <button className="principal" disabled={!notas.length} onClick={() => baixar(new Blob([paraMd(notas)], { type: "text/markdown;charset=utf-8" }), `taquigrafia-correcoes-${hoje()}.md`)}>Baixar log</button>
        {notas.length > abertas && <button onClick={() => apagar(notas.filter(n => !n.resolvida), "Apagar as notas resolvidas?")}>Apagar resolvidas</button>}
      </div>
      <p role="status">{msg}</p>
      <ol className="historico">
        {ordem.map(n => (
          <li key={n.id} className={n.resolvida ? "certa" : ""}>
            <small>{new Date(n.data).toLocaleString("pt-BR")} · {[n.modulo, n.passo].filter(Boolean).join(" · ") || n.tela}{n.automatica ? " · falo diferente" : ""}</small>
            <div><strong>{n.palavra ?? TIPOS[n.tipo]}</strong>{n.som && <> <Fon>{n.som}</Fon></>}</div>
            {n.dada != null && <div>Sua resposta: <Fon>{texto(n.dada)}</Fon></div>}
            {n.sinais && <div>Sinais no app: {n.sinais}</div>}
            <label className="campo">Tipo<select value={n.tipo} onChange={e => editar(n.id, { tipo: e.target.value })}>{Object.entries(TIPOS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
            <label className="campo">Como deveria ser<textarea rows={2} maxLength={500} value={n.comentario} onChange={e => editar(n.id, { comentario: e.target.value })} /></label>
            <div className="acoes"><label className="marcar"><input type="checkbox" checked={n.resolvida} onChange={e => editar(n.id, { resolvida: e.target.checked })} /> Resolvida</label><button className="leve" onClick={() => apagar(notas.filter(x => x.id !== n.id), "Apagar esta nota?")}>Apagar</button></div>
          </li>
        ))}
      </ol>
    </main>
  );
}

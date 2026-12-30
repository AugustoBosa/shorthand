import { useState } from "react";
import { TIPOS, criarNota, notaDe } from "./notas.js";

// botão que abre o formulário curto de erro. No exercício já sabe a questão; nas outras telas pergunta a palavra
export default function Apontar({ questao = null, onde, aoAnotar }) {
  const [aberto, setAberto] = useState(false), [tipo, setTipo] = useState(questao ? "pronuncia" : "texto"), [comentario, setComentario] = useState(""), [palavra, setPalavra] = useState(""), [msg, setMsg] = useState("");
  function salvar(e) {
    e.preventDefault();
    const n = notaDe({ questao, onde, tela: location.hash || "#/", tipo, comentario, palavra });
    if (!criarNota(n)) { setMsg("Não deu para guardar: o navegador está sem espaço ou bloqueia o armazenamento."); return; }
    aoAnotar?.(n.id);
    setAberto(false); setComentario(""); setPalavra(""); setMsg("Anotado.");
  }
  if (!aberto) return <p className="apontar"><button type="button" className="leve" onClick={() => { setMsg(""); setAberto(true); }}>Apontar erro</button> <span role="status">{msg}{msg === "Anotado." && !questao && <> <a href="#/notas">Ver o log</a></>}</span></p>;
  return (
    <form className="apontar aberto" onSubmit={salvar}>
      <label className="campo">O que está errado?<select autoFocus value={tipo} onChange={e => setTipo(e.target.value)}>{Object.entries(TIPOS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      {!questao && <label className="campo">Palavra (se for o caso)<input value={palavra} maxLength={60} autoCapitalize="none" onChange={e => setPalavra(e.target.value)} /></label>}
      <label className="campo">Como deveria ser?<textarea rows={2} maxLength={500} value={comentario} onChange={e => setComentario(e.target.value)} /></label>
      <p role="status">{msg}</p>
      <div className="duplo"><button type="button" onClick={() => setAberto(false)}>Cancelar</button><button className="principal" disabled={!questao && !palavra.trim() && !comentario.trim()}>Anotar</button></div>
    </form>
  );
}

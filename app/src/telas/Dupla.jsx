import { useState } from "react";
import { tracar } from "../motor/index.js";
import { normalizar } from "../exercicios/Digitar.jsx";
import Sinal from "../Sinal.jsx";
import { Topo } from "../Casca.jsx";

// dois no mesmo aparelho: um digita escondido, o outro lê o desenho. Os papéis trocam a cada rodada
export default function Dupla() {
  const [vez, setVez] = useState(0), [palavra, setPalavra] = useState(""), [passou, setPassou] = useState(false), [leu, setLeu] = useState(""), [feito, setFeito] = useState(false), [pontos, setPontos] = useState([0, 0]);
  const leitor = 1 - vez % 2, certo = normalizar(leu) === normalizar(palavra);
  function proxima() { if (certo) setPontos(p => p.map((x, i) => (i === leitor ? x + 1 : x))); setVez(vez + 1); setPalavra(""); setLeu(""); setPassou(false); setFeito(false); }
  return (
    <main>
      <Topo titulo="Em dupla" volta="#/praticar" />
      <p>Pessoa 1: {pontos[0]} · Pessoa 2: {pontos[1]}</p>
      {!passou ? <form onSubmit={e => { e.preventDefault(); if (palavra.trim()) setPassou(true); }}><label className="campo">Pessoa {vez % 2 + 1}, digite uma palavra sem mostrar<input type="password" autoComplete="off" value={palavra} maxLength={24} onChange={e => setPalavra(e.target.value)} /></label><button className="principal" disabled={!palavra.trim()}>Pronto, passar o aparelho</button></form>
        : <form onSubmit={e => { e.preventDefault(); if (leu.trim()) setFeito(true); }}><p>Pessoa {leitor + 1}, o que está escrito?</p><Sinal montado={tracar("gregg", { palavra: palavra.trim() }).montado} /><input className="digitar" aria-label="Sua leitura" autoComplete="off" value={leu} disabled={feito} onChange={e => setLeu(e.target.value)} />{!feito && <button className="principal" disabled={!leu.trim()}>Conferir</button>}</form>}
      {feito && <><p className="centro" role="status"><strong>{certo ? "Acertou!" : `Era “${palavra}”.`}</strong></p><button className="principal" onClick={proxima}>Trocar os papéis</button></>}
    </main>
  );
}

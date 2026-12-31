import { useMemo, useState } from "react";
import { tracar } from "../motor/index.js";
import { frasesGregg } from "../motor/gregg.js";
import Sinal from "../Sinal.jsx";
import { Topo, Ouvir } from "../Casca.jsx";
import { paraSvg, baixar, baixarPng, copiar } from "../compartilhar.js";
import Abas from "./Abas.jsx";
import { somIncerto } from "../fonetica/pronuncia.js";


function Palavra({ palavra, abrev }) {
  // palavras de 5 letras ou mais abreviam (dentro de frase também); as curtas e os sinais soltos (números, pontuação, iniciais) seguem pelo motor
  const item = useMemo(() => abrev && /^[\p{Ll}\s]*\p{Ll}{5}[\p{Ll}\s]*$/u.test(palavra) ? { palavra, abrev } : { palavra }, [palavra, abrev]);
  const t = useMemo(() => tracar("gregg", item), [item]);
  const incertas = useMemo(() => item.abrev ? [] : palavra.split(/\s+/).map(somIncerto).filter(Boolean), [item, palavra]);
  return (
    <figure className="cartao-sinal">
      <Sinal montado={t.montado} />
      <figcaption>
        <strong>{palavra}</strong> <Ouvir palavra={palavra} />
        <span>{t.rotulos.join(" · ")}</span>
        {t.avisos.map(a => <small key={a} className="selo">{a}</small>)}
        {incertas.map(s => <small key={s.aberto}>Som do {s.letra} não conferido. Escreva “{s.aberto}” (aberto) ou “{s.fechado}” (fechado).</small>)}
      </figcaption>
    </figure>
  );
}

const MODELOS = [["Nome", "Ana Maria"], ["Iniciais", "A. M."], ["Recado", "chego às 8 horas"], ["Número", "340 reais"], ["Endereço", "rua das Flores"], ["Trava-língua", "o rato roeu a roupa"]];

export default function Escrever({ inicial }) {
  const [texto, setTexto] = useState(inicial ?? "casa de pedra");
  const [abrev, setAbrev] = useState(0), [msg, setMsg] = useState(""); // abrev: 0 = escreve inteira; 1 a 3 = quantas consoantes ficam
  // palavras que formam frase saem num traço só
  const palavras = frasesGregg(texto).slice(0, 40);
  const svg = () => paraSvg(palavras);
  return (
    <main className="larga">
      <Topo titulo="Escrever" />
      <Abas atual="#/escrever" />
      <label className="campo">Texto
        <textarea value={texto} onChange={e => setTexto(e.target.value)} maxLength={300} rows={2} autoComplete="off" />
      </label>
      <div className="corrida modelos">{MODELOS.map(([n, t]) => <button key={n} onClick={() => setTexto(t)}>{n}</button>)}</div>
      <div className="grade">{palavras.map((p, i) => <Palavra key={`${i}-${p}-${abrev}`} palavra={p} abrev={abrev} />)}</div>
      <div className="acoes">
        <button onClick={() => baixarPng(svg(), "taquigrafia.png")}>Baixar imagem</button>
        <button onClick={() => baixar(new Blob([svg()], { type: "image/svg+xml" }), "taquigrafia.svg")}>Baixar SVG</button>
        <button onClick={async () => setMsg(await copiar(`${location.href.split("#")[0]}#/leitura/livre/${encodeURIComponent(texto)}`))}>Copiar link secreto</button>
      </div>
      <p role="status">{msg || "O link abre o texto só em Gregg, para outra pessoa decifrar. O texto vai dentro do link."}</p>
      <label className="campo">Abreviar palavras longas
        <select value={abrev} onChange={e => setAbrev(Number(e.target.value))}>
          <option value={0}>Não abreviar</option>
          <option value={1}>1 consoante</option>
          <option value={2}>2 consoantes</option>
          <option value={3}>3 consoantes</option>
        </select>
      </label>
      {abrev > 0 && <p>Sem vogais, só as primeiras consoantes. Se a forma ficar igual à de outra palavra que você usa, passe para mais uma consoante.</p>}
      <p>O app escreve pelo som. Use acento para marcar e/o aberto (é, ó) ou fechado (ê, ô). Pontuação: . ? , ( ) - e travessão (--); Enter fecha o parágrafo.</p>
    </main>
  );
}

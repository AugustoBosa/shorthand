import { useMemo, useState } from "react";
import { nivelDe, vocabDe } from "../nivel.js";
import { conteudo } from "../variantes.js";
import { traduzir, compr } from "../motor/leitura.js";
import { useAoVivo } from "../aoVivo.js";
import { tracar } from "../motor/index.js";
import { usePref } from "../prefs.js";
import Quadro from "../Quadro.jsx";
import { Mini } from "../Partes.jsx";
import { Desenho } from "../Sinal.jsx";
import { Topo } from "../Casca.jsx";
import Abas from "./Abas.jsx";

// escrita livre: a pessoa escreve e o app traduz enquanto ela escreve; cada palavra aceita entra no texto
export default function Treino({ progresso }) {
  const [tudo, setTudo] = usePref("tudo", false), [tracos, setTracos] = useState([]), [texto, setTexto] = useState([]);
  const nivel = nivelDe(progresso, tudo);
  const vocab = useMemo(() => vocabDe([...new Set([...nivel.palavras, ...(tudo ? conteudo.temas.flatMap(t => t.palavras.split(" ")).filter(w => /^\p{Ll}+$/u.test(w)) : [])])], nivel.cap), [nivel, tudo]);
  const r = useAoVivo(tracos, ts => { const u = ts.filter(t => t.length > 1 || compr(t) === 0); return u.length ? traduzir(u, vocab) : null; }, { cada: 320 });
  const aceitar = palavra => { setTexto(t => [...t, palavra]); setTracos([]); };
  const [p1, ...outras] = r?.palavras ?? [], certa = p1 && p1.custo < 1.1;
  return (
    <main>
      <Topo titulo="Escrever" />
      <Abas atual="#/treino" />
      <p>Escreva uma palavra: a tradução aparece enquanto você traça.</p>
      <div className="traducao" role="status">
        {!tracos.length ? <span className="fraco">{texto.length ? "Próxima palavra" : "A tradução aparece aqui"}</span>
          : p1 ? <><strong className={certa ? "" : "fraco"}>{p1.palavra}</strong>{!certa && <small>talvez</small>}</> : <span className="fraco">{r ? "Ainda sem palavra parecida" : "Lendo…"}</span>}
      </div>
      <Quadro tracos={tracos} aoMudar={setTracos} guia />
      <div className="lendo" aria-label="Sinais lidos">{r?.sinais.length ? <><small>Sinais</small>{r.sinais.map((s, i) => <span key={i} title={s.rotulo}><Mini nome={s.rotulo} /><small>{s.rotulo.replace(/ \(.*/, "")}</small></span>)}</> : <small>Escreva mais ou menos do tamanho das linhas.</small>}</div>
      <div className="acoes">
        <button className="principal" disabled={!p1} onClick={() => aceitar(p1.palavra)}>{p1 ? `Usar “${p1.palavra}”` : "Usar a palavra"}</button>
        <button disabled={!tracos.length} onClick={() => setTracos(t => t.slice(0, -1))}>Desfazer</button>
        <button disabled={!tracos.length} onClick={() => setTracos([])}>Limpar</button>
      </div>
      {outras.length > 0 && <><p>Ou seria uma destas?</p><div className="corrida">{outras.map(o => <button key={o.palavra} onClick={() => aceitar(o.palavra)}><Desenho montado={tracar("gregg", o.item).montado} k={0.4} bola={null} pauta={false} /><small>{o.palavra}</small></button>)}</div></>}
      {texto.length > 0 && <section className="cartao"><h2>Seu texto</h2><p className="transcrito">{texto.join(" ")}</p><div className="acoes"><button onClick={() => setTexto(t => t.slice(0, -1))}>Tirar a última</button><a className="botao" href={`#/leitura/livre/${encodeURIComponent(texto.join(" "))}`}>Ler em Gregg</a></div></section>}
      <label className="marcar"><input type="checkbox" checked={tudo} onChange={e => setTudo(e.target.checked)} /> Procurar com todos os sinais, não só os que já estudei</label>
      <p>O app conhece {vocab.length} palavras neste nível. Uma palavra fora da lista aparece só como sinais.</p>
    </main>
  );
}

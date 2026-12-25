import { useMemo } from "react";
import { GRUPOS, colherDe } from "../praticas.js";
import { nivelDe } from "../nivel.js";
import { estado } from "../curso.js";
import { usePref } from "../prefs.js";
import { Gregg, Topo } from "../Casca.jsx";

export default function Praticar({ progresso }) {
  const [tudo, setTudo] = usePref("tudo", false), n = useMemo(() => nivelDe(progresso, tudo), [progresso, tudo]), m = n.modulo;
  const semMaterial = useMemo(() => new Set(GRUPOS.flatMap(g => g.praticas).filter(p => p.gera && !colherDe(p.gera, n, 1).length).map(p => p.id)), [n]);
  return (
    <main className="larga">
      <Topo titulo="Praticar" />
      <p>{tudo ? "Usando todos os sinais e regras." : estado(progresso, m.id).concluido ? `Usando o que você viu até ${m.id}, ${m.titulo}.` : "Você ainda está no começo: os treinos usam só os primeiros sinais (K, G, R, L, N, M, T, D e as vogais A, E, I)."}</p>
      <label className="marcar"><input type="checkbox" checked={tudo} onChange={e => setTudo(e.target.checked)} /> Usar todos os sinais (já conheço o Gregg)</label>
      <div className="acoes"><a className="botao principal" href="#/dia">Treino do dia</a><a className="botao" href="#/pratica/relampago">Rápido, 2 minutos</a><a className="botao" href="#/erros">Meus erros</a></div>
      {GRUPOS.map(g => (
        <section key={g.id} className="grupo">
          <h2><Gregg palavra={g.gregg} />{g.nome}</h2>
          <ul className="treinos">{g.praticas.map(p => <li key={p.id}><a href={p.rota ?? `#/pratica/${p.id}`}><strong>{p.nome}</strong><span>{p.texto}</span>{semMaterial.has(p.id) && <small>Abre mais à frente no curso.</small>}</a></li>)}</ul>
        </section>
      ))}
      <section className="grupo">
        <h2><Gregg palavra="mais" />Mais</h2>
        <ul className="treinos">
          <li><a href="#/vocabulario"><strong>Vocabulário por tema</strong><span>Comida, trabalho, nomes, cidades e outros.</span></a></li>
          <li><a href="#/novas"><strong>Palavras novas</strong><span>Só palavras que ainda não apareceram para você.</span></a></li>
          <li><a href="#/imprimir"><strong>Folhas para imprimir</strong><span>Caligrafia, cartões e ditado.</span></a></li>
          <li><a href="#/dupla"><strong>Em dupla</strong><span>Um escreve, o outro decifra.</span></a></li>
        </ul>
      </section>
    </main>
  );
}

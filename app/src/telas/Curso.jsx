import { useEffect, useRef } from "react";
import { curso, estado, estadoUnidade, moduloLiberado, unidadeLiberada, unidadeFeita, proximoPasso } from "../curso.js";
import { Topo } from "../Casca.jsx";
import { paradasDepois } from "../progressao.js";
import { acharPratica } from "../praticas.js";
import { Fragment } from "react";

export default function Curso({ progresso }) {
  const prox = proximoPasso(progresso), aberta = useRef(null);
  useEffect(() => { aberta.current?.scrollIntoView({ block: "start" }); }, []);
  return (
    <main>
      <Topo titulo={curso.nome}><a className="placar" href="#/historico">Histórico</a></Topo>
      <p>Uma ideia por módulo. Entre os módulos, as paradas ★ usam o que você já viu. Cada unidade abre depois do desafio da anterior.</p>
      {curso.unidades.map((u, iu) => {
        const feitos = u.modulos.filter(m => estado(progresso, m.id).concluido).length, livre = unidadeLiberada(progresso, iu), atual = prox.unidade === u.id, desafio = estadoUnidade(progresso, u.id).desafio;
        return (
          <details key={u.id} ref={atual && iu > 0 ? aberta : null} className={`unidade${livre ? "" : " fechada"}`} open={atual}>
            <summary>
              <span className="unidade-id">{u.fonetica ? "Sons" : u.id}</span>
              <span className="unidade-nome">{u.nome.replace(/^Unidade [IVXLC]+\s*[·:—-]\s*/, "")}{u.opcional && <small className="selo">opcional</small>}{u.adicional && <small className="selo">fora do livro</small>}</span>
              <small>{desafio ? "completa" : `${feitos} de ${u.modulos.length}`}</small>
              <progress value={feitos} max={u.modulos.length} aria-hidden="true" />
            </summary>
            <p>{u.guia}</p>
            <ol className="modulos">
              {u.modulos.map((m, j) => {
                const e = estado(progresso, m.id), pode = livre && moduloLiberado(u, progresso, j), cor = e.concluido ? "feito" : pode ? "aberto" : "";
                const dentro = <><i className={cor} aria-hidden="true">{e.concluido ? "✓" : j + 1}</i><span>{m.titulo}</span></>;
                return <Fragment key={m.id}><li>{pode ? <a href={`#/modulo/${m.id}`} aria-label={`${m.id}, ${m.titulo}${e.concluido ? ", feito" : ""}`}>{dentro}</a> : <span className="trancado" aria-label={`${m.titulo}, ainda fechado`}>{dentro}</span>}</li>
                  {paradasDepois(m.id).map(x => { const t = acharPratica(x.treino), feita = estado(progresso, x.id).concluido, abre = livre && e.concluido, d = <><i className={feita ? "feito" : abre ? "aberto" : ""} aria-hidden="true">{feita ? "✓" : "★"}</i><span>{t.nome}<small>{t.texto}</small></span></>; return <li key={x.id} className="parada">{abre ? <a href={`#/parada/${x.id}`}>{d}</a> : <span className="trancado">{d}</span>}</li>; })}</Fragment>;
              })}
            </ol>
            <div className="acoes">
              {unidadeFeita(u, progresso) && <a className={`botao${desafio ? "" : " principal"}`} href={`#/curso-desafio/${u.id}`}>{desafio ? "Refazer o desafio" : "Desafio da unidade"}</a>}
              {!unidadeFeita(u, progresso) && !desafio && <a className="botao" href={`#/nivelamento/${u.id}`}>Já sei isto: fazer o teste e pular</a>}
            </div>
          </details>
        );
      })}
      <h2>Material do curso</h2>
      <p>Para repetir ou usar com as suas próprias palavras.</p>
      <ul className="lista">{[["#/leitura", "Textos e o seu próprio texto"], ["#/vocabulario", "Vocabulário e a sua lista"], ["#/ditado", "Ditado no papel"], ["#/imprimir", "Folhas para imprimir"], ["#/dupla", "Em dupla"], ["#/escrita", "Tudo o que você escreveu"]].map(([h, n]) => <li key={h}><a href={h}><span>{n}</span></a></li>)}</ul>
    </main>
  );
}

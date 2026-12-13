import { curso, estado, estadoUnidade, moduloLiberado, unidadeLiberada, unidadeFeita } from "../curso.js";
import { confusoes, fracos } from "../historico.js";
import { SONS, rotulo } from "../fonetica/sons.js";

import Fon from "../Fon.jsx";

const nomeDe = x => (Object.hasOwn(SONS, x) ? rotulo(x) : x);

export default function Curso({ progresso, eventos }) {
  const [conf] = confusoes(eventos), fr = fracos(eventos);
  return (
    <main>
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>{curso.nome}</h1><a href="#/historico">Histórico</a></header>
      <p className="aviso">Curso completo: sons, Gregg do livro (Unidades I a XVII) e material adicional nosso (abreviaturas). Uma unidade abre quando você faz o desafio da anterior.</p>
      {conf && <a className="cartao" href={`#/reforco/${conf.par[0]}/${conf.par[1]}`}><h2>Reforço sugerido</h2><p>Você trocou <Fon>{nomeDe(conf.par[0])}</Fon> e <Fon>{nomeDe(conf.par[1])}</Fon> {conf.vezes} vezes. Treine só esse par.</p></a>}
      {fr.length > 0 && <a className="botao principal" href="#/praticar">Praticar meus erros ({fr.length})</a>}
      {curso.unidades.map((u, iu) => (
        <section key={u.id} className="secao">
          <h2>{u.nome}{u.opcional && <small className="selo"> opcional</small>}{u.adicional && <small className="selo"> fora do livro</small>}</h2>
          <p className="guia-secao">{u.guia}</p>
          {u.fonetica && <a className="link" href={`#/nivelamento/${u.id}`}>Teste de nivelamento: pule o que já sabe</a>}
          <ol className="mapa">
            {u.modulos.map((m, j) => {
              const e = estado(progresso, m.id), livre = unidadeLiberada(progresso, iu) && moduloLiberado(u, progresso, j);
              return (
                <li key={m.id} className={e.concluido ? "concluida" : livre ? "disponivel" : "bloqueada"}>
                  {livre ? <a href={`#/modulo/${m.id}`}>{e.concluido ? "✓" : "▶"}<span>{m.id} · {m.titulo}</span></a>
                    : <div>🔒<span>{m.id} · {m.titulo}</span></div>}
                </li>
              );
            })}
          </ol>
          {unidadeFeita(u, progresso) && <a className="botao" href={`#/curso-desafio/${u.id}`}>{estadoUnidade(progresso, u.id).desafio ? "Refazer o desafio ✓" : "Desafio da unidade"}</a>}
        </section>
      ))}
    </main>
  );
}

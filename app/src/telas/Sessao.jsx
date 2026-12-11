import { useState } from "react";
import { montarSessao } from "../sessao.js";
import { registrarResposta, concluirLicao } from "../progresso.js";
import Ler from "../exercicios/Ler.jsx";
import Papel from "../exercicios/Papel.jsx";
import Tela from "../exercicios/Tela.jsx";
import Montar from "../exercicios/Montar.jsx";
import { usePref } from "../prefs.js";
import CartaoSinal from "../CartaoSinal.jsx";

export default function Sessao({ trilha, licao, indice, criar, progresso, atualizar, aoTerminar }) {
  const [questoes] = useState(() => (criar ? criar() : montarSessao(trilha, indice)));
  const [k, setK] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [cartao, setCartao] = useState(0);
  const [movimento, setMovimento] = usePref("movimento", false);
  const q = questoes[k];

  function responder(acertou) {
    const p = registrarResposta(progresso, { palavra: q.item.palavra, sistema: trilha.id, acertou });
    const n = acertos + (acertou ? 1 : 0);
    if (k + 1 < questoes.length) {
      atualizar(p);
      setAcertos(n);
      setK(k + 1);
      return;
    }
    const { progresso: final, xpGanho } = concluirLicao(p, licao.id, n);
    atualizar(final);
    aoTerminar({ trilhaId: trilha.id, titulo: licao.titulo, acertos: n, total: questoes.length, xpGanho });
  }

  if (!q) return (
    <main className="sessao">
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>{licao.titulo}</h1></header>
      <p>Nada para revisar hoje. Volte amanhã.</p>
    </main>
  );
  const novos = licao.sinaisNovos;
  if (cartao < novos.length) {
    const ultimo = cartao === novos.length - 1;
    return (
      <main className="sessao">
        <header className="topo">
          <a href={`#/trilha/${trilha.id}`} aria-label="Sair da lição">✕</a>
          <span>Sinal novo {cartao + 1} de {novos.length}</span>
        </header>
        <p>{licao.regra}</p>
        <CartaoSinal key={novos[cartao]} sistema={trilha.id} nome={novos[cartao]} />
        <footer className="retorno">
          <button className="principal" onClick={() => setCartao(cartao + 1)}>{ultimo ? "Começar" : "Próximo"}</button>
        </footer>
      </main>
    );
  }

  // em movimento não dá para desenhar: tela e papel viram montar
  const tipo = movimento && q.pecas ? "montar" : q.tipo === "montar" && !q.pecas ? "papel" : q.tipo;
  const Exercicio = { ler: Ler, tela: Tela, papel: Papel, montar: Montar }[tipo];
  return (
    <main className="sessao">
      <header className="topo">
        <a href={`#/trilha/${trilha.id}`} aria-label="Sair da lição">✕</a>
        <progress value={k} max={questoes.length} aria-label={`Questão ${k + 1} de ${questoes.length}`} />
      </header>
      <details className="regra" open={k === 0}>
        <summary>{licao.titulo}</summary>
        <p>{licao.regra}</p>
      </details>
      <label className="marcar"><input type="checkbox" checked={movimento} onChange={e => setMovimento(e.target.checked)} /> Estou em movimento (sem desenhar)</label>
      <Exercicio key={`${k}-${tipo}`} questao={q} sistema={trilha.id} aoResponder={responder} palavras={questoes.map(x => x.item)} />
    </main>
  );
}

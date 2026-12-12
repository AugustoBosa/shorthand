import { useState } from "react";
import { montarSessao, revisaveis } from "../sessao.js";
import { registrarResposta, registrarSinais, concluirLicao, pendentes } from "../progresso.js";
import { tracar } from "../motor/index.js";
import Ler from "../exercicios/Ler.jsx";
import Papel from "../exercicios/Papel.jsx";
import Tela from "../exercicios/Tela.jsx";
import Montar from "../exercicios/Montar.jsx";
import Reconhecer from "../exercicios/Reconhecer.jsx";
import Regra from "../exercicios/Regra.jsx";
import Parear from "../exercicios/Parear.jsx";
import Contornar from "../exercicios/Contornar.jsx";
import Completar from "../exercicios/Completar.jsx";
import Digitar from "../exercicios/Digitar.jsx";
import { usePref } from "../prefs.js";
import CartaoSinal from "../CartaoSinal.jsx";

export default function Sessao({ trilha, licao, indice, nivel = 1, criar, progresso, atualizar, aoTerminar }) {
  // antigas: palavras de lições anteriores que já pedem revisão; uma entra no meio da lição
  const [questoes, setQuestoes] = useState(() => (criar ? criar() : montarSessao(trilha, indice, Math.random, 12, revisaveis(trilha, pendentes(progresso, trilha.id)), nivel)));
  const [total] = useState(questoes.length); // sem as repetições dos erros
  const [k, setK] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [cartao, setCartao] = useState(0);
  const [movimento, setMovimento] = usePref("movimento", false);
  const q = questoes[k];

  // a 1ª tentativa vale para o progresso; o erro volta no fim da lição, sem contar de novo
  function responder(acertou) {
    const primeira = !q.repeticao;
    let p = primeira && q.item ? registrarResposta(progresso, { palavra: q.item.palavra, sistema: trilha.id, acertou }) : progresso;
    // sinais: a questão de sinal conta nos dois sentidos; acertar uma palavra só soma (errar não culpa cada sinal)
    const sinais = q.sinais ?? (q.sinal ? [q.sinal] : []);
    if (primeira && sinais.length) p = registrarSinais(p, sinais, trilha.id, acertou);
    else if (primeira && q.item && acertou) p = registrarSinais(p, tracar(trilha.id, q.item).rotulos, trilha.id, true);
    const n = acertos + (primeira && acertou ? 1 : 0);
    const fila = !acertou && primeira ? [...questoes, { ...q, repeticao: true, novos: undefined }] : questoes;
    if (k + 1 < fila.length) {
      atualizar(p);
      setQuestoes(fila);
      setAcertos(n);
      setCartao(0);
      setK(k + 1);
      return;
    }
    const { progresso: final, xpGanho } = concluirLicao(p, licao.id, n, undefined, nivel);
    atualizar(final);
    aoTerminar({ trilhaId: trilha.id, titulo: licao.titulo, acertos: n, total, xpGanho });
  }

  if (!q) return (
    <main className="sessao">
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>{licao.titulo}</h1></header>
      <p>Nada para revisar hoje. Volte amanhã.</p>
    </main>
  );
  const novos = q.novos ?? [];
  if (cartao < novos.length) {
    const ultimo = cartao === novos.length - 1;
    return (
      <main className="sessao">
        <header className="topo">
          <a href={`#/trilha/${trilha.id}`} aria-label="Sair da lição">✕</a>
          <span>{q.etapas > 1 && `Etapa ${q.etapa} de ${q.etapas} · `}Sinal novo {cartao + 1} de {novos.length}</span>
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
  // contornar também precisa desenhar: em movimento vira "qual sinal é este?"
  const tipo = q.tipo === "contornar" ? (movimento ? "sinal" : "contornar") : ["sinal", "regra", "parear", "completar", "digitar"].includes(q.tipo) ? q.tipo : movimento && q.pecas ? "montar" : q.tipo === "montar" && !q.pecas ? "papel" : q.tipo;
  const Exercicio = { ler: Ler, tela: Tela, papel: Papel, montar: Montar, sinal: Reconhecer, regra: Regra, parear: Parear, contornar: Contornar, completar: Completar, digitar: Digitar }[tipo];
  return (
    <main className="sessao">
      <header className="topo">
        <a href={`#/trilha/${trilha.id}`} aria-label="Sair da lição">✕</a>
        <progress value={k} max={questoes.length} aria-label={`Questão ${k + 1} de ${questoes.length}`} />
        {q.revisao && <span>Revisão</span>}
        {q.repeticao && <span>Tente de novo</span>}
      </header>
      <details className="regra" open={k === 0}>
        <summary>{licao.titulo}{nivel > 1 ? ` · nível ${nivel}` : ""}</summary>
        <p>{licao.regra}</p>
      </details>
      <label className="marcar"><input type="checkbox" checked={movimento} onChange={e => setMovimento(e.target.checked)} /> Estou em movimento (sem desenhar)</label>
      <Exercicio key={`${k}-${tipo}`} questao={q} sistema={trilha.id} aoResponder={responder} palavras={questoes.map(x => x.item).filter(Boolean)} />
    </main>
  );
}

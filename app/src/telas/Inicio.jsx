import { useMemo } from "react";
import { sequenciaAtual, metaDe, xpHoje, hoje, pendentesSinais } from "../progresso.js";
import { proximoPasso } from "../curso.js";
import { confusoes, fracos } from "../historico.js";
import { errosDeHoje } from "../praticas.js";
import { conteudo } from "../variantes.js";
import { SONS, rotulo } from "../fonetica/sons.js";
import { Gregg } from "../Casca.jsx";
import Fon from "../Fon.jsx";

const nomeDe = x => (Object.hasOwn(SONS, x) ? rotulo(x) : x);
const diaDoAno = () => Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
export function missoes(eventos, dia = new Date().toDateString()) {
  const h = eventos.filter(e => new Date(e.ts).toDateString() === dia && e.tentativa === 1), n = f => h.filter(f).length;
  return [
    { nome: "Escreva 5 palavras no quadro", feito: n(e => e.tipo === "tela"), meta: 5, href: "#/pratica/guia-some" },
    { nome: "Faça o treino do dia", feito: Math.min(1, n(e => e.modulo === "dia")), meta: 1, href: "#/dia" },
    { nome: "Acerte 10 leituras", feito: n(e => e.certo && ["ler", "digitar", "opcao"].includes(e.tipo)), meta: 10, href: "#/pratica/sprint" },
  ];
}

export default function Inicio({ progresso, eventos }) {
  const prox = useMemo(() => proximoPasso(progresso), [progresso]);
  const [conf] = confusoes(eventos), fr = fracos(eventos), errei = errosDeHoje(eventos, new Date().toDateString()), ms = missoes(eventos);
  const comuns = conteudo.temas[0].palavras.split(" ").filter(w => w.length > 3), palavra = comuns[diaDoAno() % comuns.length], texto = conteudo.textos[diaDoAno() % conteudo.textos.length];
  const xp = xpHoje(progresso), meta = metaDe(progresso), dias = sequenciaAtual(progresso);
  const vencidos = pendentesSinais(progresso, "gregg").slice(0, 5), parou = progresso.sequencia.ultimoDia ? Math.round((new Date(hoje()) - new Date(progresso.sequencia.ultimoDia)) / 864e5) : 0;
  return (
    <main>
      <header className="topo">
        <h1>Taquigrafia</h1>
        <a className="placar" href="#/progresso">{dias} {dias === 1 ? "dia" : "dias"} · {progresso.xp} XP</a>
      </header>
      <section className="bloco">
        <div className="folha">
          <Gregg key={palavra} palavra={palavra} className="gregg grande" animado />
          <p>{palavra}</p>
        </div>
        <div className="folha-pe">
          <p>{prox.motivo}</p>
          <h2>{prox.titulo}</h2>
          <a className="botao principal" href={prox.href}>{prox.acao}</a>
        </div>
      </section>
      <p className="meta" role="status">
        <progress value={Math.min(xp, meta)} max={meta} aria-label="Meta de hoje" />
        <span>{xp >= meta ? "Meta de hoje batida" : `${xp} de ${meta} XP hoje`}{(progresso.protecoes ?? 0) > 0 && ` · ${progresso.protecoes} ${progresso.protecoes === 1 ? "proteção" : "proteções"} da sequência`}</span>
      </p>
      {parou >= 4 && <p>Faz {parou} dias. Comece leve: <a href="#/aquecer">aquecimento</a> e depois os <a href="#/erros">seus erros</a>.</p>}
      <h2>Para hoje</h2>
      <ul className="lista">
        {ms.map(m => <li key={m.nome}><a href={m.href} className={m.feito >= m.meta ? "feita" : ""}><span>{m.nome}</span><small>{m.feito >= m.meta ? "feito" : `${m.feito} de ${m.meta}`}</small></a></li>)}
        <li><a href="#/quebra-cabeca" className={progresso.quebra === hoje() ? "feita" : ""}><span>Quebra-cabeça do dia</span><small>{progresso.quebra === hoje() ? "feito" : "1 jogo"}</small></a></li>
        <li><a href={`#/leitura/${texto.id}`}><span>Texto do dia: {texto.titulo}</span><small>{texto.tipo}</small></a></li>
      </ul>
      {(conf || fr.length > 0 || errei.length > 0 || vencidos.length > 0) && <>
        <h2>Para rever</h2>
        <ul className="lista">
          {conf && <li><a href={`#/reforco/${conf.par[0]}/${conf.par[1]}`}><span>Você troca <Fon>{nomeDe(conf.par[0])}</Fon> e <Fon>{nomeDe(conf.par[1])}</Fon></span><small>{conf.vezes} vezes</small></a></li>}
          {fr.length > 0 && <li><a href="#/erros"><span>Sinais e sons fracos: <Fon>{fr.slice(0, 4).map(nomeDe).join(", ")}</Fon></span><small>{fr.length}</small></a></li>}
          {vencidos.length > 0 && <li><a href={`#/foco/${encodeURIComponent(vencidos[0])}`}><span>Hora de rever: {vencidos.join(", ")}</span><small>revisão</small></a></li>}
          {errei.length > 0 && <li><a href={`#/lista/${encodeURIComponent(errei.slice(-10).join(","))}`}><span>Palavras que você errou hoje</span><small>{errei.length}</small></a></li>}
        </ul>
      </>}
    </main>
  );
}

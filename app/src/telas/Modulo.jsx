import { useMemo, useRef, useState } from "react";
import Rodada from "./Rodada.jsx";
import CartaoSom from "../CartaoSom.jsx";
import CartaoSinal from "../CartaoSinal.jsx";
import Fon from "../Fon.jsx";
import Elipse from "../Elipse.jsx";
import Sinal from "../Sinal.jsx";
import { Ouvir } from "../Casca.jsx";
import { tracar } from "../motor/index.js";
import { dizer } from "../dizer.js";
import Apontar from "../Apontar.jsx";
import { estado, marcarModulo, limiteMs } from "../curso.js";
import { exemplosDe, montarModulo, passoMeta, META, taxa } from "../modulo.js";
import { fracos } from "../historico.js";
import { concluirLicao, pendentesSinais } from "../progresso.js";
import { embaralhar } from "../util.js";

const NOME = { ver: "Ver", distinguir: "Distinguir", aplicar: "Aplicar", ritmo: "Ritmo", montar: "Montar", escrever: "Escrever", usar: "Usar" };

function Guia({ modulo, aoFechar, primeira }) {
  return (
    <main className="sessao">
      <header className="topo"><a href="#/curso" aria-label="Sair">✕</a><h1>{modulo.titulo}</h1></header>
      {modulo.guia.textos.map(t => (
        <section key={t.titulo} className="guia-texto">
          <h2>{t.titulo}</h2>
          <p><Fon>{t.texto}</Fon></p>
          {t.figura === "elipse" && <Elipse />}
          {t.palavra && <p className="palavra">{t.palavra} {t.sons && <small>→ <Fon>{t.sons}</Fon></small>} <button className="leve" aria-label={`Ouvir ${t.palavra}`} onClick={() => dizer(t.palavra)}>🔊</button></p>}
        </section>
      ))}
      {(modulo.sinais ?? modulo.par ?? []).map(s => <CartaoSinal key={s} sistema="gregg" nome={s} />)}
      {(modulo.sons ?? []).length > 0 && <CartaoSom sons={modulo.sons} />}
      {modulo.tipo !== "som" && exemplosDe(modulo).map(it => (
        <figure key={it.palavra} className="cartao-sinal"><Sinal montado={tracar("gregg", it).montado} /><figcaption><strong>{it.palavra}</strong> <Ouvir palavra={it.palavra} /><span>toque para ver o traço de novo</span></figcaption></figure>
      ))}
      <Apontar onde={{ modulo: modulo.id, passo: "guia" }} />
      <footer className="retorno"><button className="principal" onClick={aoFechar}>{primeira ? "Começar" : "Voltar aos exercícios"}</button>{primeira && <a className="botao leve" href={`#/pular/${modulo.id}`}>Já sei isto: fazer só o teste</a>}</footer>
    </main>
  );
}

export default function Modulo({ achado, progresso, atualizar, eventos, anotar, aoTerminar }) {
  const { unidade, modulo, indice } = achado;
  const primeira = !estado(progresso, modulo.id).guiaVista;
  const [guia, setGuia] = useState(primeira);
  const [comecou, setComecou] = useState(!primeira); // a Rodada só monta depois do guia inicial
  const remontar = useRef(false); // guia aberto por erros: a Rodada nova só começa a contar ao fechar
  const [viuGuia, setViuGuia] = useState(primeira);
  const [p, setP] = useState(1); // índice em passos (0 = guia)
  const [refazer, setRefazer] = useState(null); // itens errados do passo de meta
  const [rodada, setRodada] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [metaTaxa, setMetaTaxa] = useState(null);
  const [aviso, setAviso] = useState("");
  const [sessao] = useState(() => `${modulo.id}-${Date.now()}`);
  // reforço: o que a pessoa erra e o que está vencido na revisão espaçada
  const reforco = useMemo(() => [...new Set([...fracos(eventos), ...pendentesSinais(progresso, modulo.tipo === "som" ? "som" : "gregg")])], []); // eslint-disable-line react-hooks/exhaustive-deps
  // o módulo é montado uma vez: nenhuma pergunta se repete entre os passos, e passo sem material sai
  const plano = useMemo(() => montarModulo(modulo, { reforco, limiteMs: limiteMs(indice) }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const passos = plano.passos, meta = passoMeta(modulo);
  const passo = passos[p];
  const questoes = refazer ?? plano.questoes[passo];

  function fecharGuia() {
    if (primeira) atualizar(ant => marcarModulo(ant, modulo.id, { guiaVista: true }));
    setGuia(false);
    setComecou(true);
    if (remontar.current) { remontar.current = false; setRodada(x => x + 1); }
  }
  function terminouPasso(res) {
    const t = taxa(res), soma = acertos + res.filter(r => r.certo).length;
    setAcertos(soma);
    if (passo === meta && !refazer) setMetaTaxa(t);
    if (res.filter(r => !r.certo && !r.q.reforco).length >= 3) { setGuia(true); setViuGuia(true); remontar.current = true; } // muitos erros: a explicação volta
    // passo de meta abaixo de 80%: refaz só os itens errados, uma vez, antes de seguir
    if (passo === meta && !refazer && t < META) {
      setRefazer(res.filter(r => !r.certo).map(r => ({ ...r.q, repeticao: false, refazer: true })));
      setRodada(x => x + 1);
      setAviso(`Você acertou ${Math.round(t * 100)}%. A meta é 80%: refaça os itens que errou.`);
      return;
    }
    setRefazer(null);
    setAviso("");
    if (p + 1 < passos.length) { setP(p + 1); setRodada(x => x + 1); return; }
    // atualização por função: a última resposta (registrada pelo App no mesmo instante) não se perde
    atualizar(ant => concluirLicao(marcarModulo(ant, modulo.id, { concluido: true, meta: metaTaxa }), null, soma).progresso);
    aoTerminar({ sessao, titulo: `${modulo.id} · ${modulo.titulo}`, cabecalho: "Módulo concluído", modulo: true, acertos: soma, total: "", xpGanho: 10 + soma, voltar: "#/curso" });
  }

  return (
    <>
      {guia && <Guia modulo={modulo} primeira={primeira} aoFechar={fecharGuia} />}
      {comecou && !(guia && remontar.current) && (
        <div hidden={guia}>
          <Rodada key={`${p}-${rodada}`} questoes={questoes} sair="#/curso" pausada={guia} onde={{ modulo: modulo.id, passo }}
            titulo={<p className="passo"><strong>{modulo.titulo}</strong> · passo {p} de {passos.length - 1}: {NOME[passo]} {aviso && <span className="aviso">{aviso}</span>} <button className="rever" onClick={() => { setGuia(true); setViuGuia(true); }}>rever explicação</button></p>}
            aoResponder={anotar({ sessao, unidade: unidade.id, modulo: modulo.id, passo, viuGuia })}
            facil={p > 1 ? () => embaralhar(plano.questoes[passos[p - 1]])[0] ?? null : null}
            aoTerminar={terminouPasso} />
        </div>
      )}
    </>
  );
}

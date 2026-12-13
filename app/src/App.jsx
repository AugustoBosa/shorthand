import { useEffect, useState } from "react";
import { trilhas, acharLicao } from "./trilhas/index.js";
import { carregar, salvar, registrarSinais, concluirLicao, liberada, pendentes, pendentesSinais, nivelLiberado, nivelDe } from "./progresso.js";
import { montarRevisao, montarDesafio } from "./sessao.js";
import { secoesDe } from "./telas/Mapa.jsx";
const faixaDaSecao = (trilha, n) => { const sec = n === undefined ? null : secoesDe(trilha)[Number(n)]; return sec ? [sec.licoes[0][1], sec.licoes.at(-1)[1]] : null; };
import Inicio from "./telas/Inicio.jsx";
import Mapa from "./telas/Mapa.jsx";
import Sessao from "./telas/Sessao.jsx";
import Fim from "./telas/Fim.jsx";
import Perfil from "./telas/Perfil.jsx";
import Sinais from "./telas/Sinais.jsx";
import Escrever from "./telas/Escrever.jsx";
import Treino from "./telas/Treino.jsx";
import Ditado from "./telas/Ditado.jsx";
import Curso from "./telas/Curso.jsx";
import Modulo from "./telas/Modulo.jsx";
import Rodada from "./telas/Rodada.jsx";
import Historico from "./telas/Historico.jsx";
import { curso, SINAIS_DO_CURSO, acharModulo, moduloLiberado, unidadeLiberada, marcarModulo, marcarUnidade, limiteMs, unidadeFeita } from "./curso.js";
import { montarDesafioUnidade, montarNivelamento, montarReforco, montarPraticar, taxa, META } from "./modulo.js";
import { SONS, rotulo } from "./fonetica/sons.js";
import { eventoDe, fracos, gravar, listar } from "./historico.js";

const decod = s => { try { return decodeURIComponent(s); } catch { return s; } }; // sons com acento podem vir codificados no hash
const valido = x => Object.hasOwn(SONS, x) || SINAIS_DO_CURSO.has(x);
const nomeDe = x => (Object.hasOwn(SONS, x) ? rotulo(x) : x);
const rota = () => location.hash.replace(/^#\/?/, "").split("/").map(decod);

// questões e sessão nascem uma vez por montagem (App re-renderiza a cada resposta)
function RodadaRota({ montar, titulo, ctx, aoAcabar, anotar, atualizar, fim }) {
  const [questoes] = useState(montar);
  const [sessao] = useState(() => `${ctx.modulo ?? ctx.unidade}-${Date.now()}`);
  return (
    <Rodada questoes={questoes} sair="#/curso" titulo={<p className="passo"><strong>{titulo}</strong></p>}
      aoResponder={anotar({ sessao, passo: null, viuGuia: false, ...ctx })}
      aoTerminar={res => { const n = res.filter(x => x.certo).length;
        atualizar(ant => concluirLicao(aoAcabar(ant, res), null, n).progresso);
        fim({ titulo, cabecalho: `${Math.round(taxa(res) * 100)}% de acertos`, acertos: n, total: res.length, xpGanho: 10 + n, voltar: "#/curso" }); }} />
  );
}

export default function App() {
  const [[tela, id, nv], setRota] = useState(rota);
  const [progresso, setProgresso] = useState(() => carregar());
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    const mudou = () => { setRota(rota()); scrollTo(0, 0); };
    addEventListener("hashchange", mudou);
    return () => removeEventListener("hashchange", mudou);
  }, []);

  // por função: várias atualizações no mesmo instante (resposta + fim do passo) não se sobrescrevem
  const atualizar = f => setProgresso(ant => { const p = typeof f === "function" ? f(ant) : f; salvar(p); return p; });
  const [eventos, setEventos] = useState([]);
  const [carregado, setCarregado] = useState(false);
  useEffect(() => { listar().then(setEventos).catch(() => {}).finally(() => setCarregado(true)); }, []);
  // cada resposta vira um evento no histórico; as de som também contam na revisão espaçada dos sons
  const anotar = ctx => (q, r) => {
    const e = eventoDe(q, r, { ...ctx, modulo: ctx.modulo ?? q.modulo ?? null }); // no nivelamento o módulo vem na questão
    setEventos(l => [...l, e]);
    gravar(e).catch(() => {});
    if (r.tentativa === 1 && q.tipo === "som") atualizar(ant => registrarSinais(ant, r.certo ? [...q.sons, ...(q.bonus ?? [])] : q.sons, "som", r.certo));
  };
  const fim = r => { setResultado(r); location.hash = "#/fim"; };
  const rodadaDo = (montar, titulo, ctx, aoAcabar) => (
    <RodadaRota key={location.hash} {...{ montar, titulo, ctx, aoAcabar, anotar, atualizar, fim }} />
  );

  if (tela === "trilha" && trilhas[id]) return <Mapa trilha={trilhas[id]} progresso={progresso} />;
  if (tela === "licao") {
    const achado = acharLicao(id);
    const nivel = Math.min(3, Math.max(1, Number(nv) || 1));
    if (achado && liberada(achado.trilha, progresso, achado.indice) && nivel <= nivelLiberado(progresso, id)) {
      return <Sessao key={`${id}-${nivel}`} {...achado} nivel={nivel} progresso={progresso} atualizar={atualizar}
        aoTerminar={r => { setResultado(r); location.hash = "#/fim"; }} />;
    }
  }
  if (tela === "revisao" && trilhas[id]) {
    const trilha = trilhas[id];
    return <Sessao key={`revisao-${id}`} trilha={trilha} progresso={progresso} atualizar={atualizar}
      licao={{ id: null, titulo: `Revisão: ${trilha.nome}`, regra: "Palavras que estão na hora de rever.", sinaisNovos: [] }}
      criar={() => montarRevisao(trilha, pendentes(progresso, id), Math.random, 10, pendentesSinais(progresso, id), pendentesSinais(progresso, "som"))}
      aoTerminar={r => { setResultado({ ...r, cabecalho: "Revisão concluída!" }); location.hash = "#/fim"; }} />;
  }
  if (tela === "desafio" && trilhas[id]) {
    const trilha = trilhas[id], sec = secoesDe(trilha)[Number(nv)];
    if (sec && sec.licoes.every(([l]) => nivelDe(progresso.licoes[l.id]) >= 1)) {
      const [de, ate] = [sec.licoes[0][1], sec.licoes.at(-1)[1]];
      return <Sessao key={`desafio-${id}-${nv}`} trilha={trilha} progresso={progresso} atualizar={atualizar}
        licao={{ id: null, titulo: `Desafio: ${sec.nome}`, regra: "Palavras de toda a seção, misturadas.", sinaisNovos: [] }}
        criar={() => montarDesafio(trilha, de, ate)}
        aoTerminar={r => { setResultado({ ...r, cabecalho: "Desafio concluído!" }); location.hash = "#/fim"; }} />;
    }
  }
  if (tela === "ditado" && trilhas[id]) return <Ditado key={`ditado-${id}-${nv ?? ""}`} faixa={faixaDaSecao(trilhas[id], nv)} trilha={trilhas[id]} progresso={progresso} atualizar={atualizar}
    aoTerminar={r => { setResultado(r); location.hash = "#/fim"; }} />;
  if (tela === "curso") return <Curso progresso={progresso} eventos={eventos} />;
  if (tela === "historico") return <Historico eventos={eventos} setEventos={setEventos} />;
  if (tela === "modulo") {
    const a = acharModulo(id);
    if (a && unidadeLiberada(progresso, a.iu) && moduloLiberado(a.unidade, progresso, a.j))
      return <Modulo key={id} achado={a} progresso={progresso} atualizar={atualizar} eventos={eventos} anotar={anotar} aoTerminar={fim} />;
  }
  const unidade = curso.unidades.find(u => u.id === id);
  if (tela === "curso-desafio" && unidade && unidadeFeita(unidade, progresso)) {
    const indice = curso.unidades.slice(0, curso.unidades.indexOf(unidade) + 1).flatMap(u => u.modulos).length - 1;
    return rodadaDo(() => montarDesafioUnidade(unidade, { limiteMs: limiteMs(indice) }), `Desafio: ${unidade.nome}`, { unidade: unidade.id, modulo: null, passo: "desafio" },
      (p, res) => (taxa(res) >= META ? marcarUnidade(p, unidade.id, { desafio: true }) : p));
  }
  if (tela === "nivelamento" && unidade) {
    return rodadaDo(() => montarNivelamento(unidade), `Nivelamento: ${unidade.nome}`, { unidade: unidade.id, modulo: null, passo: "nivelamento" },
      (p, res) => unidade.modulos.filter(m => { const r = res.filter(x => x.q.modulo === m.id); return r.length && r.every(x => x.certo); })
        .reduce((acc, m) => marcarModulo(acc, m.id, { concluido: true, guiaVista: true, nivelamento: true }), p));
  }
  if (tela === "reforco" && valido(id) && valido(nv)) return rodadaDo(() => montarReforco([id, nv]), `Reforço: ${nomeDe(id)} × ${nomeDe(nv)}`, { unidade: null, modulo: "reforco", passo: "reforco" }, p => p);
  if (tela === "praticar") return !carregado ? null : rodadaDo(() => montarPraticar(fracos(eventos)), "Praticar meus erros", { unidade: null, modulo: "praticar", passo: "praticar" }, p => p);
  if (tela === "fim" && resultado) return <Fim resultado={resultado} progresso={progresso} />;
  if (tela === "perfil") return <Perfil progresso={progresso} atualizar={atualizar} />;
  if (tela === "sinais" && trilhas[id]) return <Sinais sistema={id} progresso={progresso} />;
  if (tela === "escrever") return <Escrever />;
  if (tela === "treino") return <Treino progresso={progresso} />;
  return <Inicio progresso={progresso} />;
}

import { useEffect, useRef, useState } from "react";
import { carregar, salvar, registrarSinais, registrarEscrita, concluirLicao, hoje } from "./progresso.js";
import Casca from "./Casca.jsx";
import Portal from "./telas/Portal.jsx";
import Sons from "./telas/Sons.jsx";
import Inicio from "./telas/Inicio.jsx";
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
import Escrita from "./telas/Escrita.jsx";
import Postal from "./telas/Postal.jsx";
import Leitura from "./telas/Leitura.jsx";
import Aquecer from "./telas/Aquecer.jsx";
import Vocabulario from "./telas/Vocabulario.jsx";
import Imprimir from "./telas/Imprimir.jsx";
import Dupla from "./telas/Dupla.jsx";
import Notas from "./telas/Notas.jsx";
import { curso, SINAIS_DO_CURSO, acharModulo, estado, moduloLiberado, unidadeLiberada, marcarModulo, marcarUnidade, limiteMs, unidadeFeita } from "./curso.js";
import { montarDesafioUnidade, montarNivelamento, montarReforco, montarPasso, passoMeta, taxa, META } from "./modulo.js";
import { PARADAS } from "./progressao.js";
import { acharPratica, montarPratica, seguir, montarDoDia, montarQuebraCabeca, montarErros, montarFoco, colherDe } from "./praticas.js";
import { nivelDe, nivelEm } from "./nivel.js";
import { SONS, rotulo } from "./fonetica/sons.js";
import { eventoDe, fracos, gravar, listar, porConceito } from "./historico.js";
import { lerPref } from "./prefs.js";

const decod = s => { try { return decodeURIComponent(s); } catch { return s; } }; // sons com acento podem vir codificados no hash
const valido = x => Object.hasOwn(SONS, x) || SINAIS_DO_CURSO.has(x);
const nomeDe = x => (Object.hasOwn(SONS, x) ? rotulo(x) : x);
const rota = () => location.hash.replace(/^#\/?/, "").split("/").map(decod);
// palavras de uma lista que veio pelo link: só letras, até 60
const daLista = s => [...new Set((s ?? "").toLowerCase().split(",").map(w => w.trim()).filter(w => /^\p{Ll}{1,24}$/u.test(w)))].slice(0, 60);

// questões e sessão nascem uma vez por montagem (App re-renderiza a cada resposta)
function RodadaRota({ montar, titulo, ctx, aoAcabar = p => p, anotar, atualizar, fim, voltar = "#/curso", opcoes, parada }) {
  const [questoes] = useState(montar), [denovo] = useState(location.hash), erros = useRef(new Map());
  const [sessao] = useState(() => `${ctx.modulo ?? ctx.unidade}-${Date.now()}`);
  const responder = anotar({ sessao, passo: null, viuGuia: false, ...ctx });
  return (
    <Rodada questoes={questoes} sair={voltar} onde={{ modulo: ctx.modulo, passo: ctx.passo }} titulo={<p className="passo"><strong>{titulo}</strong></p>} {...opcoes}
      aoResponder={(q, r) => { r.partes?.forEach(p => { if (!p.ok) erros.current.set(p.s, p.m ?? "saiu diferente"); }); responder(q, r); }}
      aoTerminar={res => { const n = res.filter(x => x.certo).length;
        atualizar(ant => concluirLicao(aoAcabar(ant, res), null, n).progresso);
        fim({ titulo, sessao, modulo: parada, cabecalho: !res.length ? "Até a próxima" : opcoes?.tempo ? `${n} ${n === 1 ? "acerto" : "acertos"} em ${opcoes.tempo} s` : opcoes?.robo ? (n >= 10 ? "Você venceu o robô" : `O robô venceu: 10 a ${n}`) : opcoes?.prova ? (taxa(res) >= META ? "Módulo pulado" : "Ainda não: o teste pede 80%") : opcoes?.semErro ? `${n} sem errar` : `${Math.round(taxa(res) * 100)}% de acertos`, acertos: n, total: res.length, xpGanho: 10 + n, voltar, denovo, rever: [...erros.current].slice(0, 4).map(([s, m]) => ({ s, m })) }); }} />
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
  // cada resposta vira um evento no histórico e conta na revisão espaçada: sons, e cada sinal reconhecido ou escrito
  const anotar = ctx => (q, r) => {
    const e = eventoDe(q, r, { ...ctx, modulo: ctx.modulo ?? q.modulo ?? null }); // no nivelamento o módulo vem na questão
    setEventos(l => [...l, e]);
    gravar(e).catch(() => {});
    if (r.tentativa !== 1) return;
    if (q.tipo === "som") return atualizar(ant => registrarSinais(ant, r.certo ? [...q.sons, ...(q.bonus ?? [])] : q.sons, "som", r.certo));
    const l = porConceito(e).filter(([s]) => SINAIS_DO_CURSO.has(s)), ruins = new Set(l.filter(([, ok]) => !ok).map(([s]) => s));
    if (l.length) atualizar(ant => registrarSinais(registrarSinais(ant, l.map(([s]) => s).filter(s => !ruins.has(s)), "gregg", true), [...ruins], "gregg", false));
  };
  const fim = r => { setResultado(r); location.hash = "#/fim"; };
  const rodada = props => <RodadaRota key={location.hash} {...{ anotar, atualizar, fim }} {...props} />;
  const casca = (atual, dentro) => <Casca atual={atual}>{dentro}</Casca>;
  const nivel = () => nivelDe(progresso, lerPref("tudo", false));
  const treino = (modulo, titulo, montar, mais) => rodada({ montar, titulo, voltar: "#/hoje", ctx: { unidade: null, modulo, passo: "pratica" }, ...mais });

  // telas próprias (texto, ditado…): abrem soltas, pelo Material do curso, ou dentro de uma parada
  const telaPropria = (t, x, aoTerminar) => ({
    ditado: () => <Ditado key={location.hash} progresso={progresso} eventos={eventos} atualizar={atualizar} aoTerminar={aoTerminar} />,
    leitura: () => <Leitura key={location.hash} id={x} texto={nv} progresso={progresso} atualizar={atualizar} />,
    aquecer: () => <Aquecer />, vocabulario: () => <Vocabulario id={x} progresso={progresso} />, imprimir: () => <Imprimir progresso={progresso} />, dupla: () => <Dupla />, postal: () => <Postal />,
  })[t]?.();

  if (tela === "modulo") {
    const a = acharModulo(id);
    if (a && unidadeLiberada(progresso, a.iu) && moduloLiberado(a.unidade, progresso, a.j))
      return <Modulo key={id} achado={a} progresso={progresso} atualizar={atualizar} eventos={eventos} anotar={anotar} aoTerminar={fim} />;
  }
  const unidade = curso.unidades.find(u => u.id === id);
  if (tela === "curso-desafio" && unidade && unidadeFeita(unidade, progresso)) {
    const indice = curso.unidades.slice(0, curso.unidades.indexOf(unidade) + 1).flatMap(u => u.modulos).length - 1;
    return rodada({ montar: () => montarDesafioUnidade(unidade, { limiteMs: limiteMs(indice) }), titulo: `Desafio: ${unidade.nome}`, ctx: { unidade: unidade.id, modulo: null, passo: "desafio" },
      aoAcabar: (p, res) => (taxa(res) >= META ? marcarUnidade(p, unidade.id, { desafio: true }) : p) });
  }
  if (tela === "nivelamento" && unidade) {
    // passou no teste (80%): a unidade inteira conta como feita. Senão, só os módulos em que acertou tudo
    return rodada({ montar: () => montarNivelamento(unidade), titulo: `Teste: ${unidade.nome}`, ctx: { unidade: unidade.id, modulo: null, passo: "nivelamento" },
      aoAcabar: (p, res) => {
        const passou = !unidade.opcional && taxa(res) >= META, feito = { concluido: true, guiaVista: true, nivelamento: true };
        const q = unidade.modulos.filter(m => { const r = res.filter(x => x.q.modulo === m.id); return passou || (r.length > 0 && r.every(x => x.certo)); }).reduce((acc, m) => marcarModulo(acc, m.id, feito), p);
        return passou ? marcarUnidade(q, unidade.id, { desafio: true }) : q;
      } });
  }
  if (tela === "reforco" && valido(id) && valido(nv)) return rodada({ montar: () => montarReforco([id, nv]), titulo: `${nomeDe(id)} e ${nomeDe(nv)}`, voltar: "#/hoje", ctx: { unidade: null, modulo: "reforco", passo: "reforco" } });
  if (tela === "erros") return !carregado ? null : rodada({ montar: () => montarErros(fracos(eventos), nivel()), titulo: "Meus erros", voltar: "#/hoje", ctx: { unidade: null, modulo: "praticar", passo: "praticar" } });
  if (tela === "foco" && SINAIS_DO_CURSO.has(id)) return treino("foco", `Só o ${id}`, () => montarFoco(id, nivel()));
  // palavras que nunca apareceram para a pessoa: mede se a regra passou para palavra nova
  if (tela === "novas") return !carregado ? null : treino("novas", "Palavras que você nunca viu", () => { const n = nivel(), v = new Set(eventos.map(e => e.palavra)); return colherDe(["digitar", "tela", "ler"], { ...n, palavras: n.palavras.filter(w => !v.has(w)) }, 8); });
  const pular = tela === "pular" && acharModulo(id);
  if (pular && unidadeLiberada(progresso, pular.iu) && moduloLiberado(pular.unidade, progresso, pular.j)) return rodada({ montar: () => montarPasso(pular.modulo, passoMeta(pular.modulo)), titulo: `Teste: ${pular.modulo.titulo}`, ctx: { unidade: pular.unidade.id, modulo: pular.modulo.id, passo: "nivelamento" }, opcoes: { prova: true },
    aoAcabar: (p, res) => (res.length && taxa(res) >= META ? marcarModulo(p, pular.modulo.id, { concluido: true, guiaVista: true, nivelamento: true }) : p) });
  if (tela === "dia") return treino("dia", "Treino do dia", () => montarDoDia(nivel(), hoje()), { voltar: "#/hoje" });
  if (tela === "quebra-cabeca") return treino("quebra", "Quebra-cabeça do dia", () => montarQuebraCabeca(hoje()), { voltar: "#/hoje", aoAcabar: p => ({ ...p, quebra: hoje() }) });
  // parada do curso: treino inteiro com o que foi ensinado até ali. As telas próprias levam a faixa com "Concluir"
  const parada = tela === "parada" && PARADAS.find(x => x.id === id), pr = parada && acharPratica(parada.treino), aP = parada && acharModulo(parada.depois);
  const fecha = (p, res = []) => marcarModulo(pr.mede ? registrarEscrita(p, res.filter(r => r.certo).length) : p, parada.id, { concluido: true });
  if (parada && unidadeLiberada(progresso, aP.iu) && estado(progresso, parada.depois).concluido) {
    if (pr.gera) return pr.novas || pr.antes ? (carregado ? rodadaDaParada() : null) : rodadaDaParada();
    const depois = () => { atualizar(ant => fecha(ant)); location.hash = seguir(fecha(progresso)).href; };
    const [t2, id2] = pr.rota.slice(2).split("/");
    return casca("#/curso", <><div className="faixa-parada"><span>Parada: {pr.nome}</span><button onClick={depois}>Concluir e seguir</button></div>{telaPropria(t2, id2, r => { atualizar(ant => fecha(ant)); fim({ ...r, modulo: true }); })}</>);
  }
  function rodadaDaParada() { return rodada({ montar: () => montarPratica(pr, nivelEm(parada.depois), Math.random, eventos), titulo: pr.nome, parada: true, ctx: { unidade: aP.unidade.id, modulo: parada.id, passo: "parada" }, opcoes: { tempo: pr.tempo, semErro: pr.semErro, zen: pr.zen, robo: pr.robo }, aoAcabar: fecha }); }
  if (tela === "lista" && daLista(id).length) return treino("lista", "Sua lista de palavras", () => { const n = nivel(), l = daLista(id); return colherDe(["ler", "tela", "digitar", "montar", "flash"], { ...n, palavras: l }, Math.min(12, l.length * 3)); }, { voltar: "#/vocabulario" });

  if (tela === "fim" && resultado) return <Fim resultado={{ ...resultado, depois: resultado.modulo ? seguir(progresso) : null, escritas: eventos.filter(e => e.sessao === resultado.sessao && e.tipo === "tela" && e.palavra && Array.isArray(e.dada?.[0]?.[0])).slice(-4) }} progresso={progresso} />;
  const propria = telaPropria(tela, id, fim);
  if (propria) return casca(tela === "postal" ? "#/escrever" : "#/curso", propria);
  if (tela === "escrita") return casca(null, <Escrita eventos={eventos} />);
  if (["curso", "modulo", "curso-desafio", "praticar", "pratica", "parada"].includes(tela)) return casca("#/curso", <Curso progresso={progresso} />);
  if (tela === "historico") return casca(null, <Historico eventos={eventos} setEventos={setEventos} />);
  if (tela === "notas") return casca(null, <Notas />);
  if (tela === "progresso" || tela === "perfil") return casca(null, <Perfil progresso={progresso} atualizar={atualizar} eventos={eventos} />);
  if (tela === "sinais") return casca("#/sinais", <Sinais sistema="gregg" progresso={progresso} aba={id} />);
  if (tela === "escrever") return casca("#/escrever", <Escrever inicial={id} />);
  if (tela === "treino") return casca("#/escrever", <Treino progresso={progresso} />);
  if (tela === "hoje") return casca("#/hoje", <Inicio progresso={progresso} eventos={eventos} />);
  if (tela === "sons") return <Sons />;
  return <Portal progresso={progresso} />;
}

import { useMemo, useState } from "react";
import { exportar, importar, vazio, hoje, sequenciaAtual, METAS, metaDe, definirMeta, segundaDe, melhorVelocidade, semanasDeDitado, xpHoje } from "../progresso.js";
import { trocas, reacoes, nivelDeLeitura } from "../historico.js";
import { curso, estadoUnidade } from "../curso.js";
import { baixar, baixarPng } from "../compartilhar.js";
import { usePref, aplicarAparencia } from "../prefs.js";
import { Topo } from "../Casca.jsx";
import { humorDe } from "../humor.js";

const nome = s => s.replace(/ \(som de ch\)/, "");
export const conquistas = (p, ev) => {
  const certas = ev.filter(e => e.certo && e.tentativa === 1), escritas = certas.filter(e => e.tipo === "tela").length, un = curso.unidades.filter(u => estadoUnidade(p, u.id).desafio).length;
  return [["Primeira palavra escrita", escritas, 1], ["50 palavras escritas", escritas, 50], ["100 acertos", certas.length, 100], ["1.000 acertos", certas.length, 1000], ["7 dias seguidos", p.sequencia.dias, 7], ["30 dias seguidos", p.sequencia.dias, 30], ["Primeira unidade", un, 1], ["10 unidades", un, 10], ["Ditado a 20 por minuto", melhorVelocidade(p, "gregg"), 20], ["5 textos lidos", new Set((p.leituras ?? []).filter(l => l.certo).map(l => l.id)).size, 5]];
};

// o quanto se praticou em cada dia das últimas 8 semanas, com uma nota curta por dia
function Diario({ eventos }) {
  const [nota, setNota] = useState(() => { try { return localStorage.getItem(`taquigrafia:diario:${hoje()}`) ?? ""; } catch { return ""; } });
  const antiga = useMemo(() => { try { return Object.keys(localStorage).filter(k => k.startsWith("taquigrafia:diario:") && k.slice(19) < hoje() && localStorage.getItem(k)).sort().slice(-1).map(k => [k.slice(19), localStorage.getItem(k)])[0]; } catch { return null; } }, []);
  const por = useMemo(() => { const m = {}; for (const e of eventos) { const d = hoje(new Date(e.ts)); m[d] = (m[d] ?? 0) + 1; } return m; }, [eventos]);
  const dias = Array.from({ length: 56 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 55 + i); return hoje(d); });
  // tempo praticado: soma do tempo das respostas, sem contar mais de 2 minutos parado numa questão
  const min = useMemo(() => { const m = {}; for (const e of eventos) { const d = hoje(new Date(e.ts)); m[d] = (m[d] ?? 0) + Math.min(e.tempoMs ?? 0, 120000) / 60000; } return m; }, [eventos]);
  const ultimos = dias.filter(d => por[d]).slice(-7).reverse();
  return <>
    <div className="calendario" role="img" aria-label={`${dias.filter(d => por[d]).length} dias com prática nas últimas 8 semanas`}>{dias.map(d => <i key={d} title={`${d.split("-").reverse().join("/")}: ${por[d] ?? 0} respostas`} data-n={!por[d] ? 0 : por[d] < 15 ? 1 : por[d] < 40 ? 2 : 3} />)}</div>
    {ultimos.length > 0 && <table className="semanas"><caption>Últimos dias de treino</caption><thead><tr><th>Dia</th><th>Tempo</th><th>Achou</th></tr></thead><tbody>{ultimos.map(d => <tr key={d}><td>{d.slice(8)}/{d.slice(5, 7)}</td><td>{min[d] < 1 ? "menos de 1 min" : `${Math.round(min[d])} min`}</td><td>{humorDe(d) ?? "–"}</td></tr>)}</tbody></table>}
    <label className="campo">Nota de hoje<textarea rows={2} maxLength={300} value={nota} placeholder="O que ficou fácil? O que ainda trava?" onChange={e => { setNota(e.target.value); try { localStorage.setItem(`taquigrafia:diario:${hoje()}`, e.target.value); } catch { /* sem armazenamento */ } }} /></label>
    {antiga && <p>Nota de {antiga[0].split("-").reverse().join("/")}: <a href={`#/leitura/livre/${encodeURIComponent(antiga[1])}`}>reler em Gregg</a></p>}
  </>;
}
// as metas da semana contam de segunda a domingo
export function semana(eventos, p) {
  const ini = segundaDe(hoje()), ev = eventos.filter(e => hoje(new Date(e.ts)) >= ini && e.tentativa === 1);
  return [["Praticar em 4 dias", new Set(ev.map(e => hoje(new Date(e.ts)))).size, 4], ["Acertar 100 questões", ev.filter(e => e.certo).length, 100], ["Escrever 30 palavras", ev.filter(e => e.tipo === "tela").length, 30], ["Ler 2 textos", (p.leituras ?? []).filter(l => l.data >= ini).length, 2]];
}
const FAIXAS = [10, 20, 30, 40, 60, 80, 100];

export default function Perfil({ progresso, atualizar, eventos }) {
  const [msg, setMsg] = useState("");
  const [tema, setTema] = usePref("tema", "auto"), [traco, setTraco] = usePref("traco", "normal"), [quieto, setQuieto] = usePref("parado", false), [sons, setSons] = usePref("sons", false), [vibrar, setVibrar] = usePref("vibrar", false), [certeza, setCerteza] = usePref("certeza", false), [movimento, setMovimento] = usePref("movimento", false), [narrar, setNarrar] = usePref("narrar", false);
  const ts = useMemo(() => trocas(eventos).slice(0, 8), [eventos]), rs = useMemo(() => reacoes(eventos), [eventos]), lentos = rs.filter(r => r.n >= 2).slice(0, 8), teto = lentos[0]?.ms ?? 1;
  const curva = useMemo(() => { const m = {}; for (const e of eventos) if (e.tentativa === 1) { const d = hoje(new Date(e.ts)); m[d] = m[d] ?? [d, 0, 0]; m[d][2]++; if (e.certo) m[d][1]++; } return Object.values(m).sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-10); }, [eventos]);
  const nivelLer = useMemo(() => nivelDeLeitura(eventos), [eventos]);
  const comCerteza = eventos.filter(e => e.certeza === true), leituras = (progresso.leituras ?? []).slice(-8), ppm = melhorVelocidade(progresso, "gregg");
  const causas = Object.entries(eventos.reduce((m, e) => (e.causa ? { ...m, [e.causa]: (m[e.causa] ?? 0) + 1 } : m), {})).sort((a, b) => b[1] - a[1]);
  async function abrir(ev) {
    const arquivo = ev.target.files[0];
    ev.target.value = "";
    if (!arquivo) return;
    try { atualizar(importar(await arquivo.text())); setMsg("Progresso importado."); } catch { setMsg("Arquivo inválido: nada foi alterado."); }
  }
  function zerar() {
    if (!confirm("Apagar todo o progresso deste navegador? Isso não pode ser desfeito.")) return;
    atualizar(vazio());
    setMsg("Progresso apagado.");
  }
  // resumo para guardar ou mandar a alguém: só números, sem nome
  const resumo = () => baixarPng(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="320" font-family="sans-serif"><rect width="600" height="320" fill="#f7fbf5"/><path d="M300 0v320" stroke="#cf3f4f" opacity=".4"/><g fill="#16243b"><text x="40" y="70" font-size="34" font-weight="700">Taquigrafia</text><text x="40" y="140" font-size="26">${sequenciaAtual(progresso)} dias seguidos</text><text x="40" y="185" font-size="26">${progresso.xp} XP</text><text x="40" y="230" font-size="26">${curso.unidades.filter(u => estadoUnidade(progresso, u.id).desafio).length} de ${curso.unidades.length} unidades</text><text x="40" y="275" font-size="26">${ppm ? `${ppm} palavras por minuto` : "aprendendo Gregg"}</text></g></svg>`, "meu-progresso.png");
  const Marca = ({ v, set, children }) => <label className="marcar"><input type="checkbox" checked={v} onChange={e => set(e.target.checked)} /> {children}</label>;
  return (
    <main>
      <Topo titulo="Seu progresso" volta="#/hoje"><a className="placar" href="#/historico">Histórico</a></Topo>
      <ul className="numeros">
        <li><strong>{sequenciaAtual(progresso)}</strong> {sequenciaAtual(progresso) === 1 ? "dia seguido" : "dias seguidos"}</li>
        <li><strong>{xpHoje(progresso)}</strong> XP hoje</li>
        <li><strong>{progresso.xp}</strong> XP no total</li>
      </ul>
      <Diario eventos={eventos} />
      <h2>Esta semana</h2>
      <ul className="conquistas">{semana(eventos, progresso).map(([n, v, m]) => <li key={n} className={v >= m ? "feita" : ""}><span>{n}</span><small>{v >= m ? "feita" : `${v} de ${m}`}</small></li>)}</ul>
      {curva.length > 1 && <><h2>Acertos por dia</h2><ul className="barras">{curva.map(([d, c, n]) => <li key={d}><span>{d.slice(8)}/{d.slice(5, 7)}</span><i style={{ width: `${100 * c / n}%` }} /><small>{Math.round(100 * c / n)}%</small></li>)}</ul></>}
      {nivelLer && <p>Nível de leitura: <strong>{nivelLer}</strong>. Começa em 1.000 e sobe mais quando você acerta palavras longas.</p>}
      <h2>Sinais que você troca</h2>
      {ts.length ? <ul className="lista">{ts.map(t => <li key={t.de + t.para}><a href={`#/foco/${encodeURIComponent(t.de)}`}><span>{nome(t.de)} saiu como {nome(t.para)}</span><small>{t.n} {t.n === 1 ? "vez" : "vezes"}</small></a></li>)}</ul> : <p>Nada ainda. As trocas aparecem aqui quando você escreve no quadro ou reconhece sinais.</p>}
      {causas.length > 0 && <p>O que mais confunde você: {causas.slice(0, 3).map(([c, n]) => `${c} (${n})`).join(", ")}.</p>}
      {comCerteza.length >= 5 && <p>Quando você diz que tem certeza, acerta {Math.round(100 * comCerteza.filter(e => e.certo).length / comCerteza.length)}%.</p>}
      {lentos.length > 0 && <><h2>Tempo para reconhecer</h2><ul className="barras">{lentos.map(r => <li key={r.s}><span>{nome(r.s)}</span><i style={{ width: `${100 * r.ms / teto}%` }} /><small>{(r.ms / 1000).toFixed(1).replace(".", ",")} s</small></li>)}</ul></>}
      <h2>Sua letra</h2>
      <p><a href="#/escrita">Ver a linha do tempo e a galeria do que você escreveu</a></p>
      <h2>Velocidade</h2>
      {!(progresso.ditados ?? []).length && !leituras.length ? <p>Faça um <a href="#/ditado">ditado</a> ou leia um <a href="#/leitura">texto</a> para medir. No curso eles aparecem nas paradas.</p> : <>
        <p>{ppm ? `Ditado: ${ppm} palavras por minuto com 80% ou mais de acertos.` : "Ditado: ainda sem um com 80% de acertos."}{` Próxima meta: ${FAIXAS.find(f => f > ppm) ?? ppm + 20} por minuto.`}{leituras.length > 0 && ` Leitura: ${leituras.at(-1).ppm} palavras por minuto na última.`}</p>
        {leituras.length > 1 && <ul className="barras">{leituras.map((l, i) => <li key={i}><span>{l.data.slice(8)}/{l.data.slice(5, 7)}</span><i style={{ width: `${100 * l.ppm / Math.max(...leituras.map(x => x.ppm))}%` }} /><small>{l.ppm}</small></li>)}</ul>}
        {(progresso.ditados ?? []).length > 0 && <table className="semanas"><caption>Ditados por semana (começa na segunda)</caption><thead><tr><th>Semana de</th><th>Ditados</th><th>Melhor ritmo</th></tr></thead>
          <tbody>{semanasDeDitado(progresso, "gregg").slice(0, 8).map(w => <tr key={w.semana}><td>{w.semana.split("-").reverse().join("/")}</td><td>{w.ditados}</td><td>{w.melhor ? `${w.melhor} por minuto` : "abaixo de 80%"}</td></tr>)}</tbody></table>}
      </>}
      {(progresso.escritas ?? []).length > 0 && <><p>Escrita: {progresso.escritas.at(-1).ppm} palavras certas em um minuto na última vez. Melhor: {Math.max(...progresso.escritas.map(x => x.ppm))}.</p></>}
      <h2>Conquistas</h2>
      <ul className="conquistas">{conquistas(progresso, eventos).map(([n, v, m]) => <li key={n} className={v >= m ? "feita" : ""}><span>{n}</span><small>{v >= m ? "feita" : `${v} de ${m}`}</small></li>)}</ul>

      <h2 id="ajustes">Ajustes</h2>
      <p>Meta por dia</p>
      <div className="escolhas" role="group" aria-label="Meta diária de XP">{METAS.map(m => <button key={m} aria-pressed={m === metaDe(progresso)} className={m === metaDe(progresso) ? "escolhida" : ""} onClick={() => atualizar(p => definirMeta(p, m))}>{m} XP</button>)}</div>
      <p>A cada 7 dias seguidos você ganha uma proteção, que cobre um dia sem estudar. Você tem {progresso.protecoes ?? 0}.</p>
      <label className="campo">Aparência<select value={tema} onChange={e => { setTema(e.target.value); aplicarAparencia(); }}><option value="auto">Igual ao aparelho</option><option value="claro">Clara</option><option value="escuro">Escura</option><option value="contraste">Alto contraste</option></select></label>
      <label className="campo">Traço dos sinais<select value={traco} onChange={e => { setTraco(e.target.value); aplicarAparencia(); }}><option value="normal">Normal</option><option value="grosso">Mais grosso</option></select></label>
      <Marca v={quieto} set={setQuieto}>Sem animações</Marca>
      <Marca v={sons} set={setSons}>Som ao acertar e errar</Marca>
      <Marca v={vibrar} set={setVibrar}>Vibrar ao acertar e errar</Marca>
      <Marca v={narrar} set={setNarrar}>Ler as perguntas em voz alta</Marca>
      <Marca v={certeza} set={setCerteza}>Perguntar se tenho certeza antes de conferir</Marca>
      <Marca v={movimento} set={setMovimento}>Estou em movimento: trocar desenho por toque</Marca>
      <p>No teclado: 1 a 9 escolhem a opção; Enter confere e continua.</p>
      <h2>Seus dados</h2>
      <p><a href="#/notas">Log de correções</a>: os erros do app que você apontou, para baixar e mandar para análise.</p>
      <p>O progresso fica só neste navegador. Para usar em outro aparelho, exporte aqui e importe lá.</p>
      <div className="acoes">
        <button onClick={resumo}>Baixar resumo em imagem</button>
        <button onClick={() => baixar(new Blob([exportar(progresso)], { type: "application/json" }), `taquigrafia-progresso-${hoje()}.json`)}>Exportar progresso</button>
        <label className="botao">Importar progresso<input type="file" accept="application/json,.json" onChange={abrir} hidden /></label>
        <button className="perigo" onClick={zerar}>Apagar progresso</button>
      </div>
      <p role="status">{msg}</p>
    </main>
  );
}

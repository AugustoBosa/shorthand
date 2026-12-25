import { useEffect, useMemo, useState } from "react";
import { registrarDitado, concluirLicao } from "../progresso.js";
import { vocabulario } from "../curso.js";
import { embaralhar } from "../util.js";
import { tracar } from "../motor/index.js";
import Sinal from "../Sinal.jsx";
import { Ouvir } from "../Casca.jsx";
import { dizer, fala } from "../dizer.js";
import { conteudo } from "../variantes.js";
import { itemDe, nivelDe } from "../nivel.js";
import { lerPref } from "../prefs.js";

const VELOCIDADES = [10, 20, 30, 40, 60, 80]; // palavras por minuto

function Conferir({ sistema, item, marcado, aoMarcar }) {
  const montado = useMemo(() => tracar(sistema, item).montado, [sistema, item]);
  return (
    <figure className="cartao-sinal">
      <Sinal montado={montado} />
      <figcaption>
        <strong>{item.palavra}</strong> <Ouvir palavra={item.palavra} />
        <label className="marcar"><input type="checkbox" checked={marcado} onChange={e => aoMarcar(e.target.checked)} /> Acertei</label>
      </figcaption>
    </figure>
  );
}

export default function Ditado({ progresso, eventos = [], atualizar, aoTerminar }) {
  const [fonte, setFonte] = useState("curso");
  const itens = useMemo(() => {
    if (fonte === "curso") return embaralhar(vocabulario(progresso)).slice(0, 10);
    const { cap } = nivelDe(progresso, lerPref("tudo", false)), ws = fonte === "erros" ? [...new Set(eventos.filter(e => !e.certo && /^\p{L}+$/u.test(e.palavra ?? "")).map(e => e.palavra))].slice(-30) : conteudo.temas.find(t => t.id === fonte).palavras.split(" ");
    return embaralhar(ws).slice(0, 10).map(w => itemDe(w, cap));
  }, [fonte]); // eslint-disable-line react-hooks/exhaustive-deps
  const [ppm, setPpm] = useState(10), [cresce, setCresce] = useState(false);
  const [fase, setFase] = useState("config"); // config → ditando → conferir
  const [i, setI] = useState(0);
  const [certos, setCertos] = useState({});

  // crescente: cada palavra vem um pouco mais rápido, até 50% acima do ritmo escolhido
  const ritmo = k => (cresce ? ppm * (1 + k / itens.length / 2) : ppm);

  useEffect(() => {
    if (fase !== "ditando") return;
    if (i >= itens.length) { setFase("conferir"); return; }
    dizer(itens[i].palavra);
    const t = setTimeout(() => setI(i + 1), 60000 / ritmo(i));
    return () => clearTimeout(t);
  }, [fase, i, itens, ppm, cresce]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => fala && speechSynthesis.cancel(), []);

  function salvar() {
    let p = progresso;
    const n = itens.filter(it => certos[it.palavra]).length;
    p = registrarDitado(p, { sistema: "gregg", ppm, acertos: n, total: itens.length });
    const { progresso: final, xpGanho } = concluirLicao(p, null, n);
    atualizar(final);
    aoTerminar({ titulo: `Ditado: ${ppm} palavras por minuto`, voltar: "#/curso", cabecalho: "Ditado concluído", acertos: n, total: itens.length, xpGanho });
  }

  const topo = <header className="topo"><a href="#/curso" aria-label="Sair do ditado">✕</a><h1>Ditado</h1></header>;

  if (!itens.length && fonte === "curso" && !(progresso.xp > 0)) return <main>{topo}<p>Conclua um módulo do Gregg no <a className="link" href="#/curso">curso</a> para liberar o ditado.</p></main>;
  if (fase === "config") return (
    <main>
      {topo}
      <p>Ouça {itens.length || "as"} palavras e escreva cada uma no papel, no ritmo escolhido.</p>
      <label className="campo">Palavras<select value={fonte} onChange={e => setFonte(e.target.value)}><option value="curso">Do que já estudei</option><option value="erros">Que eu errei</option>{conteudo.temas.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}</select></label>
      {!itens.length && <p>Nada nesta lista ainda. Escolha outra.</p>}
      {!fala && <p className="aviso">Este navegador não fala: as palavras vão aparecer na tela.</p>}
      <p>Velocidade:</p>
      <div className="duplo tres" role="group" aria-label="Velocidade">
        {VELOCIDADES.map(v => <button key={v} aria-pressed={v === ppm} className={v === ppm ? "escolhida" : ""} onClick={() => setPpm(v)}>{v} por minuto</button>)}
      </div>
      <label className="marcar"><input type="checkbox" checked={cresce} onChange={e => setCresce(e.target.checked)} /> Acelerar aos poucos, até metade a mais</label>
      <footer className="retorno"><button className="principal" disabled={!itens.length} onClick={() => { setI(0); setFase("ditando"); }}>Começar</button></footer>
    </main>
  );

  if (fase === "ditando") return (
    <main className="sessao">
      {topo}
      <progress value={i} max={itens.length} aria-label={`Palavra ${i + 1} de ${itens.length}`} />
      <p className="palavra" aria-live="polite">{fala ? `Palavra ${Math.min(i + 1, itens.length)} de ${itens.length}` : itens[i]?.palavra}</p>
      <div className="duplo">
        {fala && <button onClick={() => dizer(itens[i]?.palavra ?? "")}>Repetir</button>}
        <button onClick={() => setFase("conferir")}>Parar e conferir</button>
      </div>
    </main>
  );

  return (
    <main>
      {topo}
      <p>Compare com o seu papel e marque as que você acertou.</p>
      <div className="grade">
        {itens.map(it => <Conferir key={it.palavra} sistema="gregg" item={it} marcado={!!certos[it.palavra]}
          aoMarcar={v => setCertos(c => ({ ...c, [it.palavra]: v }))} />)}
      </div>
      <footer className="retorno"><button className="principal" onClick={salvar}>Salvar</button></footer>
    </main>
  );
}

import { useEffect, useMemo, useState } from "react";
import { palavrasDoDitado } from "../sessao.js";
import { registrarResposta, registrarDitado, concluirLicao } from "../progresso.js";
import { tracar } from "../motor/index.js";
import Sinal from "../Sinal.jsx";

const VELOCIDADES = [10, 20, 30, 40]; // palavras por minuto
const fala = typeof speechSynthesis !== "undefined";

function dizer(palavra) {
  if (!fala) return;
  const u = new SpeechSynthesisUtterance(palavra);
  u.lang = "pt-BR";
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function Conferir({ sistema, item, marcado, aoMarcar }) {
  const montado = useMemo(() => tracar(sistema, item).montado, [sistema, item]);
  return (
    <figure className="cartao-sinal">
      <Sinal montado={montado} />
      <figcaption>
        <strong>{item.palavra}</strong>
        <label className="marcar"><input type="checkbox" checked={marcado} onChange={e => aoMarcar(e.target.checked)} /> Acertei</label>
      </figcaption>
    </figure>
  );
}

export default function Ditado({ trilha, progresso, atualizar, aoTerminar, faixa = null }) {
  const [itens] = useState(() => palavrasDoDitado(trilha, progresso, 10, Math.random, faixa));
  const [ppm, setPpm] = useState(10);
  const [fase, setFase] = useState("config"); // config → ditando → conferir
  const [i, setI] = useState(0);
  const [certos, setCertos] = useState({});

  useEffect(() => {
    if (fase !== "ditando") return;
    if (i >= itens.length) { setFase("conferir"); return; }
    dizer(itens[i].palavra);
    const t = setTimeout(() => setI(i + 1), 60000 / ppm);
    return () => clearTimeout(t);
  }, [fase, i, itens, ppm]);
  useEffect(() => () => fala && speechSynthesis.cancel(), []);

  function salvar() {
    let p = progresso;
    for (const it of itens) p = registrarResposta(p, { palavra: it.palavra, sistema: trilha.id, acertou: !!certos[it.palavra] });
    const n = itens.filter(it => certos[it.palavra]).length;
    p = registrarDitado(p, { sistema: trilha.id, ppm, acertos: n, total: itens.length });
    const { progresso: final, xpGanho } = concluirLicao(p, null, n);
    atualizar(final);
    aoTerminar({ trilhaId: trilha.id, titulo: `Ditado: ${trilha.nome}, ${ppm} palavras por minuto`, cabecalho: "Ditado concluído!", acertos: n, total: itens.length, xpGanho });
  }

  const topo = <header className="topo"><a href={`#/trilha/${trilha.id}`} aria-label="Sair do ditado">✕</a><h1>Ditado: {trilha.nome}</h1></header>;

  if (fase === "config") return (
    <main>
      {topo}
      <p>Ouça {itens.length} palavras das lições já liberadas e escreva cada uma no papel, no ritmo escolhido.</p>
      {!fala && <p className="aviso">Este navegador não fala: as palavras vão aparecer na tela.</p>}
      <p>Velocidade:</p>
      <div className="duplo tres" role="group" aria-label="Velocidade">
        {VELOCIDADES.map(v => <button key={v} aria-pressed={v === ppm} className={v === ppm ? "escolhida" : ""} onClick={() => setPpm(v)}>{v} por minuto</button>)}
      </div>
      <footer className="retorno"><button className="principal" onClick={() => { setI(0); setFase("ditando"); }}>Começar</button></footer>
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
        {itens.map(it => <Conferir key={it.palavra} sistema={trilha.id} item={it} marcado={!!certos[it.palavra]}
          aoMarcar={v => setCertos(c => ({ ...c, [it.palavra]: v }))} />)}
      </div>
      <footer className="retorno"><button className="principal" onClick={salvar}>Salvar</button></footer>
    </main>
  );
}

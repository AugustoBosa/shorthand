import { sequenciaAtual, metaDe, xpHoje } from "../progresso.js";
import { usePref } from "../prefs.js";

export default function Inicio({ progresso }) {
  const [movimento, setMovimento] = usePref("movimento", false);
  return (
    <main>
      <header className="topo">
        <h1>Taquigrafia</h1>
        <a href="#/perfil" aria-label="Perfil">🔥 {sequenciaAtual(progresso)} · ⭐ {progresso.xp} XP</a>
      </header>
      <p className="meta" role="status">
        <progress value={Math.min(xpHoje(progresso), metaDe(progresso))} max={metaDe(progresso)} aria-label="Meta de hoje" />
        {xpHoje(progresso) >= metaDe(progresso) ? "Meta de hoje batida!" : `Meta de hoje: ${xpHoje(progresso)} de ${metaDe(progresso)} XP`}
        {(progresso.protecoes ?? 0) > 0 && <span title="Protege a sequência se você faltar um dia"> · 🛡 {progresso.protecoes}</span>}
      </p>
      <p className="aviso">Outros métodos em breve.</p>
      <label className="marcar"><input type="checkbox" checked={movimento} onChange={e => setMovimento(e.target.checked)} /> Estou em movimento: exercícios sem desenhar</label>
      <a className="cartao" href="#/curso"><h2>Curso de Gregg</h2><p>Módulos curtos, uma coisa por vez, com explicação antes. Começa pelos sons.</p></a>
      <a className="cartao" href="#/treino"><h2>Escrita livre</h2><p>Desenhe um sinal ou palavra e o app reconhece e limpa o traço.</p></a>
      <a className="cartao" href="#/escrever"><h2>Escrever</h2><p>Digite um texto e veja em Gregg.</p></a>
      <p><a className="link" href="#/sinais">Consultar os sinais do Gregg</a></p>
      <p className="aviso">Os sinais foram desenhados por nós a partir das regras e conferidos com as fontes.</p>
    </main>
  );
}

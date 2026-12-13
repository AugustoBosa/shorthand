import { trilhas } from "../trilhas/index.js";
import { sequenciaAtual, pendentes, pendentesSinais, metaDe, xpHoje } from "../progresso.js";
import { revisaveis } from "../sessao.js";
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
      <p>Escolha uma trilha.</p>
      <p className="aviso">Outros métodos em breve.</p>
      <label className="marcar"><input type="checkbox" checked={movimento} onChange={e => setMovimento(e.target.checked)} /> Estou em movimento: exercícios sem desenhar</label>
      {Object.values(trilhas).map(t => {
        const feitas = t.licoes.filter(l => progresso.licoes[l.id]?.concluida).length;
        const palavras = revisaveis(t, pendentes(progresso, t.id)).length, nSinais = pendentesSinais(progresso, t.id).length + pendentesSinais(progresso, "som").length, rever = palavras + nSinais;
        return (
          <div key={t.id}>
            <a className="cartao" href={`#/trilha/${t.id}`}>
              <h2>{t.nome}</h2>
              <p>{t.descricao}</p>
              <small>{feitas} de {t.licoes.length} lições</small>
            </a>
            {rever > 0 && <a className="botao principal revisar" href={`#/revisao/${t.id}`}>Revisar {t.nome}: {[palavras && `${palavras} ${palavras === 1 ? "palavra" : "palavras"}`, nSinais && `${nSinais} ${nSinais === 1 ? "sinal" : "sinais"}`].filter(Boolean).join(" e ")}</a>}
          </div>
        );
      })}
      <a className="cartao" href="#/curso"><h2>Curso novo (em construção)</h2><p>Módulos curtos, uma coisa por vez, com explicação antes. Começa pelos sons.</p></a>
      <a className="cartao" href="#/treino"><h2>Escrita livre</h2><p>Desenhe um sinal ou palavra e o app reconhece e limpa o traço.</p></a>
      <a className="cartao" href="#/escrever"><h2>Escrever</h2><p>Digite um texto e veja em Gregg.</p></a>
      <p>Consultar sinais: {Object.values(trilhas).map(t => <a key={t.id} className="link" href={`#/sinais/${t.id}`}>{t.nome}</a>)}</p>
      <p className="aviso">Os sinais foram desenhados por nós a partir das regras e conferidos com as fontes.</p>
    </main>
  );
}

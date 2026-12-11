import { trilhas } from "../trilhas/index.js";
import { sequenciaAtual, pendentes } from "../progresso.js";
import { revisaveis } from "../sessao.js";

export default function Inicio({ progresso }) {
  return (
    <main>
      <header className="topo">
        <h1>Taquigrafia</h1>
        <a href="#/perfil" aria-label="Perfil">🔥 {sequenciaAtual(progresso)} · ⭐ {progresso.xp} XP</a>
      </header>
      <p>Escolha uma trilha.</p>
      <p className="aviso">Outros métodos em breve.</p>
      {Object.values(trilhas).map(t => {
        const feitas = t.licoes.filter(l => progresso.licoes[l.id]?.concluida).length;
        const rever = revisaveis(t, pendentes(progresso, t.id)).length;
        return (
          <div key={t.id}>
            <a className="cartao" href={`#/trilha/${t.id}`}>
              <h2>{t.nome}</h2>
              <p>{t.descricao}</p>
              <small>{feitas} de {t.licoes.length} lições</small>
            </a>
            {rever > 0 && <a className="botao principal revisar" href={`#/revisao/${t.id}`}>Revisar {t.nome}: {rever} {rever === 1 ? "palavra" : "palavras"}</a>}
          </div>
        );
      })}
      <a className="cartao" href="#/escrever"><h2>Escrever</h2><p>Digite um texto e veja em Gregg.</p></a>
      <p>Consultar sinais: {Object.values(trilhas).map(t => <a key={t.id} className="link" href={`#/sinais/${t.id}`}>{t.nome}</a>)}</p>
      <p className="aviso">Os sinais foram desenhados por nós a partir das regras e conferidos com as fontes.</p>
    </main>
  );
}

import { useState } from "react";
import { exportar, importar, vazio, hoje, sequenciaAtual, METAS, metaDe, definirMeta, melhorVelocidade, semanasDeDitado } from "../progresso.js";

export default function Perfil({ progresso, atualizar }) {
  const [msg, setMsg] = useState("");

  function baixar() {
    const url = URL.createObjectURL(new Blob([exportar(progresso)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: `taquigrafia-progresso-${hoje()}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function abrir(ev) {
    const arquivo = ev.target.files[0];
    ev.target.value = "";
    if (!arquivo) return;
    try {
      atualizar(importar(await arquivo.text()));
      setMsg("Progresso importado.");
    } catch {
      setMsg("Arquivo inválido: nada foi alterado.");
    }
  }
  function zerar() {
    if (!confirm("Apagar todo o progresso deste navegador? Isso não pode ser desfeito.")) return;
    atualizar(vazio());
    setMsg("Progresso apagado.");
  }

  return (
    <main>
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>Perfil</h1></header>
      <ul className="numeros">
        <li><strong>{progresso.xp}</strong> XP</li>
        <li><strong>{sequenciaAtual(progresso)}</strong> dias seguidos</li>
      </ul>
      <h2>Meta diária</h2>
      <div className="duplo tres" role="group" aria-label="Meta diária de XP">
        {METAS.map(m => <button key={m} aria-pressed={m === metaDe(progresso)} className={m === metaDe(progresso) ? "escolhida" : ""} onClick={() => atualizar(definirMeta(progresso, m))}>{m} XP</button>)}
      </div>
      <p className="aviso">Proteção da sequência: {progresso.protecoes ?? 0} (você ganha uma a cada 7 dias seguidos, até 2). Ela cobre um dia sem estudar.</p>
      <h2>Velocidade no ditado</h2>
      {(progresso.ditados ?? []).length === 0
        ? <p className="aviso">Faça um ditado (no mapa da trilha) para medir.</p>
        : <>
            <p>Melhor ritmo com 80% ou mais de acertos: <strong>{melhorVelocidade(progresso, "gregg") || "ainda nenhum"}</strong>{melhorVelocidade(progresso, "gregg") ? " palavras por minuto" : ""}.</p>
            <table className="semanas">
              <caption>Por semana (a semana começa na segunda)</caption>
              <thead><tr><th>Semana de</th><th>Ditados</th><th>Melhor ritmo</th></tr></thead>
              <tbody>{semanasDeDitado(progresso, "gregg").slice(0, 8).map(w => <tr key={w.semana}><td>{w.semana}</td><td>{w.ditados}</td><td>{w.melhor ? `${w.melhor} por minuto` : "abaixo de 80%"}</td></tr>)}</tbody>
            </table>
          </>}
      <p>O progresso fica só neste navegador. Para usar em outro aparelho, exporte aqui e importe lá.</p>
      <p><a className="link" href="#/historico">Ver o histórico de respostas</a></p>
      <div className="pilha">
        <button onClick={baixar}>Exportar progresso</button>
        <label className="botao">Importar progresso<input type="file" accept="application/json,.json" onChange={abrir} hidden /></label>
        <button className="perigo" onClick={zerar}>Apagar progresso</button>
      </div>
      <p role="status">{msg}</p>
    </main>
  );
}

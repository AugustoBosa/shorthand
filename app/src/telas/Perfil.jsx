import { useState } from "react";
import { exportar, importar, vazio, hoje, sequenciaAtual } from "../progresso.js";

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
      <p>O progresso fica só neste navegador. Para usar em outro aparelho, exporte aqui e importe lá.</p>
      <div className="pilha">
        <button onClick={baixar}>Exportar progresso</button>
        <label className="botao">Importar progresso<input type="file" accept="application/json,.json" onChange={abrir} hidden /></label>
        <button className="perigo" onClick={zerar}>Apagar progresso</button>
      </div>
      <p role="status">{msg}</p>
    </main>
  );
}

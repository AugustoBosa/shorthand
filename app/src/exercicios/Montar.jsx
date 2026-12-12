import { useMemo, useState } from "react";
import { tracar, tracarSinal, ligar } from "../motor/index.js";
import Sinal, { Desenho } from "../Sinal.jsx";
import Retorno from "./Retorno.jsx";

// escrever sem desenhar: ordenar sinais já prontos até formar a palavra
function Peca({ nome, usada, onClick }) {
  const { montado } = useMemo(() => tracarSinal("gregg", nome), [nome]);
  return (
    <button type="button" className="peca" disabled={usada} onClick={onClick} aria-label={nome}>
      {montado && <Desenho montado={montado} k={0.45} />}
      <span>{nome}</span>
    </button>
  );
}

export default function Montar({ questao, sistema, aoResponder }) {
  const { item, pecas } = questao;
  const { montado, rotulos } = useMemo(() => tracar(sistema, item), [sistema, item]);
  const [escolhidas, setEscolhidas] = useState([]); // ids das peças, na ordem
  const [verificado, setVerificado] = useState(false);
  const nomes = escolhidas.map(id => pecas.find(p => p.id === id).nome);
  const certo = nomes.length === rotulos.length && nomes.every((n, i) => n === rotulos[i]);
  const previa = useMemo(() => (nomes.length ? ligar(nomes) : null), [nomes.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="exercicio">
      <h2>Monte a palavra</h2>
      <p className="palavra">{item.palavra}</p>
      {verificado ? <Sinal montado={montado} /> : previa ? <Sinal montado={previa} /> : <p className="aviso">Toque nos sinais, na ordem em que se escreve.</p>}
      <div className="escolhidas" aria-label="Sinais escolhidos">
        {escolhidas.map(id => (
          <button key={id} disabled={verificado} onClick={() => setEscolhidas(e => e.filter(x => x !== id))}>
            {pecas.find(p => p.id === id).nome} ✕
          </button>
        ))}
      </div>
      <div className="pecas">
        {pecas.map(p => <Peca key={p.id} nome={p.nome} usada={verificado || escolhidas.includes(p.id)} onClick={() => setEscolhidas(e => [...e, p.id])} />)}
      </div>
      {verificado
        ? <Retorno certo={certo} resposta={rotulos.join(" · ")} aoContinuar={() => aoResponder(certo)} />
        : <footer className="retorno"><button className="principal" disabled={!escolhidas.length} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}

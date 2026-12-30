import { useMemo, useState } from "react";
import { tracar, tracarSinal, ligar, adiantadas, variacoes, mesmaPalavra } from "../motor/index.js";
import Nota from "./Nota.jsx";
import Sinal, { Desenho } from "../Sinal.jsx";
import Retorno from "./Retorno.jsx";
import Fon from "../Fon.jsx";
import { simbolo, somDoSinal } from "../fonetica/sons.js";
import { pronuncia } from "../fonetica/pronuncia.js";

// escrever sem desenhar: ordenar sinais já prontos até formar a palavra.
// sem letras (a palavra já está escrita): só o desenho ou, em `comSom`, desenho + som
function Peca({ nome, comSom, usada, onClick }) {
  const { montado } = useMemo(() => tracarSinal("gregg", nome), [nome]);
  const som = comSom && somDoSinal(nome);
  return (
    <button type="button" className="peca" disabled={usada} onClick={onClick} aria-label={nome}>
      {montado ? <Desenho montado={montado} k={0.55} /> : <span>{nome}</span>}
      {som && <Fon>{som}</Fon>}
    </button>
  );
}
const Mini = ({ nome }) => { const { montado } = useMemo(() => tracarSinal("gregg", nome), [nome]); return montado ? <Desenho montado={montado} k={0.35} /> : nome; };

export default function Montar({ questao, sistema, aoResponder }) {
  const { item, pecas, comSom } = questao;
  const { montado, rotulos } = useMemo(() => tracar(sistema, item), [sistema, item]);
  const [escolhidas, setEscolhidas] = useState([]); // ids das peças, na ordem
  const [verificado, setVerificado] = useState(false);
  const nomes = escolhidas.map(id => pecas.find(p => p.id === id).nome);
  const ad = useMemo(() => adiantadas(sistema, item), [sistema, item]);
  const va = useMemo(() => variacoes(sistema, item), [sistema, item]);
  const igual = r => nomes.length === r.length && nomes.every((n, i) => n === r[i]);
  const curta = ad.formas.find(f => igual(f.rotulos));
  const variou = !curta && !igual(rotulos) && mesmaPalavra(nomes, va);
  const certo = igual(rotulos) || !!curta || variou;
  const previa = useMemo(() => (nomes.length ? ligar(nomes) : null), [nomes.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="exercicio">
      <h2>Monte a palavra</h2>
      <p className="palavra">{item.palavra}</p>
      {verificado ? <Sinal montado={montado} /> : previa ? <Sinal montado={previa} /> : <p className="aviso">Toque nos sinais, na ordem em que se escreve.</p>}
      <div className="escolhidas" aria-label="Sinais escolhidos">
        {escolhidas.map(id => (
          <button key={id} disabled={verificado} aria-label={`Tirar ${pecas.find(p => p.id === id).nome}`} onClick={() => setEscolhidas(e => e.filter(x => x !== id))}>
            <Mini nome={pecas.find(p => p.id === id).nome} /> ✕
          </button>
        ))}
      </div>
      <div className="pecas">
        {pecas.map(p => <Peca key={p.id} nome={p.nome} comSom={comSom} usada={verificado || escolhidas.includes(p.id)} onClick={() => setEscolhidas(e => [...e, p.id])} />)}
      </div>
      {verificado
        ? <Retorno certo={certo} nota={<Nota ad={ad} usouCurta={!!curta} outra={va.outra} variou={variou} />} resposta={/^\p{Ll}+$/u.test(item.palavra) ? pronuncia(item.palavra).map(simbolo).join(" ") : "veja o desenho acima"} aoContinuar={() => aoResponder(certo, { dada: nomes })} />
        : <footer className="retorno"><button className="principal" disabled={!escolhidas.length} onClick={() => setVerificado(true)}>Verificar</button></footer>}
    </section>
  );
}

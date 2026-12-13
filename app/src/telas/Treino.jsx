import { useEffect, useRef, useState } from "react";
import { trilhas } from "../trilhas/index.js";
import { liberada } from "../progresso.js";
import { LIMITE } from "../correcao.js";
import { semPontos, reconhecer, encaixar, todosSinais, palavrasDas } from "../reconhecer.js";
import { usePref } from "../prefs.js";
import Quadro from "../Quadro.jsx";

const PAUSA = 1200; // ms sem desenhar = terminou a palavra

// escrita livre: desenhe um sinal ou uma palavra do curso e o app diz qual é e limpa o traço
export default function Treino({ progresso }) {
  const trilha = trilhas.gregg;
  const [tracos, setTracos] = useState([]);
  const [achados, setAchados] = useState(null); // null = ainda não analisou; [] = não reconheceu
  const [escolha, setEscolha] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const [autoajuste, setAutoajuste] = usePref("autoajuste", true);
  const atual = useRef(tracos), timer = useRef(null);
  atual.current = tracos;
  useEffect(() => () => clearTimeout(timer.current), []);

  function analisar() {
    const desenho = semPontos(atual.current);
    if (!desenho.length) return;
    setOcupado(true);
    setTimeout(() => { // deixa a tela mostrar "Reconhecendo…" antes do cálculo
      const liberadas = trilha.licoes.filter((_, i) => liberada(trilha, progresso, i));
      const vistos = new Set();
      const r = reconhecer(desenho, [...todosSinais(), ...palavrasDas(liberadas, "gregg")]).filter(c => !vistos.has(c.nome) && vistos.add(c.nome));
      setAchados(r.length && r[0].distancia < LIMITE ? r.slice(0, 3) : []);
      setEscolha(0);
      setOcupado(false);
    }, 0);
  }
  const limpar = () => { clearTimeout(timer.current); setTracos([]); setAchados(null); setOcupado(false); };
  const escolhido = achados?.[escolha];
  const ajustado = autoajuste && escolhido ? { montado: escolhido.montado, transform: encaixar(escolhido.montado.caixa, tracos) } : null;

  return (
    <main>
      <header className="topo"><a href="#/" aria-label="Voltar">←</a><h1>Escrita livre</h1></header>
      <p className="aviso">Escreva um sinal ou uma palavra do curso. Ao parar, o app reconhece e limpa o traço. Escreva mais ou menos do tamanho do desenho dos exercícios.</p>
      <p><a className="link" href="#/ditado/gregg">Treino de escrita real: ditado em papel, cronometrado</a></p>
      <Quadro tracos={tracos} aoMudar={setTracos} ajustado={ajustado} guia
        aoComecar={() => { clearTimeout(timer.current); setAchados(null); }}
        aoSoltar={() => { clearTimeout(timer.current); timer.current = setTimeout(analisar, PAUSA); }} />
      <div role="status" className="resultado-livre">
        {ocupado ? "Reconhecendo…"
          : achados === null ? (tracos.length ? "Pare de escrever para reconhecer." : "")
          : achados.length === 0 ? "Não reconheci. Tente de novo, com o traço mais parecido com o modelo."
          : <>Parece: <strong>{escolhido.nome}</strong></>}
      </div>
      {achados?.length > 1 && (
        <div className="escolhidas" aria-label="Outras possibilidades">
          {achados.map((c, i) => <button key={c.nome} aria-pressed={i === escolha} className={i === escolha ? "escolhida" : ""} onClick={() => setEscolha(i)}>{c.nome}</button>)}
        </div>
      )}
      <label className="marcar"><input type="checkbox" checked={autoajuste} onChange={e => setAutoajuste(e.target.checked)} /> Auto-ajuste: trocar o rabisco pelo traço limpo</label>
      <button onClick={limpar} disabled={!tracos.length}>Limpar</button>
    </main>
  );
}

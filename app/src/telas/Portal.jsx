import { useState } from "react";
import { seguir } from "../praticas.js";
import { Gregg } from "../Casca.jsx";
import Apontar from "../Apontar.jsx";

// moldura das telas fora dos cursos: sem os sinais nem o papel de nenhum método (cores em .neutro, no index.css)
export function Neutro({ atual, children }) {
  return (
    <div className="neutro">
      <header className="barra">
        <a className="nome" href="#/" aria-current={atual === "#/" ? "page" : undefined}>Taquigrafia</a>
        <nav aria-label="Principal"><a href="#/sons" aria-current={atual === "#/sons" ? "page" : undefined}>Sons</a><a href="#/perfil">Progresso</a></nav>
      </header>
      {children}
      <Apontar key={location.hash} />
    </div>
  );
}

// a fala chega palavra por palavra (130 por minuto); a mão, letra por letra (2 por segundo). As duas param juntas
const FRASE = "A fala anda mais rápido do que a mão.", PALAVRAS = FRASE.split(" "), S_PALAVRA = 60 / 130, S_LETRA = .5;
const ESCRITAS = Math.floor(PALAVRAS.length * S_PALAVRA / S_LETRA);

function Corrida() {
  const [vez, setVez] = useState(0);
  return (
    <>
      <div className="corrida-fala" key={vez}>
        <p className="quem">Quem fala</p>
        <h1>{PALAVRAS.map((p, i) => <span key={i} style={{ animationDelay: `${i * S_PALAVRA}s` }}>{p} </span>)}</h1>
        <p className="quem">Quem escreve por extenso, no mesmo tempo</p>
        <p className="mao" aria-label={FRASE.slice(0, ESCRITAS)} role="img">{[...FRASE].map((c, i) => <span key={i} className={i < ESCRITAS ? "" : "falta"} style={{ animationDelay: `${i * S_LETRA}s` }}>{c}</span>)}</p>
      </div>
      <button className="leve repetir" onClick={() => setVez(v => v + 1)}>Repetir</button>
    </>
  );
}

export default function Portal({ progresso }) {
  const comecou = progresso.xp > 0, prox = seguir(progresso);
  return (
    <Neutro atual="#/">
      <main className="portal">
        <section className="abertura">
          <Corrida />
          <p className="abre">A taquigrafia fecha essa distância: troca as letras por traços curtos. Há vários métodos, e cada um tem os seus sinais.</p>
        </section>
        <section>
          <h2>Métodos</h2>
          {/* método novo: mais um <article className="metodo"> com a classe do papel dele */}
          <article className="metodo papel-gregg">
            <div className="folha"><Gregg palavra="palavra" className="gregg grande" animado /><p>palavra</p></div>
            <div>
              <h3>Gregg</h3>
              <p>Curvas ligadas, tiradas de uma elipse. O curso vai do primeiro som até frases inteiras.</p>
              {comecou && <p>Você parou em <strong>{prox.titulo}</strong>.</p>}
              <div className="acoes"><a className="botao principal" href={comecou ? "#/hoje" : prox.href}>{comecou ? "Continuar" : "Começar"}</a>{!comecou && <a className="botao" href="#/curso">Ver o curso</a>}</div>
            </div>
          </article>
          <p className="fraco">Outros métodos vão entrar aqui, cada um com o seu curso.</p>
        </section>
        <section>
          <h2>Para todos os métodos</h2>
          <a className="chamada" href="#/sons"><span className="ipa" aria-hidden="true">a ɛ ʃ ʒ ɲ ʎ ɾ</span><span><strong>Alfabeto fonético</strong>Todos os sons do português do Brasil, com exemplos para ouvir.</span></a>
        </section>
      </main>
    </Neutro>
  );
}

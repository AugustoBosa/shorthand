import { useState } from "react";
import { tabelas, ligar } from "../motor/index.js";
import CartaoSinal from "../CartaoSinal.jsx";
import { dominio } from "../progresso.js";
import Sinal, { Desenho } from "../Sinal.jsx";
import { SINAIS_DO_CURSO } from "../curso.js";
import { Topo } from "../Casca.jsx";

const ROTULO = { novo: "ainda não visto", fraco: "rever", aprendendo: "aprendendo", dominado: "dominado" };
const CONS = ["K", "G", "R", "L", "N", "M", "T", "D", "P", "B", "F", "V", "S (vírgula)", "X (som de ch)", "J"], VOG = ["A", "Ê", "I", "O", "U"];

// a dica que a própria pessoa inventou para lembrar do sinal
function Lembrete({ nome }) {
  const k = `taquigrafia:lembrete:${nome}`, [v, setV] = useState(() => { try { return localStorage.getItem(k) ?? ""; } catch { return ""; } }), [edita, setEdita] = useState(false);
  if (!edita) return <button className="leve" onClick={() => setEdita(true)}>{v || "Criar um lembrete"}</button>;
  return <input autoFocus maxLength={80} value={v} placeholder="Parece com…" aria-label={`Lembrete para ${nome}`} onChange={e => { setV(e.target.value); try { localStorage.setItem(k, e.target.value); } catch { /* sem armazenamento */ } }} onBlur={() => setEdita(false)} onKeyDown={e => e.key === "Enter" && setEdita(false)} />;
}
function Tabela() {
  const [tres, setTres] = useState(null);
  return (
    <>
      <p>Consoante e vogal ligadas. Toque numa sílaba para ver o traço e juntar outra consoante.</p>
      {tres && <div className="cartao"><Sinal montado={ligar(tres)} /><div className="corrida">{CONS.slice(0, 12).map(c => <button key={c} onClick={() => setTres([tres[0], tres[1], c])}>+ {c}</button>)}</div></div>}
      <div className="rolavel"><table className="silabas"><thead><tr><th />{VOG.map(v => <th key={v}>{v}</th>)}</tr></thead>
        <tbody>{CONS.map(c => <tr key={c}><th>{c.replace(/ \(.*/, "")}</th>{VOG.map(v => <td key={v}><button aria-label={`${c} com ${v}`} onClick={() => { setTres([c, v]); scrollTo(0, 0); }}><Mini seq={[c, v]} /></button></td>)}</tr>)}</tbody></table></div>
    </>
  );
}
const Mini = ({ seq }) => <Desenho montado={ligar(seq)} k={0.34} bola={null} pauta={false} />;

export default function Sinais({ sistema, progresso, aba }) {
  const [busca, setBusca] = useState(""), t = busca.trim().toLowerCase();
  const grupos = tabelas[sistema].map(([titulo, sub, sinais]) => [titulo, sub, sinais.filter(([n, dica]) => !t || n.toLowerCase().startsWith(t) || dica.toLowerCase().includes(t))]).filter(g => g[2].length);
  return (
    <main className="larga">
      <Topo titulo="Sinais" />
      <nav className="abas" aria-label="Ver"><a href="#/sinais" aria-current={aba !== "silabas" ? "page" : undefined}>Um a um</a><a href="#/sinais/silabas" aria-current={aba === "silabas" ? "page" : undefined}>Sílabas</a></nav>
      {aba === "silabas" ? <Tabela /> : <>
        <label className="campo">Procurar<input type="search" value={busca} placeholder="K, círculo, sobe…" onChange={e => setBusca(e.target.value)} /></label>
        {grupos.map(([titulo, sub, sinais]) => (
          <section key={titulo}>
            <h2>{titulo}</h2>
            {sub && <p>{sub}</p>}
            <div className="grade">{sinais.map(([nome]) => {
              const d = progresso ? dominio(progresso, sistema, nome) : "novo";
              return <div key={nome} className={`dominio ${d}`}><CartaoSinal sistema={sistema} nome={nome} /><small>{ROTULO[d]}</small><Lembrete nome={nome} />{SINAIS_DO_CURSO.has(nome) && <a href={`#/foco/${encodeURIComponent(nome)}`}>Treinar só este</a>}</div>;
            })}</div>
          </section>
        ))}
        {!grupos.length && <p>Nenhum sinal com “{busca}”. Tente o nome (K) ou a forma (reta).</p>}
      </>}
    </main>
  );
}

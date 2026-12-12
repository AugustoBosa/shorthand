import { useEffect, useState } from "react";
import { trilhas, acharLicao } from "./trilhas/index.js";
import { carregar, salvar, liberada, pendentes, pendentesSinais, nivelLiberado } from "./progresso.js";
import { montarRevisao } from "./sessao.js";
import Inicio from "./telas/Inicio.jsx";
import Mapa from "./telas/Mapa.jsx";
import Sessao from "./telas/Sessao.jsx";
import Fim from "./telas/Fim.jsx";
import Perfil from "./telas/Perfil.jsx";
import Sinais from "./telas/Sinais.jsx";
import Escrever from "./telas/Escrever.jsx";
import Treino from "./telas/Treino.jsx";
import Ditado from "./telas/Ditado.jsx";

const rota = () => location.hash.replace(/^#\/?/, "").split("/");

export default function App() {
  const [[tela, id, nv], setRota] = useState(rota);
  const [progresso, setProgresso] = useState(() => carregar());
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    const mudou = () => { setRota(rota()); scrollTo(0, 0); };
    addEventListener("hashchange", mudou);
    return () => removeEventListener("hashchange", mudou);
  }, []);

  const atualizar = p => { salvar(p); setProgresso(p); };

  if (tela === "trilha" && trilhas[id]) return <Mapa trilha={trilhas[id]} progresso={progresso} />;
  if (tela === "licao") {
    const achado = acharLicao(id);
    const nivel = Math.min(3, Math.max(1, Number(nv) || 1));
    if (achado && liberada(achado.trilha, progresso, achado.indice) && nivel <= nivelLiberado(progresso, id)) {
      return <Sessao key={`${id}-${nivel}`} {...achado} nivel={nivel} progresso={progresso} atualizar={atualizar}
        aoTerminar={r => { setResultado(r); location.hash = "#/fim"; }} />;
    }
  }
  if (tela === "revisao" && trilhas[id]) {
    const trilha = trilhas[id];
    return <Sessao key={`revisao-${id}`} trilha={trilha} progresso={progresso} atualizar={atualizar}
      licao={{ id: null, titulo: `Revisão: ${trilha.nome}`, regra: "Palavras que estão na hora de rever.", sinaisNovos: [] }}
      criar={() => montarRevisao(trilha, pendentes(progresso, id), Math.random, 10, pendentesSinais(progresso, id))}
      aoTerminar={r => { setResultado({ ...r, cabecalho: "Revisão concluída!" }); location.hash = "#/fim"; }} />;
  }
  if (tela === "ditado" && trilhas[id]) return <Ditado key={`ditado-${id}`} trilha={trilhas[id]} progresso={progresso} atualizar={atualizar}
    aoTerminar={r => { setResultado(r); location.hash = "#/fim"; }} />;
  if (tela === "fim" && resultado) return <Fim resultado={resultado} progresso={progresso} />;
  if (tela === "perfil") return <Perfil progresso={progresso} atualizar={atualizar} />;
  if (tela === "sinais" && trilhas[id]) return <Sinais sistema={id} progresso={progresso} />;
  if (tela === "escrever") return <Escrever />;
  if (tela === "treino") return <Treino progresso={progresso} />;
  return <Inicio progresso={progresso} />;
}

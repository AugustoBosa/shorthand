import { createContext } from "react";
// a Rodada mede o tempo até a resposta ser verificada (não até "Continuar"): quem mostra o resultado chama esta função
export const Cronometro = createContext(null);
// como a rodada corre: rapido = tocar já responde e o acerto segue sozinho; certeza(v) guarda se a pessoa tinha certeza;
// confundiu(v) guarda o que ela marcou como causa do erro
export const Ritmo = createContext({ rapido: false });

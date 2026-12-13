import { createContext } from "react";
// a Rodada mede o tempo até a resposta ser verificada (não até "Continuar"): quem mostra o resultado chama esta função
export const Cronometro = createContext(null);

import { hoje } from "./progresso.js";
// como a pessoa achou o treino do dia: uma palavra por dia, só neste navegador
export const HUMORES = ["fácil", "na medida", "difícil"];
const chave = dia => `taquigrafia:humor:${dia}`;
export const humorDe = (dia = hoje()) => { try { return localStorage.getItem(chave(dia)); } catch { return null; } };
export const guardarHumor = (h, dia = hoje()) => { try { localStorage.setItem(chave(dia), h); } catch { /* sem armazenamento */ } };

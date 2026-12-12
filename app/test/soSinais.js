// a trilha sem o bloco de sons (lições `fonetica`, sem sinal nem palavra): para os testes de sinais e palavras
export const soSinais = t => ({ ...t, licoes: t.licoes.filter(l => !l.fonetica), secoes: t.secoes?.filter(s => !t.licoes.find(l => l.id === s.de)?.fonetica) });

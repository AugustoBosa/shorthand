// timbre do e/o tônico que a escrita comum não marca (festa é aberto, mesa é fechado): não há regra de grafia que resolva.
// Lista conferida à mão, palavra por palavra, e cruzada com o Wikcionário (pronúncia do Brasil). Nos pares de mesma grafia
// o padrão é a palavra mais comum: jogo, gosto, acordo, começo e peso são os substantivos (fechados); corte e colher (talher), abertos.
// A outra pronúncia também é aceita: ver DUPLAS.
// Plural só aparece quando muda o timbre (povo, povos). ponytail: só as palavras do app; fora daqui valem as regras de qualidades()
const lista = t => new Set(t.trim().split(/\s+/));
const ABERTAS = lista(`
aberta aberto acerta acessos acolhe acontece acorda adega adora adoram adoro adota adotam adoto afeto agora agrede alegra alegram alegre alegro almoça
altera alteram alternam alternas altero anel anzol aperta apoia apoiam aposta aprova aprovo aquece aquela arredor atleta atroz audaciosa audaciosos bebe
bebem beca bela belo bigode blefe bloco bode boia boiam boio bola bolota boneca borda bordam bordo bosque bossa bota brecha brejo brocha caderno caneca canela
capote caracol careca carpete cartel cartola casebre caserna caverna cede cedem cega cegam cego cela celeste cep cercam certa certo cetro chefe chofer
chora choram chove chovem cinzel circunspecto cobra cobram cobro codorna cofre cola colam colega coleta colhe colhem colher colo coloca colocam coloco
colora colore colorem coloro começa começam compete compota compressas compromete concede conecta conecto confere confete congresso conserva copa copo
cora coram corda corpos corre correm corta cortam corte corto corvos costa costela cratera cruel cuidadosa cuidadosos cutelo daniel daquela decora
dela delta deram descreve descrevem destro deve devem devoto dez dezessete dieta direta direto discreta discreto disquete disseram diverte
divertem dobra dobram dorme dormem dose duelo ela elmo elo embora empresta emprestam empresto encerra encerram engole enorme enquete enrola enrolo
entrega entrepostos envelope epopeia era eram erra erram erva escola escorrega escorrego escreve escrevem esfera esmola espaguete espera espero
esperta esperto esporte esquece essa esta estoque estreia estrofes eterna eterno extrapola extrapolam famosa famosos farelo farol febre feltro feroz
ferro ferve fervem festa fiel fizeram flecha floresta foco fofoca fogos folga fora forja forjam forma formam formo fornos foros forte fossos foto
frestas frota futebol gabriel gaiola galera galope gamela gela gelam gera geram gero gesto glicoses golpe gosta gostam gravosa greve grossa guerra
gulosa gulosos hera herda herdam hora horta hotel ideia ignora ignoram ignoro impede impedem importa importam importo impresso inepto inerte inferno
informa informam informo inquieta inquieto inscreve insere inserem inseto integra integram integro interessa interesso interna interno inverno inversa
inverso janela joga jogam jogos joia jovem jovens lanterna lebre lençol leque leste leva levam leve levo libera libero logo loja lota lotam lote loto
maestro maior manchete martelo mel melhor menor mestre meta metro mexe mexem miguel misteriosa misteriosos moda moderna moderno modo moeda molde mole
moleque molha molham mora moram morde mordem moro morre morrem morte mostra mostro mota moto move movem mulher naquela navega navego nega negam nego
nervosa nervosos neta neto neva nevam neve nevo nhoque nobre nora norte nota notam noto nova nove novela novos nozes obra observa observam olha olham
olhos opera opero opta optam opto ordem ordens ovos pacotes pagode panela pantera papel paracetamol paralela paralelo paraquedas passaporte pastel
paterna paterno peca pecam peco pede pedra pega pegam pego pele percebe percebem perigosa perigosos perna perplexo perto pesa pesam pesca pesco peste
peça piedosa piedosos pior piora pipoca plateia pobre pode podem poeta polo porcos porta portam portos posse posso posta postam poste postos pote
povos poços prece prega prescreve prescrevem pressa presta prestam presto processo professa progresso projeto promessa promete promove proposta
protesto protocolo prova provam provo provoca provoco puderam puseram qualquer quartel queda quer querem quero quiosque redor rega regam regra
resposta resta restam resto reta reto retrocede retrocesso retrospecto reza rezam rezo rochosa roda rodam roga rogam rosa roça sede sela selva senhora
serve servem sete sexo sincera sincero sobe sobem sobra sobram sobro sofre sofrem sol solo sopra sorte sucesso suor suores supera superam suporta
suporto tapioca tarefa tecla tela terra tese testa testam teste testo teto tiveram tivesse toca tocam tocha torna tornam torta tosse transcreve
transfere transferem transforma transformo transporta transporte transporto travessa treco troca trocam tropa trote vela velha velho veloz vera verba
verso viela vieram viola volta volto vota votam voto voz zero
aparece aparecem alfabeto amostra comece completa depressa desce descem destas diferem empregam empregas encosta escolhe olhe ora parece perde postergam repete repetem
secam segue seguem tiver verbo verbos vier`);
const FECHADAS = lista(`
abelha aborto acenderam acerto acolha acolheram acolho aconselha aconselho acontecer acordo adaptador agosto agradecer agricultor alameda alfinete
almoço amor antecessor anterior aperto aquele arder arroz ator audacioso autor azeda azedo bater beba beber bebo beco beleza berço bilhetes boca bolha
bolo bolsa brinquedos broto cabelo caber cabeça cabrestos cachorro cadernetas calor caneta canoa cantador cantor capacetes catorze cavaletes cebola
ceda ceder cedo cera cerca cerco cereja certeza cerveja cesta cestos chega chegam chego choro chova chover chovo coelho colecionador colete colha
colho comer comeram cometa começo compor compositor comprador comprometa comprometo computador conceda concedo concerto condutores conserto construtor
consumidor contadores controle coreto corneta coro coroa corpo corra corredores correr correram corro cortejo corvo coser cotovelo coxa cozer criador
crosta cuidadoso debulhador decoro deem defesa dele descer descrever deseja desejo despertador destreza destruidor detran detrator dever dispor
distribuidor dizer dobro doce doer dor doutor doze ele eletrodo embaixador empregos empresa encher encheram endereço enredo entender
entreposto entrevero erros escova escrever escreveram escritores esgoto espelhos espessas espessos espeto esposa esquecer esquerda esse este estender
estenderam estrelas expor exterior extra famoso favor fazer fecha fecham fecho feitor ferrolhos ferva ferver fervo festeja festejo fez fiador firmeza
flor florete fofa fofo fogo folha fornecedores fornecer forno foro fortaleza força fosse fossem fosso fresca fresco garoto gaveta gazeta gelo gesso
gol gordo gorro gosto gotas governo grelha grosso guloso hoje humor igor igreja imperador impor imposto inferior inferiora inscreva inscrevo instrutor
interesse interior interruptor jaquetas joelho jogador jogo lavrador leem leitor ler lesma letra lobo lutador magoa magoam magoo maleta manter
maçaneta medo mesa meses mesmo mexa mexer mexo misterioso modelo moleza molho morda morder morderam mordo morra morrer morro mosca motor mova mover
movo moça namoro nascer novo obedecer obter opa ostra ovo parecer paredes pedro pelo perceba perceberam percebo perda perder perdoa perdoam perdoo
perigoso permanecer pescadores pescoço peso pessoa piedoso pilotos pintor poder polpa polvo porco porque portador porto portuguesa posterior
posto povo poça poço prender prescrever preta preto preço princesa produtor professor professora prometa prometer prometo promova promovo propor
provedor querer radiador ralador raposa receber rede regador rego render reter retroceda retrocedo retrovisor riquezas rodo rogo rolha rolo rosto roxo
saber sabor saltador salvador seca seco seda seja sejam selo senhor ser sexta sobre sobremesa sofra sofro solta solto sonhador sopa sopro soro
superior superiora supor suspender tapetes tecer temer temor tenor ter termo terça terço teve texto toco toda todo tola toldo tolo topo torcer tordo
torno torre trabalhador transcreva transcrevo tremer tremeram treze troco tutor ulteriores ultravioleta valer valor vapor veem veja vejam vejo
vendedor vender ventilador ver verde vespa vez visor viver voa voam voo xadrezes zebra zelo
boa contexto escreva mesma mesmas nele pela reconheça soa`);
// palavras que se dizem dos dois jeitos: por sotaque (extra, fecha) ou porque a mesma grafia é duas palavras (o gosto, eu gosto).
// Vale a grafia exata: "jogos" é só aberto, por isso só "jogo" está aqui. A resposta com o outro timbre também conta como certa
export const DUPLAS = lista(`
extra extras destro destros destra feltro feltros fecha fecham fechas fecho mexe mexem senhora senhoras poça poças blefe blefes grelha termo topos
aborto acerto acordo almoço aperto apoio aposto azeda azedas azedo cerca cercas cerco choro cobre colher comboio comboios começo concerto conserto contorno controle controles
corte cortes desespero dobro emprego endereço enredo enrolo escova esforço esgoto espeto fora força forças forma formas forro gelo gosto governo interesse
jogo modelo molho namoro olho pega pegas pego pela peso porto posto reforço rego retorno rodo rogo rolo seca secas seco sede sedes selo sobre solta soltas
solto sopro tempero toco topo torno troco zelo`);
// "É" | "Ê" | "Ó" | "Ô" | null, conforme a letra da vogal tônica
export function timbre(palavra, letra) {
  for (const w of [palavra, palavra.replace(/s$/, ""), palavra.replace(/es$/, ""), ...(letra === "e" ? [palavra + "s"] : [])]) { // só no e o plural nunca muda o timbre
    if (ABERTAS.has(w)) return letra === "e" ? "É" : "Ó";
    if (FECHADAS.has(w)) return letra === "e" ? "Ê" : "Ô";
  }
  return null;
}

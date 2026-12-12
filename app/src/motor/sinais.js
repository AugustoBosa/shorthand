// copiado de docs/ferramentas/sinais.html; arte própria, ainda rascunho
// cada sinal: [nome, dica, traços na ordem de escrita, "grosso"?]; pauta em y=90
export const circulo = (r, y = 70) => `M100 ${y - r} a${r} ${r} 0 1 1 -0.1 0`; // sentido horário
export const ponto = (x, y) => `M${x} ${y}h0.1`;

// ---------- Gregg (Harter) ----------
const K = "M70 82 C86 64 134 60 128 83", G = "M35 82 C70 56 178 50 166 84";
const R = "M76 68 C64 92 102 90 130 70", L = "M46 66 C24 98 104 94 166 66";
const N = "M76 75 L124 75", M = "M42 75 L158 75";
export const gregg = [
  ["Consoantes na horizontal", "Da esquerda para a direita.", [
    ["K", "curva por cima, fecha no fim", [K]],
    ["G", "igual ao K, mais longo", [G]],
    ["R", "curva por baixo, abre no começo", [R]],
    ["L", "igual ao R, mais longo", [L]],
    ["LD", "L com o fim virado para cima", ["M46 66 C28 96 120 98 152 72 C160 64 162 54 160 46"]],
    ["N", "reta curta", [N]],
    ["M", "reta longa", [M]],
    ["RR", "R com ponto em cima", [R, ponto(102, 67)]],
    ["LH", "L com ponto em cima", [L, ponto(104, 67)]],
    ["NH", "N com ponto em cima", [N, ponto(100, 64)]],
  ]],
  ["Consoantes que sobem", "De baixo para cima, com a base na pauta.", [
    ["T", "reta curta inclinada", ["M82 90 L120 64"]],
    ["D", "igual ao T, mais longo", ["M62 90 L142 36"]],
  ]],
  ["Consoantes que descem", "De cima para baixo.", [
    ["P", "curva à esquerda, fecha embaixo", ["M116 44 C98 50 82 78 92 90"]],
    ["B", "igual ao P, mais longo", ["M140 14 C106 30 66 76 80 90"]],
    ["F", "curva à direita, fecha em cima", ["M96 44 C112 48 110 72 84 90"]],
    ["V", "igual ao F, mais longo", ["M112 16 C134 26 118 64 70 90"]],
    ["X (som de ch)", "reta curta quase em pé", ["M110 46 L92 90"]],
    ["J", "igual ao X, mais longo", ["M126 12 L92 90"]],
  ]],
  ["S", "Duas curvinhas, de cima para baixo.", [
    ["S (esquerdo)", "mini P", ["M114 62 C100 66 88 82 98 90"]],
    ["S (vírgula)", "mini F", ["M96 62 C114 62 110 80 88 90"]],
    ["ÇÃO", "reta pequena: -ção, -são, -sião", ["M106 76 L96 90"]],
    ["US", "U e S num traço só, sem ângulo", ["M92 84 C90 64 108 56 113 66 C116 76 104 86 94 92"]],
    ["UM", "meio U: um, uns, un-", ["M92 86 C92 73 98 66 112 66"]],
    ["NG", "N inclinado para baixo: ng", ["M76 68 L122 82"]],
    ["NK", "NG mais longo: nk", ["M60 62 L140 86"]],
    ["-ANDO", "ponto ao lado: -ando, -endo, -indo", [ponto(100, 70)]],
  ]],
  ["Vogais", "Círculos e ganchos.", [
    ["A", "oval grande, inclinada", ["M97.35 60.69 a20 13 -26.6 0 1 11.63 23.25 a20 13 -26.6 0 1 -11.63 -23.25"]],
    ["Ê", "círculo pequeno", ["M98 77 a11 8 -26.6 0 1 7.16 14.31 a11 8 -26.6 0 1 -7.16 -14.31"]],
    ["É", "círculo pequeno, ponto embaixo", ["M98 77 a11 8 -26.6 0 1 7.16 14.31 a11 8 -26.6 0 1 -7.16 -14.31", ponto(102, 99)]],
    ["I", "círculo pequeno, risco embaixo", ["M98 77 a11 8 -26.6 0 1 7.16 14.31 a11 8 -26.6 0 1 -7.16 -14.31", "M97 104 L102 94"]],
    ["O", "gancho em U, sem marca", ["M100 66 C92 74 88 86 96 86 C103 86 109 76 114 66"]],
    ["Ó", "gancho em U, ponto embaixo", ["M100 66 C92 74 88 86 96 86 C103 86 109 76 114 66", ponto(98, 95)]],
    ["Ô", "gancho em U, risco embaixo", ["M100 66 C92 74 88 86 96 86 C103 86 109 76 114 66", "M93 104 L98 94"]],
    ["U", "gancho em arco", ["M100 86 C105 76 111 66 118 66 C126 66 122 78 114 86"]],
    ["O (deitado)", "gancho O deitado: antes de N, M, R, L", ["M113 69 C91 63 87 79 111 85"]],
    ["Ó (deitado)", "gancho O deitado, ponto embaixo", ["M113 69 C91 63 87 79 111 85", ponto(99, 94)]],
    ["Ô (deitado)", "gancho O deitado, risco embaixo", ["M113 69 C91 63 87 79 111 85", "M94 102 L99 92"]],
    ["U (deitado)", "gancho U deitado: depois de N ou M, e entre K/G e R/L", ["M91 65 C111 69 113 89 93 87"]],
  ]],
  ["Vogais combinadas", "Cap. V: na ordem da pronúncia; alguns pares viram o círculo grande com marca.", [
    ["AI", "círculo grande com o traço entrando: ai, ãe", ["M97.35 60.69 a20 13 -26.6 0 1 11.63 23.25 a20 13 -26.6 0 1 -11.63 -23.25", "M98.2 62.4 L101.7 69.4"]],
    ["AÍ", "AI com risco embaixo: aí (hiato)", ["M97.35 60.69 a20 13 -26.6 0 1 11.63 23.25 a20 13 -26.6 0 1 -11.63 -23.25", "M98.2 62.4 L101.7 69.4", "M98 102 L105 91"]],
    ["AÉ", "AI com ponto embaixo: aé (hiato)", ["M97.35 60.69 a20 13 -26.6 0 1 11.63 23.25 a20 13 -26.6 0 1 -11.63 -23.25", "M98.2 62.4 L101.7 69.4", ponto(103, 96)]],
    ["U (átono)", "risco embaixo da vogal: u átono antes dela", ["M92 92 h16"]],
    ["R (círculo)", "círculo girado ao contrário: vogal + R", ["M97.35 60.69 a20 13 -26.6 0 0 -11.63 23.25 a20 13 -26.6 0 0 11.63 -23.25", "M84 66 L86 60 L91 63"]],
    ["INICIAL", "dois risquinhos embaixo: o sinal é uma inicial", ["M90 74 L97 70", "M92 80 L99 76"]],
    ["H (ponto)", "ponto: a inicial H", [ponto(100, 70)]],
    ["0", "algarismo 0", ["M100 58 C92 58 92 84 100 84 C108 84 108 58 100 58"]],
    ["1", "algarismo 1", ["M96 63 L102 58 L102 84"]],
    ["2", "algarismo 2", ["M93 64 C95 56 108 56 107 64 C106 70 96 76 93 84 L108 84"]],
    ["3", "algarismo 3", ["M93 60 C100 54 109 58 104 66 C102 69 99 70 98 70 C108 70 110 80 102 84 C98 86 94 84 92 82"]],
    ["4", "algarismo 4", ["M104 84 L104 58 L92 76 L110 76"]],
    ["5", "algarismo 5", ["M107 58 L95 58 L94 69 C104 64 110 72 106 80 C102 86 95 84 92 81"]],
    ["6", "algarismo 6", ["M106 58 C96 60 92 72 94 79 C96 86 106 86 107 78 C108 70 98 69 94 76"]],
    ["7", "algarismo 7", ["M92 58 L108 58 L98 84"]],
    ["8", "algarismo 8", ["M100 70 C92 66 94 58 100 58 C106 58 108 66 100 70 C90 74 92 84 100 84 C108 84 110 74 100 70"]],
    ["9", "algarismo 9", ["M106 66 C106 58 94 56 93 64 C92 72 104 72 106 66 L104 84"]],
    ["EA", "círculo grande com ponto dentro", ["M97.35 60.69 a20 13 -26.6 0 1 11.63 23.25 a20 13 -26.6 0 1 -11.63 -23.25", ponto(103.2, 72.3)]],
    ["IA", "círculo grande com risco dentro", ["M97.35 60.69 a20 13 -26.6 0 1 11.63 23.25 a20 13 -26.6 0 1 -11.63 -23.25", "M99.2 74.3 L106.2 70.3"]],
    ["AIA", "círculo pequeno dentro do grande", ["M97.35 60.69 a20 13 -26.6 0 1 11.63 23.25 a20 13 -26.6 0 1 -11.63 -23.25", "M101.4 68.7 a6 4 -26.6 0 1 3.6 7.2 a6 4 -26.6 0 1 -3.6 -7.2"]],
    ["EI", "círculo pequeno com ponto em cima: ei, éi", ["M98 77 a11 8 -26.6 0 1 7.16 14.31 a11 8 -26.6 0 1 -7.16 -14.31", ponto(103, 66)]],
    ["IE", "círculo pequeno com risco antes: ie", ["M98 77 a11 8 -26.6 0 1 7.16 14.31 a11 8 -26.6 0 1 -7.16 -14.31", "M90 74 L95 65"]],
    ["IEI", "círculo pequeno com risco e ponto: iei", ["M98 77 a11 8 -26.6 0 1 7.16 14.31 a11 8 -26.6 0 1 -7.16 -14.31", "M90 74 L95 65", ponto(106, 66)]],
    ["ÃO", "meio U, como o um: sobe e vira para a direita (-ão tônico)", ["M92 86 C92 73 98 66 112 66"]],
    ["ÃO (esquerda)", "meio U girado para a esquerda: segue para a direita e sobe (-ão depois de L ou R)", ["M88 86 C100 87 108 80 112 66"]],
  ]],
  ["Consoantes combinadas", "Cap. VI: duas consoantes num só traço; o E do meio não se escreve.", [
    ["TEN", "ten, den: sobe e curva para a direita", ["M84 90 C92 72 104 63 128 62"]],
    ["TEM", "tem, dem: como o TEN, mais longo", ["M58 92 C74 64 104 50 152 48"]],
    ["ENT", "ent, end: vai para a direita e curva para cima", ["M72 82 C96 85 113 76 126 58"]],
    ["MEN", "men, mem: reta mais longa que o M", ["M28 75 L172 75"]],
    ["TED", "ted, ded, det: sobe, mais longo que o D", ["M46 102 L154 28"]],
    ["DEF", "def, dev, tiv: sobe, faz a volta e desce", ["M80 90 C74 54 124 46 124 84"]],
    ["JENT", "jent, pent: desce, faz a curva e sobe", ["M94 44 C70 62 72 96 96 92 C110 88 118 74 124 58"]],
    ["SES", "dois S ligados", ["M98 50 C116 50 112 68 96 72 C114 72 110 90 92 94"]],
  ]],
];

// ---------- Maron (curso de Waldir Cury) ----------
export const maron = [
  ["Curvas", "Cada sinal já inclui a vogal: o B serve para ba, be, bi, bo, bu.", [
    ["B", "tigela", ["M80 68 C82 98 118 98 120 68"]],
    ["P", "arco para cima", ["M80 90 C82 58 118 58 120 90"]],
    ["D", "barriga à direita", ["M92 52 C124 52 124 90 92 90"]],
    ["G", "como um C", ["M112 54 C78 46 78 98 112 88"]],
    ["M", "longa e aberta, desce", ["M70 52 C100 56 120 70 130 90"]],
    ["N", "longa e aberta, sobe", ["M72 90 C80 68 100 52 128 46"]],
    ["NH", "longa e aberta, de cima para baixo", ["M80 46 C86 70 102 86 130 90"]],
    ["LH", "longa e aberta, de baixo para cima", ["M72 90 C102 86 120 70 128 46"]],
  ]],
  ["Retas", "", [
    ["T", "horizontal", ["M70 76 L130 76"]],
    ["F", "vertical", ["M100 45 L100 90"]],
    ["V", "inclinada, desce para a direita", ["M80 52 L118 90"]],
    ["K", "inclinada, desce para a esquerda", ["M120 52 L82 90"]],
  ]],
  ["Com círculo", "O círculo vem primeiro, no sentido anti-horário.", [
    ["R fraco", "círculo + vertical", ["M100 56 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 L100 90"]],
    ["RR (forte)", "círculo + horizontal", ["M88 82 a8 8 0 1 0 0 -16 a8 8 0 1 0 0 16 L130 82"]],
    ["Ç", "círculo + traço para a esquerda", ["M106.3 63.7 a8 8 0 1 0 11.4 -11.4 a8 8 0 1 0 -11.4 11.4 L80 90"]],
    ["CH", "círculo + traço para a direita", ["M92 66 a8 8 0 1 0 0 -16 a8 8 0 1 0 0 16 L118 94"]],
    ["J", "círculo embaixo, sobe", ["M91.7 85.7 a8 8 0 1 0 -11.4 -11.4 a8 8 0 1 0 11.4 11.4 L126 54"]],
  ]],
  ["Laçadas", "", [
    ["L", "sobe e depois desce", ["M100 90 C112 70 112 44 103 44 C94 44 94 70 100 90"]],
    ["Z", "desce e depois sobe", ["M108 52 C116 62 104 90 94 90 C84 90 92 62 108 52"]],
  ]],
  ["Vogais", "Um terço do tamanho. Só no começo ou no fim da palavra.", [
    ["A", "arquinho", ["M92 84 C92 72 108 72 108 84"]],
    ["E", "um c pequeno", ["M106 76 C92 72 92 92 106 88"]],
    ["I", "curva de canto", ["M92 90 C100 90 108 84 108 74"]],
    ["O", "parêntese direito", ["M96 74 C111 76 111 88 96 90"]],
    ["U", "um u pequeno", ["M92 76 C92 90 108 90 108 76"]],
  ]],
  ["Terminais", "Sinais pequenos para o fim da palavra.", [
    ["-ar -er -ir", "tracinho vertical (também -or, -ur)", ["M100 74 L100 90"]],
    ["-as -es -is", "tracinho inclinado (também -os, -us)", ["M106 78 L94 90"]],
    ["-al -el -il", "um L pequeno (também -ol, -ul)", ["M100 90 C106 82 106 72 102 72 C98 72 97 82 100 90"]],
    ["Nasal", "um Z pequeno: ã, am, em, an, en…", ["M104 73 C108 78 102 90 97 90 C92 90 96 78 104 73"]],
    ["-ão", "um n pequeno", ["M94 88 C96 79 102 76 110 78"]],
    ["-ção -são", "dois pontos", [ponto(92, 80), ponto(108, 80)]],
  ]],
];

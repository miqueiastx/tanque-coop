// ============================================================================
// PARTES DO MAMUTE DE LADO (v0.26.0) — lida por ferramentas/processar_chefes.py, que recorta
// imagens/pecas/mamute-perfil.png (completo) e mamute-sem-canos.png (mesma posição, sem o canhão
// nem os dois tubos do morteiro) e gera assets/chefes/mamute.webp e data/chefes/imagens.js. Mudou algo? Rode:
//     python ferramentas/processar_cenario.py chefes
// Pontos em PIXELS da imagem (origem no canto de cima à esquerda; a arte olha para a ESQUERDA).
// Provas em capturas/processamento/chefes/.
//
// Escreva só números, textos entre aspas simples, listas e { chaves: valores }.
// ============================================================================
export default {
  imagem: 'mamute-perfil', pasta: 'pecas',
  // Pedaços do casco que vêm da versão sem canos: a frente lisa do mantelete e a base do morteiro.
  completar: [
    { imagem: 'mamute-sem-canos', poligono: [130, 195, 600, 195, 600, 300, 505, 300, 505, 325, 130, 325] },
    { imagem: 'mamute-sem-canos', poligono: [940, 185, 1205, 185, 1205, 335, 1130, 335, 1130, 392, 940, 392] }
  ],

  // Os pixels "largura" (igual à do Mamute antigo) viram "metros" no jogo.
  largura: [250, 1240], metros: 11,
  chao: 701,                    // sola da esteira (fica no chão)
  dilatar: 0,                   // os cortes já passam pelo meio do contorno preto
  suave: true,                  // cortes com borda suave
  limparRoxo: 5,                // px: tira o fio roxo que o fundo deixa na borda do gelo e da neve

  // CANHÃO, desenhado POR CIMA do casco (porCima): o mantelete inteiro e liso fica atrás dele.
  // remover = o cano (com gelo e bobina), até a borda da luva; estender = o que fica escondido dentro da luva;
  // luva = o anel preso ao mantelete: gira com o cano mas não recua (o cano entra nela no coice).
  // mantelete = a frente do casco, de cima para baixo (a tinta da fúria do cano para ali).
  canhoes: [
    { porCima: true,
      remover: [130, 195, 505, 195, 510, 214, 516, 216.5, 524, 219, 531, 225, 536, 235, 538.5, 248, 538, 260, 534, 270, 526, 278, 516, 281, 508, 281, 508, 325, 470, 325, 470, 295, 330, 295, 330, 325, 130, 325],
      estender: [506, 220, 524, 221, 534, 226, 540, 235, 542, 248, 541, 260, 537, 270, 528, 277, 506, 277],
      luva: [510, 213, 516, 210, 524, 210, 530, 210.5, 540, 211, 548, 210, 560, 207.5, 568, 210, 575, 216, 580, 225, 582.5, 237, 582.5, 262, 580, 275, 574, 285, 566, 290, 545, 290, 527, 289, 518, 286, 508, 281, 516, 281, 526, 278, 534, 270, 538, 260, 538.5, 248, 536, 235, 531, 225, 524, 219, 516, 216.5],
      mantelete: [545, 198, 536, 203, 528, 213, 520, 228, 515, 246, 515, 260, 518, 277, 513, 290, 511, 305],
      pivo: [640, 247], boca: [163, 247], atira: true }
  ],

  // MORTEIRO DUPLO: os dois tubos, ENTRE os dois suportes. frente = suporte da frente e a chapa,
  // desenhados por cima. tubos = um por bomba (o da frente primeiro): cada um gira no seu pivô (veja COMO-PERSONALIZAR).
  morteiro: {
    remover: [935, 300, 965, 275, 1010, 258, 1040, 258, 1125, 198, 1165, 198, 1165, 222, 1210, 222, 1210, 262, 1128, 318, 1119, 342, 1094, 351, 1080, 361, 1077, 366, 1063, 377, 1040, 378, 966, 374.5, 963, 376.5, 935, 376.5],
    frente: { imagem: 'mamute-sem-canos', poligono: [946, 400, 951, 382, 955, 382, 959, 372, 975, 326, 981, 316, 990, 311, 1000, 310, 1012, 309.5, 1020, 313, 1027, 320, 1034, 332, 1054, 384, 1118, 384, 1125, 400] },
    eixo: [0.835, -0.55], culatra: [956, 366, 963, 370, 972, 369, 988, 361, 1036, 333],
    pivo: [997, 336], boca: [1139, 222], grausTubo: 35,
    tubos: [{ pivo: [997, 336], boca: [1139, 222], corta: [930, 190, 1165, 190, 1165, 238, 1152, 243, 1118, 266, 1082, 291, 1071, 300, 1069, 307, 1058, 317, 1061, 325, 1055, 332, 1037, 341, 1037, 385, 930, 385] }, { pivo: [1049, 341], em: [1030, 345], boca: [1184, 246], corta: [1165, 190, 1215, 190, 1215, 385, 1037, 385, 1037, 341, 1055, 332, 1061, 325, 1058, 317, 1069, 307, 1071, 300, 1082, 291, 1118, 266, 1152, 243, 1165, 238] }]
  },

  // RODAGEM: tudo o que fica preso ao chassi (não balança com o casco).
  rodagem: {
    // sai do casco: por baixo do para-lama e da saia, e as frestas entre a saia e o para-lama (sem a neve)
    fora: [
      [392, 712, 392, 617, 395, 615, 389, 607, 386, 590, 388, 581, 391, 577, 387, 570, 387, 565, 393, 551, 397, 544, 405, 543, 405, 535, 409, 531.5, 416, 529, 426, 522, 434, 521.5, 436, 519.5, 474, 519.5, 478, 517, 503, 496.5, 505, 495.5, 547, 495.5, 549, 502.5, 513, 502.5, 509, 504.5, 468.5, 535, 468.5, 578, 476, 584, 553, 623.5, 1088, 622, 1094, 619, 1111, 605, 1174, 566, 1176.5, 562, 1176.5, 507, 1172, 502, 1172, 495.5, 1194, 496, 1204, 500, 1213, 505, 1228, 522, 1232, 526, 1262, 528, 1262, 712],
      [577, 495.5, 626, 495.5, 626, 499.5, 612, 498, 600, 497.5, 577, 497.5],
      [632, 495.5, 697, 495.5, 699, 502.5, 632, 502.5],
      [727, 495.5, 906, 495.5, 909, 502.5, 858, 502.5, 853, 500, 824, 498.5, 816, 496.5, 806, 497, 799, 499.5, 790, 498, 782, 499, 775, 502.5, 727, 502.5],
      [939, 495.5, 1115, 495.5, 1117, 502.5, 1071, 502.5, 1060, 499.5, 1045, 497.5, 1030, 499, 1012, 497.5, 1004, 499, 996, 502.5, 939, 502.5],
      [1146, 495.5, 1173, 495.5, 1173, 502, 1146, 502]
    ],
    // chapa do queixo: é do CASCO (balança com ele), mas passa por trás da esteira. O que a esteira escondia é
    // pintado puxando a cor da "borda" (x, y de cima para baixo) para a direita, dentro do "poligono".
    atras: { poligono: [380, 524, 428, 524, 428, 623, 396, 617, 378, 612.5],
             borda: [408, 524, 404, 537, 396, 544, 391, 551, 385, 565, 385, 570, 388, 577, 384, 590, 387, 607, 393, 615, 393, 624] },
    // fundo escuro atrás da esteira de cima, da ponta da frente e entre as rodas
    sombras: [ [500, 486, 1172, 486, 1172, 512, 500, 512], [428, 552, 482, 504, 520, 504, 520, 602, 1112, 602, 1072, 638, 519, 638, 500, 680, 440, 626, 424, 598] ], corSombra: '#10161f',
    // pneus parados (a lateral que aparece de cada roda): a metade de baixo espelhada, a partir de "topo"
    pneus: { x: [519, 631, 741, 852, 962, 1073], y: 635, r: 47.5, lado: 9.5, topo: 584, copiar: [[519, 631]], corAtras: [34, 44, 56] },
    // rodas de apoio que giram: um disco só, repetido
    disco: { x: 631, y: 635, r: 47, pular: 3 },
    // discos das pontas: um pedaço limpo a partir do ângulo "setor" (um parafuso), espelhado e copiado em volta
    pontas: [ { nome: 'guia', x: 466.5, y: 585.5, r: 38.5, setor: 135, sentido: 1, achatar: 0.98, cubo: { r: 10, cor: [88, 121, 138] } },
              { nome: 'motriz', x: 1173.5, y: 563.5, r: 49.5, setor: 43, achatar: 0.93, cubo: { r: 14, cor: [88, 118, 134] }, dentes: { n: 12, r: 58, cor: [116, 144, 158], contorno: [8, 14, 24] } } ],
    // um elo limpo (x0, y0, x1, y1; sobra = px a mais de cada lado, para as curvas não abrirem fresta), a linha do meio dos elos e o pino da esquerda dele
    elo: { recorte: [541, 669, 582, 704], pino: [535.5, 691], sobra: 4, dente: [547, 685, 550, 673, 554, 670, 560, 670, 564, 675, 566, 685], faixa: [676, 684], corFaixa: [30, 28, 34] },
    passo: 40.4,
    fases: 8,                   // posições prontas das curvas (a esteira anda de passo/fases em passo/fases)
    baixo: [541.4, 691, 13],      // x do 1º pino, y, quantos elos no trecho reto
    cima: [1176, 500, 17],      // idem, da direita para a esquerda
    direita: [1066.6, 691, 1104, 683, 1140, 662, 1174, 641, 1207, 619, 1223, 603, 1233, 585, 1236, 566, 1232, 543, 1222, 526, 1207, 509, 1192, 502.5, 1176, 500],
    esquerda: [489.2, 500, 471, 505, 454, 515, 438, 530, 425, 547, 417, 566, 414, 587, 418, 608, 428, 628, 443, 647, 462, 665, 485, 680, 512, 688.5, 541.4, 691]
  },

  // Olhos: os dois do robô piloto e o do mamute, maior (semPalpebra: não pisca). A pálpebra é só do robô.
  olhos: [ { x: 754, y: 114, r: 6.5 }, { x: 776, y: 112, r: 7.5 }, { x: 381, y: 403, r: 13, semPalpebra: true } ],
  corOlhos: '#ff5a3c',
  palpebra: [746, 105, 789, 120], corPalpebra: '#88aabb',

  // Luz da bobina do canhão: presa ao cano (cano = qual), oval (rx, ry), pulsa devagar (piscar = vezes por segundo).
  luzes: [ { cano: 0, x: 373, y: 247, rx: 98, ry: 56, cor: '#4fd8ff', piscar: 0.4, minimo: 0.18, maximo: 0.6 } ],

  // Saídas de fumaça (x, y de cada escapamento; as baforadas se alternam) e ponto do motor (fumaça preta com vida baixa).
  escapamento: [1172, 342, 1219, 342],
  motor: [820, 420]
};

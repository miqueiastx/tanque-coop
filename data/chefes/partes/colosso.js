// ============================================================================
// PARTES DO COLOSSO DE LADO (v0.24.0) — lida por ferramentas/processar_chefes.py, que recorta
// imagens/pecas/colosso-perfil.png (completo) e colosso-sem-canos.png (mesma posição, sem canos
// nem tubo) e gera assets/chefes/colosso.webp e data/chefes/imagens.js. Mudou algo? Rode:
//     python ferramentas/processar_cenario.py chefes
// Pontos em PIXELS da imagem (origem no canto de cima à esquerda; a arte olha para a ESQUERDA).
// Provas em capturas/processamento/chefes/.
//
// Escreva só números, textos entre aspas simples, listas e { chaves: valores }.
// ============================================================================
export default {
  imagem: 'colosso-perfil', pasta: 'pecas',
  // Pedaços que vêm da outra imagem: o suporte do morteiro inteiro, com o de trás e o eixo.
  completar: [ { imagem: 'colosso-sem-canos', poligono: [925, 185, 1200, 185, 1200, 401, 925, 401] } ],

  // Os pixels "largura" (começo e fim da esteira) viram "metros" no jogo.
  largura: [115, 1242], metros: 10,
  chao: 701,                    // sola da esteira (fica no chão)
  dilatar: 0,                   // os cortes já passam pelo meio do contorno preto

  // CANHÕES. remover = sai do casco e vira a peça (a borda direita segue a boca do mantelete: o cano
  // entra atrás dela). estender = vai junto na peça, escondido atrás do mantelete, e cobre a emenda
  // quando o cano gira. fundo = a ponta redonda do mantelete, atrás do cano: aparece em volta dele quando o
  // cano levanta ou abaixa. mantelete = a borda da boca dele, de cima para baixo (a tinta da fúria para ali) (o furo do meio fica sempre tampado pelo cano). O furo da versão sem canos nunca aparece: a base é a da arte completa.
  canhoes: [
    { remover: [138, 200, 511, 200, 511, 218, 519, 219, 526, 223, 532, 230, 536, 239, 538.5, 250, 537.5, 262, 534, 270, 529, 276, 521, 280, 511, 281, 511, 292, 138, 292],
      estender: [505, 221, 530, 221, 540, 232, 547, 245, 547, 256, 541, 268, 531, 278, 505, 279],
      fundo: { imagem: 'colosso-sem-canos', poligono: [498, 205, 545, 205, 545, 292, 498, 292] },
      mantelete: [511, 218, 519, 219, 526, 223, 532, 230, 536, 239, 538.5, 250, 537.5, 262, 534, 270, 529, 276, 521, 280, 511, 281],
      pivo: [590, 250], boca: [150, 247], atira: true },
    { remover: [90, 336, 293, 336, 293, 356, 300, 358, 305, 363, 308.5, 371, 310.5, 380, 310, 388, 308, 395, 304, 400, 299, 403, 292, 405, 292, 414, 90, 414],
      estender: [286, 359, 303, 359, 312, 369, 316, 380, 316, 389, 311, 398, 303, 402, 286, 402],
      fundo: { imagem: 'colosso-sem-canos', poligono: [280, 345, 316, 345, 316, 414, 280, 414] },
      mantelete: [293, 356, 300, 358, 305, 363, 308.5, 371, 310.5, 380, 310, 388, 308, 395, 304, 400, 299, 403, 292, 405],
      pivo: [360, 380], boca: [101, 377], atira: true }
  ],

  // MORTEIRO: o tubo fica ENTRE os dois suportes. frente = suporte da frente e a chapa, desenhados
  // por cima do tubo. O que o suporte escondia do tubo é completado puxando a cor na direção "eixo".
  morteiro: {
    remover: [930, 300, 962, 268, 1040, 226, 1066, 232, 1128, 186, 1196, 186, 1200, 262, 1134, 312, 1120, 342, 1096, 354, 1050, 380, 1000, 377, 966, 376, 930, 366],
    frente: { imagem: 'colosso-sem-canos', poligono: [946, 400, 951, 384, 959, 384, 960, 378, 975, 337, 982, 320, 992, 311, 1006, 308, 1020, 312, 1030, 323, 1041, 350, 1054, 384, 1118, 384, 1125, 400] },
    eixo: [0.835, -0.55], culatra: [966, 354, 971, 363, 979, 371, 990, 377, 1003, 381],
    pivo: [998, 335], boca: [1162, 227], grausTubo: 35
  },

  // RODAGEM: tudo o que fica preso ao chassi (não balança com o casco).
  rodagem: {
    // sai do casco: por baixo do para-lama e da saia, e as frestas entre a saia e o para-lama
    fora: [
      [80, 712, 80, 549, 113, 549, 122, 546, 129, 530, 136, 520, 142, 512, 151, 506, 165, 498, 176, 495.5, 212, 495.5, 212, 502, 207, 506, 179, 530, 177, 535, 177, 573, 183, 577.5, 247, 610, 281, 625, 1088, 623, 1094, 620, 1111, 605, 1174, 566, 1176.5, 562, 1176.5, 507, 1172, 502, 1172, 495.5, 1194, 496, 1204, 500, 1213, 505, 1228, 522, 1232, 526, 1262, 528, 1262, 712],
      [211, 495.5, 273, 495.5, 274, 502, 211, 502], [304, 495.5, 485, 495.5, 486, 502, 304, 502], [517, 495.5, 696, 495.5, 697, 502, 517, 502],
      [727, 495.5, 909, 495.5, 910, 502, 727, 502], [940, 495.5, 1115, 495.5, 1116, 502, 940, 502], [1146, 495.5, 1173, 495.5, 1173, 502, 1146, 502]
    ],
    // fundo escuro atrás da esteira de cima e entre as rodas
    sombras: [ [212, 486, 1172, 486, 1172, 512, 212, 512], [236, 602, 1112, 602, 1072, 638, 297, 638] ], corSombra: '#1d1514',
    // pneus parados (a lateral que aparece de cada roda): a metade de baixo espelhada, a partir de "topo"
    pneus: { x: [297, 408, 519, 631, 741, 851, 963, 1073], y: 635, r: 47.5, lado: 9.5, topo: 604 },
    // rodas de apoio que giram: um disco só, repetido
    disco: { x: 631, y: 635, r: 47 },
    // discos das pontas: um pedaço limpo a partir do ângulo "setor" (um parafuso), espelhado e copiado em volta
    pontas: [ { nome: 'guia', x: 185.5, y: 565, r: 51.5, setor: 136.5, sentido: -1, achatar: 0.93, cubo: { r: 14, cor: [112, 101, 95] } },
              { nome: 'motriz', x: 1173.5, y: 563.5, r: 49.5, setor: 43, achatar: 0.93, cubo: { r: 14, cor: [112, 101, 95] }, dentes: { n: 12, r: 58, cor: [104, 95, 90], contorno: [22, 12, 10] } } ],
    // um elo limpo (x0, y0, x1, y1; sobra = px a mais de cada lado, para as curvas não abrirem fresta), a linha do meio dos elos e o pino da esquerda dele
    elo: { recorte: [340, 669, 381, 704], pino: [334, 691], sobra: 4, dente: [344, 685, 349, 669, 360, 669, 366, 685], faixa: [676, 684], corFaixa: [44, 31, 29] },
    passo: 40.4,
    fases: 8,                   // posições prontas das curvas (a esteira anda de passo/fases em passo/fases)
    baixo: [299, 691, 19],      // x do 1º pino, y, quantos elos no trecho reto
    cima: [1176, 500, 24],      // idem, da direita para a esquerda
    direita: [1066.6, 691, 1104, 683, 1140, 662, 1174, 641, 1207, 619, 1223, 603, 1233, 585, 1236, 566, 1232, 543, 1222, 526, 1207, 509, 1192, 502.5, 1176, 500],
    esquerda: [206.4, 500, 182, 502.5, 160, 512, 143, 527, 132, 547, 128, 571, 133, 595, 149, 613, 174, 631, 206, 651, 240, 671, 268, 684, 299, 691]
  },

  // Olhos do robô piloto (brilham e piscam), cor do brilho e a pálpebra [x0, y0, x1, y1].
  olhos: [ { x: 755, y: 113, r: 7 }, { x: 776, y: 111, r: 7.5 } ],
  corOlhos: '#ff5a3c',
  palpebra: [746, 104, 789, 120], corPalpebra: '#6d6560',

  // Luzes (brilho que pulsa; piscar = vezes por segundo, 0 = acesa).
  luzes: [
    { x: 599, y: 176, r: 8, cor: '#ff8a3c', piscar: 0.6 },
    { x: 675, y: 180, r: 6, cor: '#ff8a3c', piscar: 0.6, fase: 0.5 }
  ],

  // Saída de fumaça (escapamento) e ponto do motor (fumaça preta com vida baixa).
  escapamento: [1192, 428],
  motor: [820, 420]
};

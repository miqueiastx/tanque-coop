// ============================================================================
// GERADO por ferramentas/processar_chefes.py — NÃO edite à mão. Para mudar uma
// parte, ajuste data/chefes/partes/<id>.js e rode:
//   python ferramentas/processar_cenario.py chefes
// Cada chefe: atlas (assets/chefes/<id>.webp), escala (metros por pixel), e cada
// parte com o lugar no atlas [x, y, largura, altura] e onde ela estava na imagem
// original ("em", pixels). Os pontos (pivo, boca, olhos...) são da imagem original.
// ============================================================================
export default {
  colosso: {
    arquivo: 'assets/chefes/colosso.webp',
    escala: 0.008873,
    origemX: 678.5,
    chao: 701,
    corte: 0,
    cima: {
      em: [93, 54],
      atlas: [3, 3, 1170, 571]
    },
    canhoes: [
      {
        em: [138, 200],
        pivo: [590, 250],
        boca: [150, 247],
        atira: true,
        estender: [505, 221, 530, 221, 540, 232, 547, 245, 547, 256, 541, 268, 531, 278, 505, 279],
        mantelete: [511, 218, 519, 219, 526, 223, 532, 230, 536, 239, 538.5, 250, 537.5, 262, 534, 270, 529, 276, 521, 280, 511, 281],
        fundo: {
          em: [498, 205],
          atlas: [186, 781, 48, 88]
        },
        atlas: [712, 580, 410, 93]
      },
      {
        em: [90, 336],
        pivo: [360, 380],
        boca: [101, 377],
        atira: true,
        estender: [286, 359, 303, 359, 312, 369, 316, 380, 316, 389, 311, 398, 303, 402, 286, 402],
        mantelete: [293, 356, 300, 358, 305, 363, 308.5, 371, 310.5, 380, 310, 388, 308, 395, 304, 400, 299, 403, 292, 405],
        fundo: {
          em: [280, 345],
          atlas: [233, 880, 37, 70]
        },
        atlas: [3, 880, 227, 79]
      }
    ],
    morteiro: {
      em: [930, 186],
      pivo: [998, 335],
      boca: [1162, 227],
      grausTubo: 35,
      frente: {
        em: [946, 308],
        atlas: [3, 781, 180, 93]
      },
      atlas: [3, 580, 271, 195]
    },
    nichos: [],
    rodas: [
      {
        x: 297,
        y: 635,
        r: 47,
        atlas: [614, 580, 95, 95]
      },
      {
        x: 408,
        y: 635,
        r: 47,
        atlas: [614, 580, 95, 95]
      },
      {
        x: 519,
        y: 635,
        r: 47,
        atlas: [614, 580, 95, 95]
      },
      {
        x: 631,
        y: 635,
        r: 47,
        atlas: [614, 580, 95, 95]
      },
      {
        x: 741,
        y: 635,
        r: 47,
        atlas: [614, 580, 95, 95]
      },
      {
        x: 851,
        y: 635,
        r: 47,
        atlas: [614, 580, 95, 95]
      },
      {
        x: 963,
        y: 635,
        r: 47,
        atlas: [614, 580, 95, 95]
      },
      {
        x: 1073,
        y: 635,
        r: 47,
        atlas: [614, 580, 95, 95]
      },
      {
        x: 185.5,
        y: 565,
        r: 51.5,
        ponta: true,
        atlas: [400, 580, 106, 106]
      },
      {
        x: 1173.5,
        y: 563.5,
        r: 49.5,
        ponta: true,
        dentes: {
          atlas: [277, 580, 120, 120]
        },
        atlas: [509, 580, 102, 102]
      }
    ],
    esteiras: [],
    baixo: {
      em: [239, 604],
      atlas: [237, 781, 882, 80]
    },
    volta: {
      passo: 40.4,
      fases: 8,
      pino: [-6, 22],
      elo: {
        sobra: 4,
        atlas: [273, 880, 49, 35]
      },
      fita: {
        atlas: [3, 965, 1010, 35]
      },
      baixo: [299, 691, 19],
      cima: [1176, 500, 24],
      direita: [1066.6, 691, 1104, 683, 1140, 662, 1174, 641, 1207, 619, 1223, 603, 1233, 585, 1236, 566, 1232, 543, 1222, 526, 1207, 509, 1192, 502.5, 1176, 500],
      esquerda: [206.4, 500, 182, 502.5, 160, 512, 143, 527, 132, 547, 128, 571, 133, 595, 149, 613, 174, 631, 206, 651, 240, 671, 268, 684, 299, 691],
      sombras: [
        [212, 486, 1172, 486, 1172, 512, 212, 512],
        [236, 602, 1112, 602, 1072, 638, 297, 638]
      ],
      corSombra: '#1d1514'
    },
    olhos: [
      {
        x: 755,
        y: 113,
        r: 7
      },
      {
        x: 776,
        y: 111,
        r: 7.5
      }
    ],
    corOlhos: '#ff5a3c',
    palpebra: [746, 104, 789, 120],
    corPalpebra: '#6d6560',
    luzes: [
      {
        x: 599,
        y: 176,
        r: 8,
        cor: '#ff8a3c',
        piscar: 0.6
      },
      {
        x: 675,
        y: 180,
        r: 6,
        cor: '#ff8a3c',
        piscar: 0.6,
        fase: 0.5
      }
    ],
    escapamento: [1192, 428],
    motor: [820, 420]
  },
  'colosso-antigo': {
    arquivo: 'assets/chefes/colosso-antigo.webp',
    escala: 0.008889,
    origemX: 672.5,
    chao: 700,
    corte: 622,
    cima: {
      em: [85, 54],
      atlas: [3, 3, 1178, 568]
    },
    baixo: {
      em: [85, 614],
      atlas: [3, 750, 1178, 90]
    },
    canhoes: [
      {
        em: [259, 181],
        pivo: [600, 240],
        boca: [272, 228],
        atira: true,
        estender: [546, 190, 600, 190, 600, 270, 546, 270],
        atlas: [171, 577, 345, 97]
      },
      {
        em: [93, 340],
        pivo: [400, 372],
        boca: [104, 372],
        atira: true,
        estender: [352, 348, 395, 348, 395, 398, 352, 398],
        atlas: [3, 846, 306, 66]
      }
    ],
    morteiro: {
      em: [1037, 193],
      pivo: [998, 336],
      boca: [1165, 226],
      fixo: true,
      atlas: [3, 577, 165, 167]
    },
    nichos: [],
    rodas: [
      {
        em: [475, 589],
        x: 520,
        y: 634,
        r: 45,
        atlas: [519, 577, 91, 91]
      },
      {
        em: [585, 589],
        x: 630,
        y: 634,
        r: 45,
        atlas: [613, 577, 91, 91]
      },
      {
        em: [695, 589],
        x: 740,
        y: 634,
        r: 45,
        atlas: [707, 577, 91, 91]
      },
      {
        em: [805, 589],
        x: 850,
        y: 634,
        r: 45,
        atlas: [801, 577, 91, 91]
      },
      {
        em: [915, 589],
        x: 960,
        y: 634,
        r: 45,
        atlas: [895, 577, 91, 91]
      },
      {
        em: [1025, 589],
        x: 1070,
        y: 634,
        r: 45,
        atlas: [989, 577, 91, 91]
      }
    ],
    esteiras: [
      {
        em: [470, 686],
        passo: 41,
        atlas: [312, 846, 655, 14]
      }
    ],
    olhos: [
      {
        x: 758,
        y: 112,
        r: 7
      },
      {
        x: 777,
        y: 112,
        r: 7
      }
    ],
    corOlhos: '#ff5a3c',
    palpebra: [745, 103, 791, 121],
    corPalpebra: '#55534f',
    luzes: [
      {
        x: 597,
        y: 176,
        r: 8,
        cor: '#ff8a3c',
        piscar: 0.6
      },
      {
        x: 681,
        y: 181,
        r: 8,
        cor: '#ff8a3c',
        piscar: 0.6,
        fase: 0.5
      }
    ],
    escapamento: [1198, 438],
    motor: [820, 420]
  },
  fortaleza: {
    arquivo: 'assets/chefes/fortaleza.webp',
    escala: 0.008295,
    origemX: 672.5,
    chao: 700,
    corte: 0,
    cima: {
      em: [97, 54],
      atlas: [3, 3, 1150, 650]
    },
    canhoes: [
      {
        em: [365, 123],
        pivo: [640, 182],
        boca: [382, 163],
        atira: true,
        estender: [548, 138, 615, 138, 615, 206, 548, 206],
        atlas: [3, 659, 254, 87]
      }
    ],
    morteiro: {
      em: [843, 197],
      pivo: [930, 292],
      boca: [985, 214],
      grausTubo: 46,
      tubos: [{ pivo: [936, 266], em: [934, 277], boca: [977, 222], corta: [885, 272, 885, 262, 905, 235, 905, 190, 1000, 190, 1000, 222, 986, 238, 975, 249, 959, 264, 957, 272] }, { pivo: [981, 268], em: [980, 279], boca: [1020, 232], grausTubo: 43, corta: [957, 272, 959, 264, 975, 249, 986, 238, 1000, 222, 1000, 190, 1050, 190, 1050, 272] }, { pivo: [862, 264], em: [866, 279], boca: [888, 226], grausTubo: 51, corta: [848, 190, 905, 190, 905, 235, 877, 265, 853, 247] }],
      atlas: [260, 659, 201, 73]
    },
    nichos: [
      {
        em: [625, 491],
        direcao: [1, 0],
        sair: 22,
        atlas: [464, 659, 79, 45]
      },
      {
        em: [987, 497],
        direcao: [1, 0],
        sair: 22,
        atlas: [546, 659, 85, 43]
      }
    ],
    rodas: [],
    esteiras: [],
    olhos: [
      {
        x: 862,
        y: 375,
        r: 6
      },
      {
        x: 884,
        y: 375,
        r: 6
      }
    ],
    corOlhos: '#ff4a3a',
    palpebra: [852, 367, 896, 383],
    corPalpebra: '#6d6a66',
    luzes: [
      {
        x: 285,
        y: 345,
        r: 13,
        cor: '#ff3b2f',
        piscar: 1.4
      },
      {
        x: 1102,
        y: 350,
        r: 13,
        cor: '#ff3b2f',
        piscar: 1.4,
        fase: 0.5
      }
    ],
    escapamento: [983, 340],
    motor: [700, 450]
  },
  mamute: {
    arquivo: 'assets/chefes/mamute.webp',
    escala: 0.011111,
    origemX: 745,
    chao: 701,
    corte: 0,
    cima: {
      em: [129, 55],
      atlas: [3, 3, 1134, 632]
    },
    canhoes: [
      {
        em: [130, 195],
        pivo: [640, 247],
        boca: [163, 247],
        atira: true,
        estender: [506, 220, 524, 221, 534, 226, 540, 235, 542, 248, 541, 260, 537, 270, 528, 277, 506, 277],
        mantelete: [545, 198, 536, 203, 528, 213, 520, 228, 515, 246, 515, 260, 518, 277, 513, 290, 511, 305],
        porCima: true,
        luva: {
          em: [508, 207],
          atlas: [948, 828, 75, 84]
        },
        atlas: [282, 641, 413, 131]
      }
    ],
    morteiro: {
      em: [935, 198],
      pivo: [997, 336],
      boca: [1139, 222],
      grausTubo: 35,
      tubos: [{ pivo: [997, 336], boca: [1139, 222], corta: [930, 190, 1165, 190, 1165, 238, 1152, 243, 1118, 266, 1082, 291, 1071, 300, 1069, 307, 1058, 317, 1061, 325, 1055, 332, 1037, 341, 1037, 385, 930, 385] }, { pivo: [1049, 341], em: [1030, 345], boca: [1184, 246], corta: [1165, 190, 1215, 190, 1215, 385, 1037, 385, 1037, 341, 1055, 332, 1061, 325, 1058, 317, 1069, 307, 1071, 300, 1082, 291, 1118, 266, 1152, 243, 1165, 238] }],
      frente: {
        em: [946, 309],
        atlas: [765, 828, 180, 92]
      },
      atlas: [3, 641, 276, 181]
    },
    nichos: [],
    rodas: [
      {
        x: 519,
        y: 635,
        r: 47,
        atlas: [667, 828, 95, 95]
      },
      {
        x: 631,
        y: 635,
        r: 47,
        atlas: [667, 828, 95, 95]
      },
      {
        x: 741,
        y: 635,
        r: 47,
        atlas: [667, 828, 95, 95]
      },
      {
        x: 852,
        y: 635,
        r: 47,
        atlas: [667, 828, 95, 95]
      },
      {
        x: 962,
        y: 635,
        r: 47,
        atlas: [667, 828, 95, 95]
      },
      {
        x: 1073,
        y: 635,
        r: 47,
        atlas: [667, 828, 95, 95]
      },
      {
        x: 466.5,
        y: 585.5,
        r: 38.5,
        ponta: true,
        atlas: [1026, 828, 80, 80]
      },
      {
        x: 1173.5,
        y: 563.5,
        r: 49.5,
        ponta: true,
        dentes: {
          atlas: [698, 641, 120, 120]
        },
        atlas: [821, 641, 102, 102]
      }
    ],
    esteiras: [],
    baixo: {
      em: [460, 587],
      atlas: [3, 828, 661, 97]
    },
    volta: {
      passo: 40.4,
      fases: 8,
      pino: [-5.5, 22],
      elo: {
        sobra: 4,
        atlas: [3, 931, 49, 35]
      },
      fita: {
        atlas: [55, 931, 727, 35]
      },
      baixo: [541.4, 691, 13],
      cima: [1176, 500, 17],
      direita: [1066.6, 691, 1104, 683, 1140, 662, 1174, 641, 1207, 619, 1223, 603, 1233, 585, 1236, 566, 1232, 543, 1222, 526, 1207, 509, 1192, 502.5, 1176, 500],
      esquerda: [489.2, 500, 471, 505, 454, 515, 438, 530, 425, 547, 417, 566, 414, 587, 418, 608, 428, 628, 443, 647, 462, 665, 485, 680, 512, 688.5, 541.4, 691],
      sombras: [
        [500, 486, 1172, 486, 1172, 512, 500, 512],
        [428, 552, 482, 504, 520, 504, 520, 602, 1112, 602, 1072, 638, 519, 638, 500, 680, 440, 626, 424, 598]
      ],
      corSombra: '#10161f'
    },
    atras: {
      em: [378, 524],
      atlas: [926, 641, 51, 100]
    },
    olhos: [
      {
        x: 754,
        y: 114,
        r: 6.5
      },
      {
        x: 776,
        y: 112,
        r: 7.5
      },
      {
        x: 381,
        y: 403,
        r: 13,
        semPalpebra: true
      }
    ],
    corOlhos: '#ff5a3c',
    palpebra: [746, 105, 789, 120],
    corPalpebra: '#88aabb',
    luzes: [
      {
        cano: 0,
        x: 373,
        y: 247,
        rx: 98,
        ry: 56,
        cor: '#4fd8ff',
        piscar: 0.4,
        minimo: 0.18,
        maximo: 0.6
      }
    ],
    escapamento: [1172, 342, 1219, 342],
    motor: [820, 420]
  },
  'mamute-antigo': {
    arquivo: 'assets/chefes/mamute-antigo.webp',
    escala: 0.011111,
    origemX: 745,
    chao: 702,
    corte: 612,
    cima: {
      em: [75, 52],
      atlas: [3, 3, 1171, 560]
    },
    baixo: {
      em: [75, 604],
      atlas: [3, 728, 1171, 103]
    },
    canhoes: [
      {
        em: [280, 157],
        pivo: [680, 225],
        boca: [292, 215],
        atira: true,
        estender: [560, 176, 640, 176, 640, 272, 560, 272],
        atlas: [3, 569, 364, 153]
      }
    ],
    morteiro: {
      em: [982, 243],
      pivo: [1000, 322],
      boca: [1060, 268],
      fixo: true,
      atlas: [3, 837, 122, 85]
    },
    nichos: [],
    rodas: [
      {
        em: [559, 604],
        x: 597,
        y: 642,
        r: 38,
        atlas: [128, 837, 77, 77]
      },
      {
        em: [667, 604],
        x: 705,
        y: 642,
        r: 38,
        atlas: [208, 837, 77, 77]
      },
      {
        em: [779, 604],
        x: 817,
        y: 642,
        r: 38,
        atlas: [288, 837, 77, 77]
      },
      {
        em: [894, 604],
        x: 932,
        y: 642,
        r: 38,
        atlas: [368, 837, 77, 77]
      },
      {
        em: [1007, 604],
        x: 1045,
        y: 642,
        r: 38,
        atlas: [448, 837, 77, 77]
      },
      {
        em: [464, 546],
        x: 500,
        y: 582,
        r: 36,
        atlas: [528, 837, 73, 73]
      },
      {
        em: [1131, 548],
        x: 1165,
        y: 582,
        r: 34,
        atlas: [604, 837, 69, 69]
      }
    ],
    esteiras: [
      {
        em: [590, 690],
        passo: 37,
        atlas: [3, 928, 530, 13]
      }
    ],
    olhos: [
      {
        x: 777,
        y: 96,
        r: 7
      },
      {
        x: 795,
        y: 96,
        r: 7
      }
    ],
    corOlhos: '#ff4a3a',
    palpebra: [767, 88, 806, 104],
    corPalpebra: '#7d8c96',
    escapamento: [1160, 284],
    motor: [820, 420]
  },
  polvo: {
    arquivo: 'assets/chefes/polvo.webp',
    escala: 0.011601,
    origemX: 678,
    chao: 706,
    corte: 0,
    cima: {
      em: [247, 55],
      atlas: [3, 3, 863, 657]
    },
    canhoes: [
      {
        em: [237, 477],
        pivo: [520, 567],
        boca: [262, 567],
        atira: true,
        estender: [380, 502, 470, 510, 470, 625, 390, 634],
        atlas: [202, 917, 237, 187]
      }
    ],
    nichos: [],
    rodas: [],
    esteiras: [],
    olho: {
      em: [415, 241],
      vidro: [513, 350, 95, 106],
      divisa: 353,
      abre: 60,
      cor: '#ffa62b',
      raio: 120,
      atlas: [3, 917, 196, 218]
    },
    tentaculo: {
      eixo: 124,
      cortes: [0, 103, 207, 285, 360, 427, 485, 539, 592, 644, 691, 736, 781, 825, 868, 908, 946, 980, 1011, 1121],
      meias: [116, 101, 96, 89, 82, 77, 71, 65, 60, 56, 52, 48, 44, 41, 38, 35, 32, 29, 23],
      atlas: [3, 666, 1121, 245]
    },
    luzes: [
      {
        x: 752,
        y: 373,
        r: 20,
        cor: '#ff9a3a',
        piscar: 0.7
      },
      {
        x: 823,
        y: 354,
        r: 20,
        cor: '#ff9a3a',
        piscar: 0.7,
        fase: 0.15
      },
      {
        x: 889,
        y: 332,
        r: 20,
        cor: '#ff9a3a',
        piscar: 0.7,
        fase: 0.3
      },
      {
        x: 953,
        y: 311,
        r: 19,
        cor: '#ff9a3a',
        piscar: 0.7,
        fase: 0.45
      },
      {
        x: 1005,
        y: 288,
        r: 17,
        cor: '#ff9a3a',
        piscar: 0.7,
        fase: 0.6
      }
    ],
    escapamento: [1090, 378, 1030, 492],
    motor: [760, 200]
  }
};

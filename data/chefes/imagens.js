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
  }
};

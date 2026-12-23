// ============================================================================
// GERADO por ferramentas/processar_drone_pintado.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-drone abelha). Ficha de origem:
//   data/suportes/partes/abelha-pintado.js (lá estão explicados os campos)
// pecas: atlas = [x, y, largura, altura] no atlas; origem e tamanho = na imagem (px).
// ============================================================================
export default {
  arquivo: 'assets/suportes/abelha-pintado.webp',
  largura: 288,
  altura: 296,
  escala: 0.0044,
  origem: [686, 387],
  pecas: {
    corpo: {
      origem: [358, 162],
      tamanho: [564, 386],
      atlas: [3, 3, 282, 193]
    },
    suporte: {
      origem: [568, 522],
      tamanho: [180, 50],
      atlas: [3, 247, 90, 25]
    },
    arma: {
      origem: [606, 536],
      tamanho: [214, 78],
      atlas: [3, 202, 107, 39]
    },
    helice1: {
      origem: [412, 158],
      tamanho: [224, 60],
      atlas: [113, 202, 112, 30]
    },
    helice2: {
      origem: [598, 194],
      tamanho: [140, 24],
      atlas: [3, 278, 70, 12]
    },
    helice3: {
      origem: [740, 162],
      tamanho: [206, 48],
      atlas: [96, 247, 103, 24]
    },
    mini: {
      origem: [918, 468],
      tamanho: [68, 56],
      atlas: [228, 202, 34, 28]
    },
    miniAsa1: {
      origem: [922, 460],
      tamanho: [32, 32],
      atlas: [202, 247, 16, 16]
    },
    miniAsa2: {
      origem: [948, 458],
      tamanho: [22, 28],
      atlas: [221, 247, 11, 14]
    }
  },
  arma: {
    pivo: [688, 566.6],
    boca: [804, 584.8],
    grausNaArte: 8.93
  },
  lente: [796, 583, 11, 16, 0],
  mangueira: {
    de: [588, 534],
    ate: [622, 567],
    largura: 11,
    cor: '#6c6c70',
    claro: '#a3a4a8'
  },
  olhos: [
    [755, 393, 30, 33, 0],
    [873, 391, 15, 31, 0]
  ],
  palpebra: {
    cor: '#e6d8b8',
    sombra: '#b9a680'
  },
  helices: [
    {
      peca: 'helice1',
      disco: [524, 188, 110, 24, -12.9],
      volta: 41
    },
    {
      peca: 'helice2',
      disco: [667, 205, 68, 13, -4.3],
      volta: 47
    },
    {
      peca: 'helice3',
      disco: [842, 187, 102, 23, 11.1],
      volta: 44
    }
  ],
  portinha: [578, 412],
  mini: {
    centro: [950, 498],
    largura: 62,
    asas: [
      {
        peca: 'miniAsa1',
        eixo: [946, 485]
      },
      {
        peca: 'miniAsa2',
        eixo: [954, 481]
      }
    ]
  }
};

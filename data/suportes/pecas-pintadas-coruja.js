// ============================================================================
// GERADO por ferramentas/processar_drone_pintado.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-drone coruja). Ficha de origem:
//   data/suportes/partes/coruja-pintado.js (lá estão explicados os campos)
// pecas: atlas = [x, y, largura, altura] no atlas; origem e tamanho = na imagem (px).
// ============================================================================
export default {
  arquivo: 'assets/suportes/coruja-pintado.webp',
  largura: 256,
  altura: 616,
  escala: 0.0042,
  origem: [694, 382],
  pecas: {
    corpo: {
      origem: [462, 138],
      tamanho: [406, 482],
      atlas: [3, 3, 203, 241]
    },
    asaFrente: {
      origem: [300, 148],
      tamanho: [306, 286],
      atlas: [3, 250, 153, 143]
    },
    asaTras: {
      origem: [814, 176],
      tamanho: [230, 256],
      atlas: [3, 399, 115, 128]
    },
    arma: {
      origem: [634, 466],
      tamanho: [276, 154],
      atlas: [3, 533, 138, 77]
    }
  },
  arma: {
    pivo: [712, 544.1],
    boca: [880, 570.9],
    grausNaArte: 9.07
  },
  lente: [868, 569, 17, 30, 8],
  olhos: [
    [710, 285, 32, 39, 0],
    [821, 287, 18, 28, 0]
  ],
  palpebra: {
    cor: '#c08a5a',
    sombra: '#8a5a38'
  },
  asas: [
    {
      peca: 'asaTras',
      eixo: [842, 385],
      lado: 1,
      frente: false,
      chama: {
        boca: [881, 416],
        graus: -14,
        largura: 50,
        comprimento: 64
      }
    },
    {
      peca: 'asaFrente',
      eixo: [571, 383],
      lado: -1,
      frente: true,
      chama: {
        boca: [487, 418],
        graus: 24,
        largura: 54,
        comprimento: 70
      }
    }
  ]
};

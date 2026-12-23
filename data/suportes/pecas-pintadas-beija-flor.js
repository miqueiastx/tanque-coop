// ============================================================================
// GERADO por ferramentas/processar_drone_pintado.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-drone beija-flor). Ficha de origem:
//   data/suportes/partes/beija-flor-pintado.js (lá estão explicados os campos)
// pecas: atlas = [x, y, largura, altura] no atlas; origem e tamanho = na imagem (px).
// ============================================================================
export default {
  arquivo: 'assets/suportes/beija-flor-pintado.webp',
  largura: 256,
  altura: 389,
  escala: 0.0044,
  origem: [668, 372],
  pecas: {
    corpo: {
      origem: [438, 164],
      tamanho: [462, 448],
      atlas: [3, 3, 231, 224]
    },
    suporte: {
      origem: [474, 454],
      tamanho: [224, 158],
      atlas: [3, 233, 112, 79]
    },
    arma: {
      origem: [632, 496],
      tamanho: [164, 60],
      atlas: [153, 318, 82, 30]
    },
    helice1: {
      origem: [356, 162],
      tamanho: [294, 64],
      atlas: [3, 318, 147, 32]
    },
    helice2: {
      origem: [724, 174],
      tamanho: [264, 54],
      atlas: [3, 356, 132, 27]
    }
  },
  arma: {
    pivo: [692, 521.9],
    boca: [784, 533.9],
    grausNaArte: 7.43,
    aumento: 1.2
  },
  lente: [781, 533, 8, 11, 0],
  mangueira: {
    de: [615, 495],
    ate: [640, 516],
    largura: 10,
    cor: '#59616a',
    claro: '#87919b'
  },
  helices: [
    {
      peca: 'helice1',
      disco: [500, 194, 146, 25, -9.4],
      volta: 41
    },
    {
      peca: 'helice2',
      disco: [857, 199, 130, 23, 8.4],
      volta: 45
    }
  ],
  olhoMira: {
    centro: [833, 381],
    raio: 17,
    anda: 11,
    cor: '#e6ffff'
  }
};

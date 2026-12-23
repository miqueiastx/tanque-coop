// ============================================================================
// GERADO por ferramentas/processar_tanque_pintado.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-tanque rinoceronte). Ficha de origem:
//   data/veiculos/partes/rinoceronte-pintado.js
// pecas: atlas = [x, y, largura, altura] no atlas; origem = canto do recorte na imagem (px).
// rodas: centro/raio/esteira em metros do casco (x para a frente, y para cima); px = centro na imagem.
// juntas em metros (px = na imagem); esteira: trecho reto dos elos no atlas (linha/passo em px).
// caixa = [x0, y0, x1, y1] do desenho inteiro em metros.
// ============================================================================
export default {
  arquivo: 'assets/veiculos/rinoceronte-pintado.webp',
  largura: 517,
  altura: 585,
  escala: 0.0084,
  origem: [667, 435.6],
  caixa: [-2.176, -1.095, 2.453, 2.122],
  pecas: {
    casco: {
      origem: [408, 361],
      atlas: [3, 3, 511, 168]
    },
    saia: {
      origem: [408, 361],
      atlas: [3, 177, 511, 135]
    },
    torre: {
      origem: [521, 297],
      atlas: [62, 318, 259, 95]
    },
    piloto: {
      origem: [607, 219],
      atlas: [324, 318, 76, 85]
    },
    escotilha: {
      origem: [565, 234],
      atlas: [3, 456, 45, 70]
    },
    antena: {
      origem: [516, 183],
      atlas: [3, 318, 56, 132]
    },
    cano: {
      origem: [749, 333],
      atlas: [3, 532, 210, 47]
    }
  },
  rodas: {
    guia: {
      tipo: 'guia',
      centro: [-1.6254, -0.5074],
      raio: 0.2604,
      esteira: 0.294,
      atlas: [403, 318, 79, 80],
      origem: [434, 456],
      px: [473.5, 496]
    },
    motriz: {
      tipo: 'motriz',
      centro: [1.638, -0.4948],
      raio: 0.2478,
      esteira: 0.2856,
      atlas: [387, 456, 64, 64],
      origem: [830, 463],
      px: [862, 494.5]
    },
    rolete0: {
      tipo: 'rolete',
      centro: [-0.336, -0.3856],
      raio: 0.1134,
      esteira: 0.1806,
      atlas: [216, 532, 32, 32],
      origem: [611, 466],
      px: [627, 481.5]
    },
    rolete1: {
      tipo: 'rolete',
      centro: [0.5275, -0.3856],
      raio: 0.1134,
      esteira: 0.1806,
      atlas: [251, 532, 32, 32],
      origem: [714, 466],
      px: [729.8, 481.5]
    },
    apoio0: {
      tipo: 'apoio',
      centro: [-1.0836, -0.8216],
      raio: 0.2503,
      esteira: 0.2906,
      atlas: [51, 456, 64, 65],
      origem: [506, 501],
      px: [538, 533.4]
    },
    apoio1: {
      tipo: 'apoio',
      centro: [-0.5393, -0.8216],
      raio: 0.2503,
      esteira: 0.2906,
      atlas: [118, 456, 64, 65],
      origem: [571, 501],
      px: [602.8, 533.4]
    },
    apoio2: {
      tipo: 'apoio',
      centro: [0.0067, -0.8216],
      raio: 0.2503,
      esteira: 0.2906,
      atlas: [185, 456, 64, 65],
      origem: [636, 501],
      px: [667.8, 533.4]
    },
    apoio3: {
      tipo: 'apoio',
      centro: [0.5502, -0.8216],
      raio: 0.2503,
      esteira: 0.2906,
      atlas: [252, 456, 65, 65],
      origem: [700, 501],
      px: [732.5, 533.4]
    },
    apoio4: {
      tipo: 'apoio',
      centro: [1.0987, -0.8216],
      raio: 0.2503,
      esteira: 0.2906,
      atlas: [320, 456, 64, 65],
      origem: [766, 501],
      px: [797.8, 533.4]
    }
  },
  curso: 0.1,
  juntas: {
    cano: [0.798, 0.6686],
    boca: [2.436, 0.6686],
    olho: [-0.105, 1.5968, 0.042, 0.0336],
    escotilha: [-0.5628, 1.1474],
    antena: [-0.924, 1.0466],
    escape: [-2.0916, 0.5174],
    escapes: [
      [-2.0916, 0.5174],
      [-1.8564, 0.5678]
    ],
    px: {
      cano: [762, 356],
      boca: [957, 356],
      escotilha: [600, 299],
      antena: [557, 311],
      escape: [418, 374],
      escapes: [
        [418, 374],
        [446, 368]
      ],
      olho: [654.5, 245.5]
    }
  },
  esteira: {
    atlas: [286, 532, 38, 21],
    linha: 7,
    passo: 19,
    fases: 8
  }
};

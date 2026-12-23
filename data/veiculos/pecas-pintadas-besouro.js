// ============================================================================
// GERADO por ferramentas/processar_tanque_pintado.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-tanque besouro). Ficha de origem:
//   data/veiculos/partes/besouro-pintado.js
// pecas: atlas = [x, y, largura, altura] no atlas; origem = canto do recorte na imagem (px).
// rodas: centro/raio/esteira em metros do casco (x para a frente, y para cima); px = centro na imagem.
// juntas em metros (px = na imagem); esteira: trecho reto dos elos no atlas (linha/passo em px).
// caixa = [x0, y0, x1, y1] do desenho inteiro em metros.
// ============================================================================
export default {
  arquivo: 'assets/veiculos/besouro-pintado.webp',
  largura: 476,
  altura: 409,
  escala: 0.0059,
  origem: [664, 427.24],
  caixa: [-1.392, -0.825, 1.681, 1.223],
  pecas: {
    casco: {
      origem: [428, 365],
      atlas: [3, 3, 470, 173]
    },
    torre: {
      origem: [550, 300],
      atlas: [3, 182, 216, 92]
    },
    piloto: {
      origem: [607, 220],
      atlas: [222, 182, 76, 84]
    },
    escotilha: {
      origem: [565, 234],
      atlas: [164, 280, 45, 70]
    },
    cano: {
      origem: [739, 332],
      atlas: [3, 363, 210, 40]
    }
  },
  rodas: {
    guia: {
      tipo: 'guia',
      centro: [-1.0591, -0.4382],
      raio: 0.1799,
      esteira: 0.2024,
      atlas: [301, 182, 77, 77],
      origem: [446, 463],
      px: [484.5, 501.5]
    },
    motriz: {
      tipo: 'motriz',
      centro: [1.0697, -0.4264],
      raio: 0.164,
      esteira: 0.1888,
      atlas: [212, 280, 62, 63],
      origem: [814, 468],
      px: [845.3, 499.5]
    },
    rolete0: {
      tipo: 'rolete',
      centro: [-0.3103, -0.3438],
      raio: 0.0856,
      esteira: 0.1121,
      atlas: [216, 363, 35, 35],
      origem: [594, 468],
      px: [611.4, 485.5]
    },
    rolete1: {
      tipo: 'rolete',
      centro: [0.3316, -0.3438],
      raio: 0.0856,
      esteira: 0.1121,
      atlas: [254, 363, 36, 35],
      origem: [702, 468],
      px: [720.2, 485.5]
    },
    apoio0: {
      tipo: 'apoio',
      centro: [-0.6048, -0.5975],
      raio: 0.2083,
      esteira: 0.2342,
      atlas: [381, 182, 77, 77],
      origem: [523, 490],
      px: [561.5, 528.5]
    },
    apoio1: {
      tipo: 'apoio',
      centro: [0.0059, -0.5975],
      raio: 0.2083,
      esteira: 0.2342,
      atlas: [3, 280, 78, 77],
      origem: [626, 490],
      px: [665, 528.5]
    },
    apoio2: {
      tipo: 'apoio',
      centro: [0.6165, -0.5975],
      raio: 0.2083,
      esteira: 0.2342,
      atlas: [84, 280, 77, 77],
      origem: [730, 490],
      px: [768.5, 528.5]
    }
  },
  curso: 0.08,
  juntas: {
    cano: [0.5192, 0.4527],
    boca: [1.6638, 0.4527],
    olho: [-0.056, 1.0752, 0.0295, 0.0236],
    escotilha: [-0.3776, 0.7566],
    escape: [-1.2685, 0.3318],
    px: {
      cano: [752, 350.5],
      boca: [946, 350.5],
      escotilha: [600, 299],
      escape: [449, 371],
      olho: [654.5, 245]
    }
  },
  esteira: {
    atlas: [293, 363, 38, 23],
    linha: 7,
    passo: 19,
    fases: 8
  }
};

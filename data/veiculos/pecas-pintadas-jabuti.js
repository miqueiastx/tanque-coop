// ============================================================================
// GERADO por ferramentas/processar_tanque_pintado.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-tanque jabuti). Ficha de origem:
//   data/veiculos/partes/jabuti-pintado.js
// pecas: atlas = [x, y, largura, altura] no atlas; origem = canto do recorte na imagem (px).
// rodas: centro/raio/esteira em metros do casco (x para a frente, y para cima); px = centro na imagem.
// juntas em metros (px = na imagem); esteira: trecho reto dos elos no atlas (linha/passo em px).
// caixa = [x0, y0, x1, y1] do desenho inteiro em metros.
// ============================================================================
export default {
  arquivo: 'assets/veiculos/jabuti-pintado.webp',
  largura: 533,
  altura: 607,
  escala: 0.0092,
  origem: [659.5, 469.26],
  caixa: [-2.433, -1.028, 2.995, 2.321],
  pecas: {
    casco: {
      origem: [395, 380],
      atlas: [3, 3, 527, 184]
    },
    saia: {
      origem: [395, 380],
      atlas: [3, 193, 527, 153]
    },
    torre: {
      origem: [531, 291],
      atlas: [3, 352, 296, 123]
    },
    piloto: {
      origem: [620, 217],
      atlas: [302, 352, 83, 83]
    },
    escotilha: {
      origem: [577, 232],
      atlas: [388, 352, 46, 70]
    },
    cano: {
      origem: [783, 337],
      atlas: [3, 554, 202, 47]
    }
  },
  rodas: {
    guia: {
      tipo: 'guia',
      centro: [-1.8998, -0.4208],
      raio: 0.276,
      esteira: 0.3036,
      atlas: [283, 481, 65, 65],
      origem: [421, 483],
      px: [453, 515]
    },
    motriz: {
      tipo: 'motriz',
      centro: [2.0102, -0.4392],
      raio: 0.2208,
      esteira: 0.276,
      atlas: [351, 481, 53, 53],
      origem: [852, 491],
      px: [878, 517]
    },
    apoio0: {
      tipo: 'apoio',
      centro: [-1.2604, -0.7198],
      raio: 0.2852,
      esteira: 0.3588,
      atlas: [437, 352, 67, 67],
      origem: [489, 514],
      px: [522.5, 547.5]
    },
    apoio1: {
      tipo: 'apoio',
      centro: [-0.5842, -0.7198],
      raio: 0.2852,
      esteira: 0.3588,
      atlas: [3, 481, 67, 67],
      origem: [563, 514],
      px: [596, 547.5]
    },
    apoio2: {
      tipo: 'apoio',
      centro: [0.092, -0.7198],
      raio: 0.2852,
      esteira: 0.3588,
      atlas: [73, 481, 67, 67],
      origem: [636, 514],
      px: [669.5, 547.5]
    },
    apoio3: {
      tipo: 'apoio',
      centro: [0.7682, -0.7198],
      raio: 0.2852,
      esteira: 0.3588,
      atlas: [143, 481, 67, 67],
      origem: [710, 514],
      px: [743, 547.5]
    },
    apoio4: {
      tipo: 'apoio',
      centro: [1.4444, -0.7198],
      raio: 0.2852,
      esteira: 0.3588,
      atlas: [213, 481, 67, 67],
      origem: [783, 514],
      px: [816.5, 547.5]
    }
  },
  curso: 0.1,
  juntas: {
    cano: [1.2926, 1.0144],
    boca: [2.9762, 1.0144],
    olho: [-0.069, 1.9252, 0.0552, 0.0782],
    olho2: [0.115, 1.9252, 0.0552, 0.0782],
    escotilha: [-0.437, 1.594],
    px: {
      cano: [800, 359],
      boca: [983, 359],
      escotilha: [612, 296],
      olho: [652, 260],
      olho2: [672, 260]
    }
  },
  esteira: {
    atlas: [208, 554, 42, 24],
    linha: 8,
    passo: 21,
    fases: 8
  }
};

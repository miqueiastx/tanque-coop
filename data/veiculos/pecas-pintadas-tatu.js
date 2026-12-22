// ============================================================================
// GERADO por ferramentas/processar_tanque_pintado.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-tanque tatu). Ficha de origem:
//   data/veiculos/partes/tatu-pintado.js
// pecas: atlas = [x, y, largura, altura] no atlas; origem = canto do recorte na imagem (px).
// rodas: centro/raio/esteira em metros do casco (x para a frente, y para cima); px = centro na imagem.
// juntas em metros (px = na imagem); esteira: trecho reto dos elos no atlas (linha/passo em px).
// caixa = [x0, y0, x1, y1] do desenho inteiro em metros.
// ============================================================================
export default {
  arquivo: 'assets/veiculos/tatu-pintado.webp',
  largura: 518,
  altura: 510,
  escala: 0.0072,
  origem: [663, 464.33],
  caixa: [-1.836, -0.991, 2.297, 2.278],
  pecas: {
    casco: {
      origem: [408, 380],
      atlas: [3, 3, 512, 197]
    },
    torre: {
      origem: [529, 293],
      atlas: [110, 206, 258, 117]
    },
    piloto: {
      origem: [604, 148],
      atlas: [3, 206, 104, 160]
    },
    antena: {
      origem: [519, 224],
      atlas: [435, 206, 35, 88]
    },
    escotilha: {
      origem: [551, 204],
      atlas: [371, 206, 61, 98]
    },
    cano: {
      origem: [733, 328],
      atlas: [3, 450, 249, 54]
    }
  },
  rodas: {
    guia: {
      tipo: 'guia',
      centro: [-1.4184, -0.4584],
      raio: 0.2376,
      esteira: 0.2592,
      atlas: [3, 372, 72, 72],
      origem: [430, 492],
      px: [466, 528]
    },
    motriz: {
      tipo: 'motriz',
      centro: [1.4688, -0.4512],
      raio: 0.216,
      esteira: 0.2448,
      atlas: [451, 372, 66, 66],
      origem: [834, 494],
      px: [867, 527]
    },
    rolete0: {
      tipo: 'rolete',
      centro: [-0.6984, -0.3288],
      raio: 0.1224,
      esteira: 0.1332,
      atlas: [255, 450, 40, 40],
      origem: [546, 490],
      px: [566, 510]
    },
    rolete1: {
      tipo: 'rolete',
      centro: [0.7632, -0.3288],
      raio: 0.1224,
      esteira: 0.1332,
      atlas: [298, 450, 40, 40],
      origem: [749, 490],
      px: [769, 510]
    },
    apoio0: {
      tipo: 'apoio',
      centro: [-0.9432, -0.732],
      raio: 0.2376,
      esteira: 0.2556,
      atlas: [78, 372, 71, 72],
      origem: [497, 530],
      px: [532, 566]
    },
    apoio1: {
      tipo: 'apoio',
      centro: [-0.4536, -0.732],
      raio: 0.2376,
      esteira: 0.2556,
      atlas: [152, 372, 72, 72],
      origem: [564, 530],
      px: [600, 566]
    },
    apoio2: {
      tipo: 'apoio',
      centro: [0.036, -0.7248],
      raio: 0.2376,
      esteira: 0.2556,
      atlas: [227, 372, 72, 72],
      origem: [632, 529],
      px: [668, 565]
    },
    apoio3: {
      tipo: 'apoio',
      centro: [0.5328, -0.7248],
      raio: 0.2376,
      esteira: 0.2556,
      atlas: [302, 372, 72, 72],
      origem: [701, 529],
      px: [737, 565]
    },
    apoio4: {
      tipo: 'apoio',
      centro: [1.0296, -0.7248],
      raio: 0.2376,
      esteira: 0.2556,
      atlas: [377, 372, 71, 72],
      origem: [770, 529],
      px: [806, 565]
    }
  },
  curso: 0.12,
  juntas: {
    cano: [0.684, 0.7872],
    boca: [2.268, 0.7872],
    olho: [0.072, 1.7448, 0.0432, 0.0936],
    antena: [-0.8424, 1.0968],
    escotilha: [-0.4464, 1.212],
    px: {
      cano: [758, 355],
      boca: [978, 355],
      antena: [546, 312],
      escotilha: [601, 296],
      olho: [673, 222]
    }
  },
  esteira: {
    atlas: [341, 450, 160, 26],
    linha: 7.5,
    passo: 20,
    fases: 8
  }
};

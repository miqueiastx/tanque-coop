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
  escala: 0.0077,
  origem: [663, 473.53],
  caixa: [-1.964, -0.989, 2.456, 2.507],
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
      centro: [-1.5169, -0.4194],
      raio: 0.2541,
      esteira: 0.2772,
      atlas: [3, 372, 72, 72],
      origem: [430, 492],
      px: [466, 528]
    },
    motriz: {
      tipo: 'motriz',
      centro: [1.5708, -0.4117],
      raio: 0.231,
      esteira: 0.2618,
      atlas: [451, 372, 66, 66],
      origem: [834, 494],
      px: [867, 527]
    },
    rolete0: {
      tipo: 'rolete',
      centro: [-0.7469, -0.2808],
      raio: 0.1309,
      esteira: 0.1424,
      atlas: [255, 450, 40, 40],
      origem: [546, 490],
      px: [566, 510]
    },
    rolete1: {
      tipo: 'rolete',
      centro: [0.8162, -0.2808],
      raio: 0.1309,
      esteira: 0.1424,
      atlas: [298, 450, 40, 40],
      origem: [749, 490],
      px: [769, 510]
    },
    apoio0: {
      tipo: 'apoio',
      centro: [-1.0087, -0.712],
      raio: 0.2541,
      esteira: 0.2733,
      atlas: [78, 372, 71, 72],
      origem: [497, 530],
      px: [532, 566]
    },
    apoio1: {
      tipo: 'apoio',
      centro: [-0.4851, -0.712],
      raio: 0.2541,
      esteira: 0.2733,
      atlas: [152, 372, 72, 72],
      origem: [564, 530],
      px: [600, 566]
    },
    apoio2: {
      tipo: 'apoio',
      centro: [0.0385, -0.7043],
      raio: 0.2541,
      esteira: 0.2733,
      atlas: [227, 372, 72, 72],
      origem: [632, 529],
      px: [668, 565]
    },
    apoio3: {
      tipo: 'apoio',
      centro: [0.5698, -0.7043],
      raio: 0.2541,
      esteira: 0.2733,
      atlas: [302, 372, 72, 72],
      origem: [701, 529],
      px: [737, 565]
    },
    apoio4: {
      tipo: 'apoio',
      centro: [1.1011, -0.7043],
      raio: 0.2541,
      esteira: 0.2733,
      atlas: [377, 372, 71, 72],
      origem: [770, 529],
      px: [806, 565]
    }
  },
  curso: 0.12,
  juntas: {
    cano: [0.7315, 0.9127],
    boca: [2.4255, 0.9127],
    olho: [0.077, 1.9368, 0.0462, 0.1001],
    antena: [-0.9009, 1.2438],
    escotilha: [-0.4774, 1.367],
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

// ============================================================================
// GERADO por ferramentas/processar_tanque_pintado.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-tanque lebre). Ficha de origem:
//   data/veiculos/partes/lebre-pintado.js
// pecas: atlas = [x, y, largura, altura] no atlas; origem = canto do recorte na imagem (px).
// rodas: centro/raio/esteira em metros do casco (x para a frente, y para cima); px = centro na imagem.
// juntas em metros (px = na imagem); esteira: trecho reto dos elos no atlas (linha/passo em px).
// caixa = [x0, y0, x1, y1] do desenho inteiro em metros.
// ============================================================================
export default {
  arquivo: 'assets/veiculos/lebre-pintado.webp',
  largura: 528,
  altura: 774,
  escala: 0.0072,
  origem: [672, 501.67],
  caixa: [-2.002, -0.902, 1.958, 2.712],
  pecas: {
    casco: {
      origem: [410, 364],
      atlas: [3, 3, 522, 238]
    },
    saia: {
      origem: [410, 364],
      atlas: [3, 247, 521, 191]
    },
    asa: {
      origem: [394, 342],
      atlas: [3, 694, 119, 74]
    },
    torre: {
      origem: [531, 265],
      atlas: [121, 444, 266, 133]
    },
    piloto: {
      origem: [594, 125],
      atlas: [3, 444, 115, 157]
    },
    escotilha: {
      origem: [539, 168],
      atlas: [390, 444, 69, 110]
    },
    antena: {
      origem: [528, 206],
      atlas: [462, 444, 33, 101]
    },
    cano: {
      origem: [765, 314],
      atlas: [193, 694, 179, 55]
    }
  },
  rodas: {
    guia: {
      tipo: 'guia',
      centro: [-1.4184, -0.276],
      raio: 0.2736,
      esteira: 0.3024,
      atlas: [3, 607, 81, 81],
      origem: [435, 500],
      px: [475, 540]
    },
    motriz: {
      tipo: 'motriz',
      centro: [1.5156, -0.3336],
      raio: 0.216,
      esteira: 0.2376,
      atlas: [125, 694, 65, 65],
      origem: [850, 516],
      px: [882.5, 548]
    },
    apoio0: {
      tipo: 'apoio',
      centro: [-0.8532, -0.6072],
      raio: 0.2736,
      esteira: 0.306,
      atlas: [87, 607, 81, 81],
      origem: [513, 546],
      px: [553.5, 586]
    },
    apoio1: {
      tipo: 'apoio',
      centro: [-0.2398, -0.6072],
      raio: 0.2736,
      esteira: 0.306,
      atlas: [171, 607, 81, 81],
      origem: [598, 546],
      px: [638.7, 586]
    },
    apoio2: {
      tipo: 'apoio',
      centro: [0.3737, -0.6072],
      raio: 0.2736,
      esteira: 0.306,
      atlas: [255, 607, 81, 81],
      origem: [683, 546],
      px: [723.9, 586]
    },
    apoio3: {
      tipo: 'apoio',
      centro: [0.9864, -0.6072],
      raio: 0.2736,
      esteira: 0.306,
      atlas: [339, 607, 81, 81],
      origem: [769, 546],
      px: [809, 586]
    }
  },
  curso: 0.1,
  juntas: {
    cano: [0.7632, 1.164],
    boca: [1.9368, 1.164],
    olho: [-0.1008, 2.172, 0.0576, 0.0828],
    olho2: [0.0864, 2.172, 0.036, 0.072],
    bocas: [
      [1.9368, 1.254],
      [1.9368, 1.074]
    ],
    escotilha: [-0.576, 1.6824],
    antena: [-0.8928, 1.452],
    asa: [-1.3104, 0.66],
    escape: [-1.8288, 0.6312],
    px: {
      cano: [778, 340],
      boca: [941, 340],
      bocas: [
        [941, 327.5],
        [941, 352.5]
      ],
      escotilha: [592, 268],
      antena: [548, 300],
      asa: [490, 410],
      escape: [418, 414],
      olho: [658, 200],
      olho2: [684, 200]
    }
  },
  esteira: {
    atlas: [375, 694, 96, 26],
    linha: 12.5,
    passo: 24,
    fases: 8
  }
};

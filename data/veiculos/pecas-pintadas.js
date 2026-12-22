// ============================================================================
// GERADO por ferramentas/processar_pintado.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado). Ficha de origem:
//   data/veiculos/partes/tita-pintado.js
// pecas: atlas = [x, y, largura, altura] no atlas; origem = canto do recorte na imagem;
//   pivo = junta (pixels da imagem; sem pivo = articulação do lançador, a "torre" da ficha);
//   giro = ângulo da peça na arte (radianos). esqueleto: juntas em metros do desenho.
// ============================================================================
export default {
  tita: {
    arquivo: 'assets/veiculos/tita-pintado.webp',
    largura: 310,
    altura: 1066,
    escala: 0.0062,
    origem: [693, 375],
    esqueleto: {
      ombroF: [-0.155, 0.7006],
      ombroT: [-0.062, 0.6758],
      quadrilF: [-0.1302, -0.3906],
      quadrilT: [0.0558, -0.3658],
      pescoco: [0.093, 1.2338],
      giroTronco: [-0.0186, -0.093],
      braco: 0.4902,
      antebraco: 0.7095,
      punho: 0.1845,
      bracoF: -1.8925,
      antebracoF: -1.2534,
      bracoT: -1.8425,
      antebracoT: -1.4034,
      coxa: 0.5828,
      canela: 0.7162,
      dedos: [0.2604, -0.279],
      peAltura: 0.3286,
      peX: -0.1488,
      bocaisMochila: [
        [-0.9176, 0.0806],
        [-0.6076, 0.093]
      ],
      propulsorCanela: [-0.3767, -0.4349],
      angCanela: 3.0142,
      olho: [0.6076, 0.7378, 0.0434, 0.0682],
      pontas: [
        [-0.4278, 1.6554],
        [-0.372, 1.6554],
        [-0.3162, 1.6554],
        [-0.4092, 1.55],
        [-0.3534, 1.55],
        [-0.3038, 1.55],
        [-0.3968, 1.4508],
        [-0.3472, 1.4508],
        [-0.2914, 1.4508]
      ],
      raioPonta: 0.0285
    },
    pecas: {
      tronco: {
        origem: [523, 147],
        giro: 0,
        pivo: [693, 375],
        atlas: [3, 3, 304, 265]
      },
      cabeca: {
        origem: [661, 70],
        giro: 0,
        pivo: [708, 176],
        atlas: [3, 469, 128, 145]
      },
      lancador: {
        origem: [502, 87],
        giro: 0.2247,
        atlas: [3, 739, 162, 104]
      },
      saia: {
        origem: [622, 380],
        giro: 0,
        pivo: [672, 438],
        atlas: [136, 620, 160, 110]
      },
      coxa: {
        origem: [632, 398],
        giro: 0,
        pivo: [672, 438],
        atlas: [142, 274, 140, 160]
      },
      joelho: {
        origem: [646, 503],
        giro: -0.2093,
        pivo: [672, 532],
        atlas: [91, 929, 55, 58]
      },
      joelheira: {
        origem: [692, 506],
        giro: -0.1046,
        pivo: [672, 532],
        atlas: [3, 849, 66, 74]
      },
      canela: {
        origem: [598, 506],
        giro: -0.2093,
        pivo: [672, 532],
        atlas: [134, 469, 135, 145]
      },
      tornozelo: {
        origem: [624, 621],
        giro: -0.2093,
        pivo: [648, 645],
        atlas: [60, 1006, 48, 48]
      },
      calcanhar: {
        origem: [597, 627],
        giro: 0,
        pivo: [648, 645],
        atlas: [72, 849, 151, 71]
      },
      dedos: {
        origem: [664, 647],
        giro: 0,
        pivo: [690, 690],
        atlas: [149, 929, 114, 54]
      },
      ombreira: {
        origem: [591, 180],
        giro: 0,
        pivo: [668, 262],
        atlas: [3, 620, 130, 113]
      },
      braco: {
        origem: [605, 254],
        giro: -0.3218,
        pivo: [668, 262],
        atlas: [168, 739, 92, 87]
      },
      cotovelo: {
        origem: [616, 310],
        giro: -0.3218,
        pivo: [643, 337],
        atlas: [3, 1006, 54, 54]
      },
      antebraco: {
        origem: [585, 283],
        giro: -1.2534,
        pivo: [643, 337],
        atlas: [3, 274, 136, 189]
      },
      punho: {
        origem: [645, 433],
        giro: -1.2534,
        pivo: [688, 474],
        atlas: [3, 929, 85, 71]
      }
    }
  }
};

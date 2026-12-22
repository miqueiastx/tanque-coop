// ============================================================================
// GERADO por ferramentas/processar_pintado.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado). Ficha de origem:
//   data/veiculos/partes/tita-pintado.js
// pecas: atlas = [x, y, largura, altura] no atlas; origem = canto do recorte na imagem;
//   pivo = junta (pixels da imagem);
//   giro = ângulo da peça na arte (radianos). esqueleto: juntas em metros do desenho.
// caixa = [x0, y0, x1, y1] do desenho inteiro em metros do desenho.
// ============================================================================
export default {
  tita: {
    arquivo: 'assets/veiculos/tita-pintado.webp',
    largura: 310,
    altura: 1067,
    escala: 0.00694,
    origem: [693, 409.82],
    esqueleto: {
      ombroF: [-0.1735, 1.0259],
      ombroT: [-0.0694, 0.9981],
      quadrilF: [-0.1457, -0.1956],
      quadrilT: [0.0625, -0.1678],
      pescoco: [0.1041, 1.6227],
      giroTronco: [-0.0208, 0.1376],
      braco: 0.5487,
      antebraco: 0.7942,
      punho: 0.2066,
      bracoF: -1.8925,
      antebracoF: -1.2534,
      bracoT: -1.8425,
      antebracoT: -1.4034,
      coxa: 0.6524,
      canela: 0.8017,
      dedos: [0.2915, -0.3123],
      peAltura: 0.3678,
      peX: -0.1666,
      bocaisMochila: [
        [-1.0271, 0.3319],
        [-0.6801, 0.3458]
      ],
      propulsorCanela: [-0.4216, -0.4869],
      angCanela: 3.0142,
      olho: [0.6801, 1.0675, 0.0486, 0.0763],
      pontas: [
        [-0.4789, 2.0946],
        [-0.4164, 2.0946],
        [-0.3539, 2.0946],
        [-0.458, 1.9767],
        [-0.3956, 1.9767],
        [-0.3401, 1.9767],
        [-0.4442, 1.8656],
        [-0.3886, 1.8656],
        [-0.3262, 1.8656]
      ],
      raioPonta: 0.0319,
      lancador: [-0.6454, 1.6505],
      bocaLancador: [-0.3123, 1.9836]
    },
    caixa: [-1.326, -2.021, 0.93, 2.358],
    pecas: {
      tronco: {
        origem: [523, 147],
        giro: 0,
        pivo: [693, 409.82],
        atlas: [3, 3, 304, 267]
      },
      cabeca: {
        origem: [661, 70],
        giro: 0,
        pivo: [708, 176],
        atlas: [3, 470, 128, 145]
      },
      lancador: {
        origem: [502, 87],
        giro: 0.2247,
        pivo: [600, 172],
        atlas: [3, 740, 162, 104]
      },
      saia: {
        origem: [622, 380],
        giro: 0,
        pivo: [672, 438],
        atlas: [133, 621, 160, 110]
      },
      coxa: {
        origem: [632, 398],
        giro: 0,
        pivo: [672, 438],
        atlas: [142, 276, 140, 174]
      },
      joelho: {
        origem: [646, 503],
        giro: -0.2093,
        pivo: [672, 532],
        atlas: [157, 930, 55, 58]
      },
      joelheira: {
        origem: [692, 506],
        giro: -0.2093,
        pivo: [672, 532],
        atlas: [3, 850, 66, 74]
      },
      canela: {
        origem: [598, 506],
        giro: -0.2093,
        pivo: [672, 532],
        atlas: [134, 470, 135, 145]
      },
      tornozelo: {
        origem: [624, 621],
        giro: -0.2093,
        pivo: [648, 645],
        atlas: [178, 1007, 48, 48]
      },
      calcanhar: {
        origem: [597, 627],
        giro: 0,
        pivo: [648, 645],
        atlas: [3, 930, 151, 71]
      },
      dedos: {
        origem: [663, 647],
        giro: 0,
        pivo: [690, 690],
        atlas: [3, 1007, 115, 54]
      },
      ombreira: {
        origem: [592, 180],
        giro: 0,
        pivo: [668, 262],
        atlas: [3, 621, 127, 113]
      },
      braco: {
        origem: [604, 253],
        giro: -0.3218,
        pivo: [668, 262],
        atlas: [168, 740, 93, 88]
      },
      cotovelo: {
        origem: [616, 310],
        giro: -0.3218,
        pivo: [643, 337],
        atlas: [121, 1007, 54, 54]
      },
      antebraco: {
        origem: [584, 283],
        giro: -1.2534,
        pivo: [643, 337],
        atlas: [3, 276, 136, 188]
      },
      punho: {
        origem: [645, 433],
        giro: -1.2534,
        pivo: [688, 474],
        atlas: [72, 850, 85, 72]
      }
    }
  }
};

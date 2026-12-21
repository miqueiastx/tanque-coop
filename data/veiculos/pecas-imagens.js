// ============================================================================
// GERADO por ferramentas/processar_pecas.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pecas).
// Onde cada peça recortada ficou no atlas: atlas = [x, y, largura, altura] no atlas;
// origem = canto de cima à esquerda do recorte, em pixels da imagem original (os pontos
// da ficha data/veiculos/partes/<id>.js estão nessas coordenadas).
// ============================================================================
export default {
  tita: {
    arquivo: 'assets/veiculos/tita-pecas.webp',
    largura: 321,
    altura: 2033,
    pecas: {
      tronco: {
        atlas: [3, 3, 315, 383],
        origem: [113, 41]
      },
      piloto: {
        atlas: [3, 1771, 155, 139],
        origem: [525, 93]
      },
      cabeca: {
        atlas: [3, 1465, 147, 151],
        origem: [765, 73]
      },
      lancador: {
        atlas: [3, 1622, 183, 143],
        origem: [1021, 93]
      },
      mochila: {
        atlas: [3, 392, 211, 231],
        origem: [113, 469]
      },
      bracoFrente: {
        atlas: [3, 866, 147, 219],
        origem: [433, 285]
      },
      bracoTras: {
        atlas: [153, 866, 131, 219],
        origem: [637, 285]
      },
      antebracoFrente: {
        atlas: [3, 629, 199, 231],
        origem: [1021, 293]
      },
      punho: {
        atlas: [205, 1916, 113, 104],
        origem: [1107, 420]
      },
      antebracoTras: {
        atlas: [3, 1280, 143, 179],
        origem: [833, 309]
      },
      coxa: {
        atlas: [3, 1091, 179, 183],
        origem: [601, 529]
      },
      canela: {
        atlas: [149, 1280, 143, 179],
        origem: [397, 533]
      },
      pe: {
        atlas: [3, 1916, 199, 111],
        origem: [849, 605]
      }
    }
  }
};

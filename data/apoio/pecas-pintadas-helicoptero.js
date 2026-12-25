// ============================================================================
// GERADO por ferramentas/processar_torre_aereo.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-aereo helicoptero). Ficha de origem:
//   data/apoio/partes/helicoptero-pintado.js (lá estão explicados os campos)
// pecas: atlas = [x, y, largura, altura] no atlas; origem e tamanho = na imagem (px).
// ============================================================================
export default {
  arquivo: 'assets/apoio/helicoptero-pintado.webp',
  largura: 545,
  altura: 379,
  escala: 0.00564,
  saida: [716, 525],
  rotor: {
    cubo: [757, 173],
    raio: 450,
    graus: 7.8,
    altura: 0.12,
    pas: 4
  },
  cauda: {
    cubo: [186, 292],
    raio: 112
  },
  olhos: [
    [929, 372.5, 11.5, 14],
    [965.5, 371, 9, 13.5]
  ],
  visor: '#33434a',
  pecas: {
    corpo: {
      origem: [140, 134],
      tamanho: [1078, 544],
      atlas: [3, 3, 539, 272]
    },
    pa: {
      origem: [302, 102],
      tamanho: [416, 84],
      atlas: [78, 281, 208, 42]
    },
    cauda: {
      origem: [118, 198],
      tamanho: [144, 184],
      atlas: [3, 281, 72, 92]
    }
  }
};

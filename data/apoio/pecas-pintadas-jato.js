// ============================================================================
// GERADO por ferramentas/processar_torre_aereo.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-aereo jato). Ficha de origem:
//   data/apoio/partes/jato-pintado.js (lá estão explicados os campos)
// pecas: atlas = [x, y, largura, altura] no atlas; origem e tamanho = na imagem (px).
// ============================================================================
export default {
  arquivo: 'assets/apoio/jato-pintado.webp',
  largura: 532,
  altura: 212,
  escala: 0.0059,
  saida: [690, 418],
  chama: {
    boca: [238, 410],
    meia: 40,
    comprimento: 150
  },
  olhos: [
    [903, 311, 7.5, 10],
    [927.5, 311, 6, 10]
  ],
  visor: '#2d5468',
  pecas: {
    corpo: {
      origem: [204, 142],
      tamanho: [1052, 406],
      atlas: [3, 3, 526, 203]
    }
  }
};

// ============================================================================
// GERADO por ferramentas/processar_torre_aereo.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-aereo bombardeiro). Ficha de origem:
//   data/apoio/partes/bombardeiro-pintado.js (lá estão explicados os campos)
// pecas: atlas = [x, y, largura, altura] no atlas; origem e tamanho = na imagem (px).
// ============================================================================
export default {
  arquivo: 'assets/apoio/bombardeiro-pintado.webp',
  largura: 630,
  altura: 257,
  escala: 0.0056,
  saida: [742, 505],
  helices: [
    {
      peca: 'pa',
      cone: 'cone1',
      cubo: [838, 404],
      rx: 62,
      ry: 121
    },
    {
      peca: 'pa',
      cone: 'cone2',
      cubo: [982, 415],
      rx: 57,
      ry: 111
    }
  ],
  porta: {
    y: 519
  },
  olhos: [
    [990, 241.5, 7, 9.3],
    [1012.5, 241.5, 5.8, 9]
  ],
  visor: '#3b4a50',
  pecas: {
    corpo: {
      origem: [42, 154],
      tamanho: [1248, 374],
      atlas: [3, 3, 624, 187]
    },
    bandeja: {
      origem: [564, 514],
      tamanho: [394, 62],
      atlas: [21, 196, 197, 31]
    },
    tampa: {
      origem: [572, 464],
      tamanho: [336, 62],
      atlas: [221, 196, 168, 31]
    },
    pa: {
      origem: [824, 278],
      tamanho: [30, 110],
      atlas: [3, 196, 15, 55]
    },
    cone1: {
      origem: [822, 376],
      tamanho: [60, 58],
      atlas: [392, 196, 30, 29]
    },
    cone2: {
      origem: [966, 386],
      tamanho: [56, 56],
      atlas: [425, 196, 28, 28]
    }
  }
};

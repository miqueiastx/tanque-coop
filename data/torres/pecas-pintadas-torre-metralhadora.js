// ============================================================================
// GERADO por ferramentas/processar_torre_aereo.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-torre torre-metralhadora). Ficha de origem:
//   data/torres/partes/torre-metralhadora-pintado.js (lá estão explicados os campos)
// pecas: atlas = [x, y, largura, altura] no atlas; origem e tamanho = na imagem (px).
// ============================================================================
export default {
  arquivo: 'assets/torres/torre-metralhadora-pintado.webp',
  largura: 409,
  altura: 266,
  escala: 0.0044,
  escalaBaseY: 1.15,
  pivo: [641, 282.5],
  boca: [959, 282.5],
  meia: 341,
  lampada: [697, 176, 15, 18],
  seteira: [650, 507, 78, 13],
  pecas: {
    base: {
      origem: [236, 334],
      tamanho: [806, 312],
      atlas: [3, 3, 403, 156]
    },
    cupula: {
      origem: [420, 154],
      tamanho: [394, 190],
      atlas: [3, 165, 197, 95]
    },
    lampada: {
      origem: [676, 156],
      tamanho: [38, 40],
      atlas: [369, 165, 19, 20]
    },
    cano: {
      origem: [638, 246],
      tamanho: [326, 74],
      atlas: [203, 165, 163, 37]
    }
  }
};

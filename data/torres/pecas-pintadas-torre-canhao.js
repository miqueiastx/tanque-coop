// ============================================================================
// GERADO por ferramentas/processar_torre_aereo.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py pintado-torre torre-canhao). Ficha de origem:
//   data/torres/partes/torre-canhao-pintado.js (lá estão explicados os campos)
// pecas: atlas = [x, y, largura, altura] no atlas; origem e tamanho = na imagem (px).
// ============================================================================
export default {
  arquivo: 'assets/torres/torre-canhao-pintado.webp',
  largura: 409,
  altura: 266,
  escala: 0.0061,
  escalaBaseY: 1,
  pivo: [641, 282],
  boca: [1035, 282],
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
      origem: [460, 154],
      tamanho: [354, 190],
      atlas: [3, 165, 177, 95]
    },
    lampada: {
      origem: [676, 156],
      tamanho: [38, 40],
      atlas: [388, 165, 19, 20]
    },
    cano: {
      origem: [638, 248],
      tamanho: [404, 70],
      atlas: [183, 165, 202, 35]
    }
  }
};

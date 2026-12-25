// ============================================================================
// JATO PINTADO (v0.23.0, especial da Lebre) — campos comuns em helicoptero-pintado.js.
//     python ferramentas/processar_cenario.py pintado-aereo jato
//   saida  ponto da arte que cai no centro da aeronave (os tiros saem 1,2 m à frente dele, na direção da mira)
//   chama  boca da turbina, meia altura e comprimento da chama (desenhada pelo jogo)
// ============================================================================
export default {
  id: 'jato',
  imagens: { limpo: 'pecas/jato-limpo' },
  reduzir: 0.5,
  contorno: { cor: [38, 28, 30], largura: 3 },

  escala: 0.0059,
  saida: [690, 418],
  chama: { boca: [238, 410], meia: 40, comprimento: 150 },
  olhos: [[903, 311, 7.5, 10], [927.5, 311, 6, 10]],
  visor: '#2d5468',

  pecas: { corpo: { fonte: 'limpo' } }
};

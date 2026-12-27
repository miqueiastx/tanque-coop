// ============================================================================
// MAMUTE ANTIGO (três quartos, até a v0.25): reserva, chave "Chefões antigos" do laboratório. O de agora é
// mamute.js. PARTES DA IMAGEM — lida por ferramentas/processar_chefes.py
// (veja o cabeçalho de data/chefes/partes/colosso-antigo.js: o que cada campo quer dizer
// e como rodar). Pontos em PIXELS de imagens/chefes/mamute.jpeg.
// ============================================================================
export default {
  imagem: 'mamute',
  largura: [250, 1240], metros: 11,
  chao: 702,
  corte: 612,

  canhoes: [
    { remover: [283, 160, 470, 165, 560, 175, 560, 272, 520, 272, 505, 292, 470, 292, 470, 282, 375, 282, 365, 306, 283, 306],
      estender: [560, 176, 640, 176, 640, 272, 560, 272],
      pivo: [680, 225], boca: [292, 215], atira: true }
  ],

  // Morteiro duplo de bombas de gelo (os dois tubos; o suporte fica no casco).
  morteiro: {
    remover: [985, 292, 1014, 254, 1046, 246, 1096, 262, 1100, 288, 1082, 318, 1050, 324, 1020, 320],
    pivo: [1000, 322], boca: [1060, 268], fixo: true
  },

  rodas: [
    { x: 597, y: 642, r: 38, espelhar: true },
    { x: 705, y: 642, r: 38, espelhar: true },
    { x: 817, y: 642, r: 38, espelhar: true },
    { x: 932, y: 642, r: 38, espelhar: true },
    { x: 1045, y: 642, r: 38, espelhar: true },
    { x: 500, y: 582, r: 36 },
    { x: 1165, y: 582, r: 34 }
  ],

  esteiras: [
    { recorte: [590, 690, 1120, 703], passo: 0 }
  ],

  olhos: [ { x: 777, y: 96, r: 7 }, { x: 795, y: 96, r: 7 } ],
  corOlhos: '#ff4a3a',
  palpebra: [767, 88, 806, 104], corPalpebra: '#7d8c96',

  escapamento: [1160, 284],
  motor: [820, 420]
};

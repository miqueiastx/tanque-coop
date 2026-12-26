// ============================================================================
// PARTES DA IMAGEM DO POLVO-ROBÔ (v0.32.0) — lida por ferramentas/processar_chefes.py
// (cabeçalho de data/chefes/partes/colosso.js: o que cada campo quer dizer e como rodar).
// Pontos em PIXELS de imagens/pecas/polvo-fechado.png. A cabeça não anda: sem rodas nem esteira.
// ============================================================================
export default {
  imagem: 'polvo-fechado', pasta: 'pecas', suave: true,
  largura: [247, 1109], metros: 10,
  chao: 706,

  // o cano da frente entra na gola ao atirar (coice)
  canhoes: [
    { remover: [240, 480, 340, 480, 388, 497, 425, 515, 443, 550, 446, 575, 440, 605, 425, 626, 398, 636, 345, 634, 330, 652, 240, 660],
      estender: [380, 502, 470, 510, 470, 625, 390, 634],
      pivo: [520, 567], boca: [262, 567], atira: true }
  ],

  // Olho: a mesma cabeça com o olho aberto. vidro = [centro x, centro y, raio x, raio y] do que muda entre as duas imagens;
  // divisa = altura em que as duas pálpebras se encontram; abre = quantos pixels cada pálpebra anda.
  olho: { imagem: 'polvo-aberto', vidro: [513, 350, 95, 106], divisa: 353, abre: 60, cor: '#ffa62b', raio: 120 },

  // Tentáculo reto: fatias entre os "cortes" (x, nas emendas dos anéis; a primeira tem o flange, a última é a garra).
  tentaculo: { imagem: 'polvo-tentaculo', metros: 13, eixo: 384,
    cortes: [51, 165, 280, 367, 450, 524, 588, 648, 707, 765, 817, 867, 917, 965, 1013, 1057, 1100, 1137, 1172, 1293] },

  // vigias acesas do lado
  luzes: [
    { x: 752, y: 373, r: 20, cor: '#ff9a3a', piscar: 0.7 },
    { x: 823, y: 354, r: 20, cor: '#ff9a3a', piscar: 0.7, fase: 0.15 },
    { x: 889, y: 332, r: 20, cor: '#ff9a3a', piscar: 0.7, fase: 0.3 },
    { x: 953, y: 311, r: 19, cor: '#ff9a3a', piscar: 0.7, fase: 0.45 },
    { x: 1005, y: 288, r: 17, cor: '#ff9a3a', piscar: 0.7, fase: 0.6 }
  ],

  escapamento: [1090, 378, 1030, 492],
  motor: [760, 200]
};

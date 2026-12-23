// ============================================================================
// BEIJA-FLOR PINTADO (v0.21.0) — de onde sai cada peça do drone pintado.
// Lido por ferramentas/processar_drone_pintado.py:
//     python ferramentas/processar_cenario.py pintado-drone beija-flor
// que gera assets/suportes/beija-flor-pintado.webp (atlas) e data/suportes/pecas-pintadas-beija-flor.js.
// Os campos comuns estão explicados em abelha-pintado.js. Tudo em PIXELS da imagem.
// Novidades: semDiferenca = a peça é o polígono, sem comparar com outra imagem (a arma cinza sobre o esqui
// cinza abriria buracos); contornar = linha escura em volta da peça toda; retoques = tapa o entalhe do cubo.
// ============================================================================
export default {
  id: 'beija-flor',
  imagens: {
    original: 'garagem/vitrine-drone', limpa: 'pecas/beija-flor-limpa',
    semArma: 'pecas/beija-flor-sem-arma', semHelices: 'pecas/beija-flor-sem-helices'
  },
  alinhar: [['original', 'limpa', [470, 300, 880, 480]], ['limpa', 'semArma', [470, 300, 880, 480]], ['semArma', 'semHelices', [470, 300, 880, 480]]],
  limiar: 40,
  reduzir: 0.5,
  franjaSuave: true,        // borda arroxeada: tira só o magenta, sem trocar pela cor da linha

  escala: 0.0044,           // metros do jogo por pixel (só o desenho)
  origem: [668, 372],       // o pixel que fica no centro do drone
  contorno: { cor: [46, 28, 30], largura: 2.2 },

  pecas: {
    // o cubo de cada motor tem um entalhe rosado onde a pá encaixava: tapado aqui
    corpo: { fonte: 'semHelices', retoques: [
      { poligono: [485, 188, 494, 188, 494, 204, 487, 203, 484, 197], cor: [205, 211, 218] }, { linha: [483.5, 187, 483, 196, 485.5, 203], largura: 4 },
      { poligono: [842, 192, 851, 192, 851, 206, 845, 205, 842, 200], cor: [205, 211, 218] }, { linha: [842, 191, 841.5, 198, 842.5, 204], largura: 4 }
    ] },
    // esqui da frente inteiro: fica POR CIMA da arma (o de trás está no corpo, por baixo dela)
    suporte: { fonte: 'semArma', semContorno: true, poligono: [476, 545, 500, 545, 520, 560, 524, 530, 545, 495, 558, 478, 559, 466, 565, 459, 576, 458,
      588, 464, 596, 475, 596, 484, 590, 489, 582, 490, 560, 520, 545, 545, 542, 566, 618, 576, 624, 545, 634, 515, 648, 498, 653, 489, 650, 480, 654, 473,
      665, 470, 680, 475, 691, 485, 694, 494, 690, 502, 678, 503, 662, 525, 650, 555, 646, 580, 664, 580, 680, 568, 694, 574, 694, 588, 670, 610, 640, 610, 510, 588, 476, 562] },
    arma: { fonte: 'limpa', semDiferenca: true, contornar: true,
      poligono: [634, 499, 672, 505, 745, 506, 750, 511, 788, 516, 795, 526, 794, 540, 786, 550, 770, 549, 742, 545, 737, 550, 727, 552, 716, 549, 655, 541, 634, 536],
      estender: [{ poligono: [630, 494, 677, 500, 677, 548, 630, 542], de: 678, ate: 634 }] },
    helice1: { fonte: 'semArma', tirando: 'semHelices', poligono: [352, 224, 354, 210, 400, 194, 440, 188, 492, 188, 492, 202, 452, 220, 420, 224],
      mais: [[518, 184, 560, 170, 640, 163, 650, 172, 610, 188, 565, 200, 518, 198]] },
    helice2: { fonte: 'semArma', tirando: 'semHelices', poligono: [724, 184, 728, 174, 790, 176, 847, 190, 847, 206, 800, 206, 760, 198],
      mais: [[871, 196, 905, 193, 970, 206, 990, 216, 984, 226, 930, 222, 871, 208]] }
  },

  // Eixo = dois pontos no meio do cano (a arma está em leve perspectiva: a borda não serve de medida).
  arma: { pivoX: 692, eixo: [[735, 527.5], [781, 533.5]], bocaX: 784, aumento: 1.2 },
  lente: [781, 533, 8, 11, 0],
  mangueira: { de: [615, 495], ate: [640, 516], largura: 10, cor: '#59616a', claro: '#87919b' },
  // O vidro ciano é da arte; o jogo põe por cima um reflexo macio que anda "anda" px para onde a mira aponta.
  olhoMira: { centro: [833, 381], raio: 17, anda: 11, cor: '#e6ffff' },
  helices: [
    { peca: 'helice1', disco: [500, 194, 146, 25, -9.4], volta: 41 },
    { peca: 'helice2', disco: [857, 199, 130, 23, 8.4], volta: 45 }
  ]
};

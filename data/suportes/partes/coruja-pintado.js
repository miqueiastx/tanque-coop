// ============================================================================
// CORUJA PINTADA (v0.21.0) — de onde sai cada peça do drone pintado.
// Lido por ferramentas/processar_drone_pintado.py:
//     python ferramentas/processar_cenario.py pintado-drone coruja
// que gera assets/suportes/coruja-pintado.webp (atlas) e data/suportes/pecas-pintadas-coruja.js.
// Os campos comuns estão explicados em abelha-pintado.js. Tudo em PIXELS da imagem.
// Novidades: asas (cada uma com o braço e o jatinho) giram no ombro. emendar = continua a asa de trás por
// baixo do corpo, para não abrir vão ao bater; furos = vãos dentro do polígono.
// ============================================================================
export default {
  id: 'coruja',
  imagens: {
    original: 'garagem/vitrine-coruja', limpa: 'pecas/coruja-limpa',
    semArma: 'pecas/coruja-sem-arma', semAsas: 'pecas/coruja-sem-asas'
  },
  alinhar: [['original', 'limpa', [610, 200, 840, 440]], ['limpa', 'semArma', [610, 200, 840, 440]], ['semArma', 'semAsas', [610, 200, 840, 440]]],
  limiar: 40,
  reduzir: 0.5,
  franjaSuave: true,        // borda arroxeada: tira só o magenta, sem trocar pela cor da linha

  escala: 0.0042,
  origem: [694, 382],
  contorno: { cor: [46, 26, 22], largura: 2.2 },

  pecas: {
    corpo: { fonte: 'semAsas' },
    // asa da esquerda (na FRENTE do corpo): traçada à mão onde passa sobre o ombro
    asaFrente: { fonte: 'semArma', semDiferenca: true, semContorno: true, poligono: [296, 145, 440, 145, 540, 225, 557, 302, 564, 310, 576, 316, 590, 325, 598, 336, 601, 350, 599, 362, 593, 369,
      588, 373, 589, 384, 585, 395, 579, 403, 570, 405, 560, 401, 551, 398, 547, 405, 541, 411, 532, 412, 520, 440, 440, 440, 296, 385] },
    // asa da direita (ATRÁS do corpo): a diferença já corta no contorno do corpo
    asaTras: { fonte: 'semArma', tirando: 'semAsas', semContorno: true, poligono: [836, 170, 1050, 170, 1050, 440, 836, 440],
      emendar: { lado: -1, px: 22, recuo: 4, y: [306, 398] } },
    arma: { fonte: 'limpa', semDiferenca: true, contornar: true, poligono: [638, 532, 644, 517, 655, 511, 668, 513, 675, 518, 681, 519, 690, 513, 703, 511, 704, 502, 690, 502, 682, 497, 679, 485, 682, 474, 692, 471,
      703, 473, 709, 474, 716, 472, 724, 473, 730, 475, 738, 473, 747, 473, 757, 476, 764, 472, 782, 471, 792, 475, 798, 486, 797, 499, 790, 510, 782, 514, 768, 512, 760, 506, 749, 507, 750, 517, 764, 519, 774, 526,
      785, 520, 800, 520, 806, 523, 845, 526, 856, 522, 880, 522, 895, 531, 904, 550, 906, 570, 900, 592, 886, 610, 870, 617, 850, 613, 830, 603, 790, 594, 770, 584, 745, 583, 712, 574, 690, 566, 680, 557, 660, 558, 646, 552, 639, 542],
      furos: [[721, 505, 731, 507, 729, 514, 721, 512]] }
  },

  arma: { pivoX: 712, eixo: [[655, 535], [868, 569]], bocaX: 880 },
  lente: [868, 569, 17, 30, 8],
  olhos: [[710, 285, 32, 39, 0], [821, 287, 18, 28, 0]],
  palpebra: { cor: '#c08a5a', sombra: '#8a5a38' },
  // eixo = o ombro; lado = 1 para a asa da direita da arte e -1 para a da esquerda (as duas sobem juntas);
  // chama: boca = saída do jatinho; graus = para onde aponta (0 = para baixo; positivo = para a esquerda).
  asas: [
    { peca: 'asaTras', eixo: [842, 385], lado: 1, frente: false, chama: { boca: [881, 416], graus: -14, largura: 50, comprimento: 64 } },
    { peca: 'asaFrente', eixo: [571, 383], lado: -1, frente: true, chama: { boca: [487, 418], graus: 24, largura: 54, comprimento: 70 } }
  ]
};

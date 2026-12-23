// ============================================================================
// BESOURO PINTADO (v0.20.0; inimigo) — de onde sai cada peça.
// Lido por ferramentas/processar_tanque_pintado.py:
//     python ferramentas/processar_cenario.py pintado-tanque besouro
// que gera assets/veiculos/besouro-pintado.webp (atlas) e data/veiculos/pecas-pintadas-besouro.js.
// Campos explicados em data/veiculos/partes/tatu-pintado.js e jabuti-pintado.js; novos aqui:
//   - rodagem.guia.dentes: os dentes da roda dentada aparecem; do raio "de" ao "ate" o script copia em
//     volta da roda o setor limpo "angulo" (graus, de meio dente a meio dente);
//   - casco.sobrepor: cubos da suspensão (só existem na vista sem torre), presos no casco.
// Tudo em PIXELS da imagem (x para a direita, y para baixo). A arte olha para a DIREITA; o jogo espelha.
// ============================================================================
export default {
  id: 'besouro',
  imagens: { original: 'besouro-turnaround', semTorre: 'besouro-sem-torre', casco: 'besouro-casco-puro' },
  alinhar: { original: [[460, 405, 870, 445], [450, 500, 880, 572]], semTorre: [[460, 405, 870, 445]] },
  vista: [415, 200, 960, 585],   // só a vista do meio da folha de giro
  limiar: 40,

  // ORDEM DE TAMANHO (imagens/LEIAME.md): o menor de todos, claramente menor que o Tatu.
  // Casco pintado ~2,75 m (caixa física: 2,6 m).
  escala: 0.0059,
  origemX: 664,           // meio da rodagem
  sola: 573,              // y da sola da esteira (pixel)
  chao: -0.86,            // rodas.alturaY - rodas.raio da ficha
  contorno: { cor: [34, 20, 18], largura: 2.2 },

  pecas: {
    casco: { fonte: 'casco', poligono: [415, 355, 960, 355, 960, 585, 415, 585], semContorno: true,
      sobrepor: [{ fonte: 'semTorre', circulo: [611, 518.5, 11], mais: [[715, 519, 11],
        [592, 516, 604, 508, 606, 528, 592, 536], [698, 518, 709, 510, 709, 529, 698, 536],
        [553, 485, 570, 485, 571, 495, 552, 495], [759, 484, 774, 484, 776, 495, 757, 495]] }] },
    torre: { fonte: 'original', diferenca: true, poligono: [546, 298, 782, 298, 782, 377, 742, 383, 734, 390, 588, 390, 578, 380, 546, 370],
      menos: ['piloto', 'cano', 'escotilha'] },
    piloto: { fonte: 'original', poligono: [608, 216, 668, 216, 668, 262, 681, 286, 681, 302.5, 613, 302.5, 613, 297, 608, 288] },
    escotilha: { fonte: 'original', poligono: [562, 232, 586, 232, 607, 285, 608, 302.5, 592, 302.5, 566, 286, 560, 262] },
    cano: { fonte: 'original', poligono: [757, 334, 952, 334, 952, 370, 757, 370, 764, 358, 764, 346],
      preencher: [{ poligono: [742, 339, 767, 339, 767, 363, 742, 363], cor: [128, 48, 40] }] }
  },

  juntas: {
    cano: [752, 350.5],      // pivô no mantelete
    boca: [946, 350.5],      // centro da boca
    escotilha: [600, 299],   // dobradiça da tampa
    escape: [449, 371],      // boca do escapamento
    olho: [654.5, 245, 5, 4]
  },

  // guia = roda da ESQUERDA (a dentada, atrás); motriz = da DIREITA (a polia, na frente).
  rodagem: {
    guia: { centro: [484.5, 501.5], raio: 30.5, esteira: 34.3, dentes: { de: 30.5, ate: 35.5, angulo: [46, 71.7] } },
    motriz: { centro: [845.3, 499.5], raio: 27.8, esteira: 32, simetria: 45 },
    roletes: [{ centro: [611.4, 485.5], raio: 14.5, esteira: 19 }, { centro: [720.2, 485.5], raio: 14.5, esteira: 19 }],
    apoio: { centros: [[561.5, 528.5], [665, 528.5], [768.5, 528.5]], raio: 35.3, esteira: 39.7 },
    curso: 0.08
  },

  // Esteira: um elo limpo de baixo (entre a 1ª e a 2ª roda), girado 180° (borda de fora para cima).
  esteira: {
    girar: { centro: [614.3, 568], graus: 180 },
    trecho: [605, 561, 643, 584], linha: 7, meiaAltura: 5, passo: 19, fases: 8,
    repetirElo: true,
    cortarCores: { cores: [[255, 0, 255]], tolerancia: 90 }
  }
};

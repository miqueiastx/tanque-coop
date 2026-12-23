// ============================================================================
// RINOCERONTE PINTADO (v0.20.0; inimigo) — de onde sai cada peça.
// Lido por ferramentas/processar_tanque_pintado.py:
//     python ferramentas/processar_cenario.py pintado-tanque rinoceronte
// que gera assets/veiculos/rinoceronte-pintado.webp (atlas) e data/veiculos/pecas-pintadas-rinoceronte.js.
// Campos explicados em data/veiculos/partes/tatu-pintado.js e jabuti-pintado.js; novos aqui:
//   - rodagem.guia.dentes: os dentes da roda dentada aparecem; do raio "de" ao "ate" o script copia em
//     volta da roda o setor limpo "angulo" (graus, de meio dente a meio dente);
//   - casco.sobrepor: cubos da suspensão (só existem na vista sem torre), presos no casco;
//   - juntas.escapes: as bocas dos dois escapamentos (a fumaça alterna).
// Tudo em PIXELS da imagem (x para a direita, y para baixo). A arte olha para a DIREITA; o jogo espelha.
// ============================================================================
export default {
  id: 'rinoceronte',
  imagens: { original: 'rinoceronte-turnaround', semTorre: 'rinoceronte-sem-torre', casco: 'rinoceronte-casco-puro' },
  alinhar: { original: [[450, 405, 900, 440], [440, 500, 895, 572]], semTorre: [[450, 405, 900, 440]] },
  vista: [400, 170, 965, 585],   // só a vista do meio da folha de giro
  limiar: 40,

  // ORDEM DE TAMANHO (imagens/LEIAME.md): um pouco maior que o Tatu, menor que o Jabuti.
  // Casco pintado ~4,2 m com os espinhos (caixa física: 4,0 m).
  escala: 0.0084,
  origemX: 667,           // meio da rodagem
  sola: 572.5,            // y da sola da esteira (pixel)
  chao: -1.15,            // rodas.alturaY - rodas.raio da ficha
  contorno: { cor: [34, 20, 18], largura: 2.2 },

  pecas: {
    casco: { fonte: 'casco', poligono: [400, 355, 965, 355, 965, 585, 400, 585], semContorno: true,
      sobrepor: [{ fonte: 'semTorre', circulo: [570, 513, 9.5], mais: [[634.5, 513, 9.5], [698.5, 513, 9.5], [764.5, 513, 9.5],
        [541, 487, 549, 494, 546, 502, 535, 502], [787, 495, 799, 494, 799, 502, 789, 502]] }] },
    // três placas de saia, para-lamas, espinhos e tudo acima: por cima das rodas e da esteira de cima
    saia: { fonte: 'casco', semContorno: true,
      poligono: [400, 355, 930, 355, 930, 470, 918, 474, 911, 479, 884, 450, 831.5, 450, 831.5, 476, 809, 494, 753, 494,
        734.5, 478, 734.5, 450, 728.5, 450, 728.5, 478, 709, 494, 649, 494, 630, 478, 630, 450, 624.5, 450, 624.5, 478,
        605, 494, 549, 494, 527, 476, 527, 450, 446, 450, 420, 480, 413, 475, 400, 470] },
    torre: { fonte: 'original', diferenca: true, poligono: [516, 298, 792, 298, 792, 385, 752, 390, 576, 390, 516, 372],
      menos: ['piloto', 'cano', 'escotilha', 'antena'] },
    piloto: { fonte: 'original', poligono: [608, 216, 668, 216, 668, 262, 681, 286, 681, 302.5, 613, 302.5, 613, 297, 608, 288] },
    escotilha: { fonte: 'original', poligono: [564, 232, 586, 232, 607, 285, 608, 302.5, 592, 302.5, 566, 286, 562, 262] },
    antena: { fonte: 'original', poligono: [514, 180, 534, 180, 556, 236, 561, 286, 570, 304, 570, 313.5, 547, 313.5, 547, 306, 551, 300, 543, 240, 514, 200] },
    // cano com o colar vermelho do mantelete (gira junto, saindo de trás da placa da frente da torre)
    cano: { fonte: 'original', poligono: [769, 334, 962, 334, 962, 378, 769, 378, 776, 362, 777, 350],
      preencher: [{ poligono: [752, 341, 779, 341, 779, 371, 752, 371], cor: [128, 48, 40] }] }
  },

  juntas: {
    cano: [762, 356],        // pivô no mantelete
    boca: [957, 356],        // centro da boca (freio de boca)
    escotilha: [600, 299],   // dobradiça da tampa
    antena: [557, 311],      // base da antena
    escape: [418, 374],      // boca do escapamento de trás
    escapes: [[418, 374], [446, 368]],   // as duas bocas (a fumaça alterna)
    olho: [654.5, 245.5, 5, 4]
  },

  // guia = roda da ESQUERDA (a dentada, atrás); motriz = da DIREITA (a polia, na frente).
  rodagem: {
    guia: { centro: [473.5, 496], raio: 31, esteira: 35, dentes: { de: 31, ate: 36.5, angulo: [48, 73.7] } },
    motriz: { centro: [862, 494.5], raio: 29.5, esteira: 34, simetria: 45 },
    roletes: [{ centro: [627, 481.5], raio: 13.5, esteira: 21.5 }, { centro: [729.8, 481.5], raio: 13.5, esteira: 21.5 }],
    apoio: { centros: [[538, 533.4], [602.8, 533.4], [667.8, 533.4], [732.5, 533.4], [797.8, 533.4]], raio: 29.8, esteira: 34.6, simetria: 45 },
    curso: 0.1
  },

  // Esteira: um elo limpo de baixo (entre a 1ª e a 2ª roda), girado 180° (borda de fora para cima).
  esteira: {
    girar: { centro: [571.5, 568], graus: 180 },
    trecho: [562, 561, 600, 582], linha: 7, meiaAltura: 5, passo: 19, fases: 8,
    repetirElo: true,
    cortarCores: { cores: [[255, 0, 255]], tolerancia: 90 }
  }
};

// ============================================================================
// LEBRE PINTADA (v0.16.3) — de onde sai cada peça do tanque pintado.
// Lido por ferramentas/processar_tanque_pintado.py:
//     python ferramentas/processar_cenario.py pintado-tanque lebre
// que gera assets/veiculos/lebre-pintado.webp (atlas) e data/veiculos/pecas-pintadas-lebre.js.
// Campos explicados em data/veiculos/partes/tatu-pintado.js e jabuti-pintado.js; aqui só o que muda:
//   - CANO DUPLO: os dois canos são UMA peça girando no mantelete. A metralhadora não alterna
//     os canos (um ponto de saída só): o tiro sai ENTRE as bocas ("boca") e o clarão aparece
//     nas duas ("bocas").
//   - SAIA: o painel lateral e o para-lama de trás cobrem o alto das rodas e a esteira de cima.
//   - ASA (aerofólio): peça própria, que vibra de leve em alta velocidade e no Nitro.
//   - ESCAPAMENTO ("escape"): de onde saem a fumacinha e as chamas do Nitro.
//   - esteira: o trecho dos elos vem da parte de BAIXO, girada 180° (borda de fora em cima).
// Tudo em PIXELS da imagem (x para a direita, y para baixo).
// ============================================================================
export default {
  id: 'lebre',
  imagens: { original: 'lebre-turnaround', semTorre: 'lebre-sem-torre', casco: 'lebre-casco-puro' },
  // casco abaixo da torre: igual nas três; rodagem: igual na folha de giro e na vista sem torre
  alinhar: { original: [[600, 420, 880, 470], [560, 600, 880, 630]], semTorre: [[600, 420, 880, 470]] },
  vista: [390, 100, 960, 650],   // só a vista do meio da folha de giro
  limiar: 40,

  // Escala da arte (m por pixel): ver "ordem de tamanho" em imagens/LEIAME.md (v0.16.3).
  escala: 0.0072,
  origemX: 672,           // meio do casco (do para-choque de trás ao para-lama da frente)
  sola: 635,              // y da sola da esteira (pixel)
  chao: -0.96,            // rodas.alturaY - rodas.raio da Lebre
  contorno: { cor: [16, 22, 38], largura: 2.2 },

  pecas: {
    casco: { fonte: 'casco', poligono: [390, 330, 960, 330, 960, 650, 390, 650], semContorno: true, menos: ['asa'] },
    // painel lateral e para-lama de trás: por cima das rodas e da esteira de cima
    saia: { fonte: 'casco', semContorno: true, menos: ['asa'],
      poligono: [390, 330, 960, 330, 960, 500, 932, 508, 905, 519, 862, 551, 592, 552, 527, 508, 527, 482,
        445, 482, 440, 500, 418, 516, 390, 516] },
    // aerofólio (asa e suportes): vibra em volta da base dos suportes (junta "asa")
    asa: { fonte: 'casco', poligono: [394, 336, 517, 336, 517, 384, 498, 384, 498, 414, 486, 414, 455, 391, 394, 391] },
    torre: { fonte: 'original', diferenca: true, poligono: [528, 258, 800, 258, 800, 398, 528, 398],
      // sem "preencher" embaixo do piloto: a torre é desenhada DEPOIS dele e a cor lisa cobria o
      // corpo; o piloto termina na borda da torre (só as mãos passam dela)
      menos: ['piloto', 'cano', 'escotilha', 'antena'] },
    piloto: { fonte: 'original',
      poligono: [596, 118, 704, 118, 704, 262, 710, 272, 710, 280, 642, 280, 642, 273, 607, 273, 607, 250, 596, 240] },
    escotilha: { fonte: 'original',
      poligono: [540, 160, 585, 160, 592, 200, 600, 240, 606, 262, 606, 276, 576, 276, 556, 262, 546, 230] },
    antena: { fonte: 'original', poligono: [522, 208, 544, 208, 544, 240, 551, 262, 551, 286, 559, 286, 559, 305, 522, 305] },
    cano: { fonte: 'original', diferenca: true, poligono: [795, 312, 952, 312, 952, 368, 795, 368],
      // os dois canos continuam para dentro do mantelete (aparecem com a mira alta)
      preencher: [{ poligono: [768, 321, 798, 321, 798, 335, 768, 335], cor: [120, 124, 130] },
        { poligono: [768, 345, 798, 345, 798, 360, 768, 360], cor: [120, 124, 130] }] }
  },

  juntas: {
    cano: [778, 340],        // pivô no mantelete
    boca: [941, 340],        // tiro: entre as duas bocas
    bocas: [[941, 327.5], [941, 352.5]],   // clarão em cada boca
    escotilha: [592, 268],   // dobradiça da tampa
    antena: [548, 300],      // base da antena
    asa: [490, 410],         // base dos suportes do aerofólio
    escape: [418, 414],      // boca do escapamento (fumaça e chamas do Nitro)
    olho: [658, 200, 8, 11.5],  // olho de trás do visor
    olho2: [684, 200, 5, 10]    // olho da frente (meio escondido pela curva do visor)
  },

  // Rodagem (da vista sem torre). guia = roda da ESQUERDA (a dentada de trás), motriz = da DIREITA
  // (a polia da frente). simetria = 360 / nº de dentes ou parafusos.
  rodagem: {
    guia: { centro: [475, 540], raio: 38, esteira: 42, simetria: 30 },
    motriz: { centro: [882.5, 548], raio: 30, esteira: 33, simetria: 45 },
    roletes: [],
    apoio: { centros: [[553.5, 586], [638.7, 586], [723.9, 586], [809, 586]], raio: 38, esteira: 42.5, simetria: 45 },
    curso: 0.1
  },

  // Esteira: a de cima fica sob a saia; o trecho dos elos vem de baixo (entre a 3ª e a 4ª roda),
  // girado 180° em volta do elo (borda de fora para cima, dente para dentro).
  esteira: {
    girar: { centro: [685.4, 628.5], graus: 180 },
    trecho: [673, 616, 769, 642], linha: 12.5, meiaAltura: 6, passo: 24, fases: 8,
    repetirElo: true,
    cortarCores: { cores: [[255, 0, 255]], tolerancia: 80 }
  }
};

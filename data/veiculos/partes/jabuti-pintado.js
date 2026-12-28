// ============================================================================
// JABUTI PINTADO (v0.16.2) — de onde sai cada peça do tanque pintado.
// Lido por ferramentas/processar_tanque_pintado.py:
//     python ferramentas/processar_cenario.py pintado-tanque jabuti
// que gera assets/veiculos/jabuti-pintado.webp (atlas) e data/veiculos/pecas-pintadas-jabuti.js.
// Campos explicados em data/veiculos/partes/tatu-pintado.js; aqui só o que é diferente:
//   - SAIA blindada (peça "saia", do casco puro): desenhada POR CIMA das rodas e da esteira.
//     As rodas que ela cobre são completadas pela simetria da própria roda (gira sem buraco).
//   - esteira de cima escondida pela saia: o trecho dos elos vem da diagonal de trás
//     (esteira.girar deixa a diagonal na horizontal antes de recortar).
//   - dois olhos no visor do piloto (olho e olho2).
// Tudo em PIXELS da imagem (x para a direita, y para baixo).
// ============================================================================
export default {
  id: 'jabuti',
  // v0.41.0: folha de giro sem o pivô no teto da torre (a base do lança-mísseis pousa direto no teto)
  imagens: { original: 'jabuti-turnaround-sem-pivo', semTorre: 'jabuti-sem-torre', casco: 'jabuti-casco-puro' },
  // casco acima da saia: igual nas três; rodagem: igual na folha de giro e na vista sem torre
  alinhar: { original: [[450, 420, 900, 470], [480, 560, 860, 590]], semTorre: [[450, 420, 900, 470]] },
  vista: [395, 200, 1000, 600],   // só a vista do meio da folha de giro
  limiar: 40,

  // v0.16.3: ORDEM DE TAMANHO (imagens/LEIAME.md). O Jabuti é o PESADO: claramente maior que o Tatu.
  // Casco pintado ~4,6 m (a caixa física continua 3,9 m: a arte passa ~0,35 m de cada lado).
  escala: 0.0092,
  origemX: 659.5,         // meio da saia
  sola: 591,              // y da sola da esteira (pixel)
  chao: -1.12,            // rodas.alturaY - rodas.raio do Jabuti
  contorno: { cor: [52, 38, 24], largura: 2.2 },

  pecas: {
    casco: { fonte: 'casco', poligono: [395, 370, 1000, 370, 1000, 600, 395, 600], semContorno: true },
    // saia blindada e tudo do casco acima dela: por cima das rodas (borda de baixo = linha da saia + 3 px)
    saia: { fonte: 'casco', semContorno: true,
      poligono: [395, 370, 930, 370, 930, 489, 904, 489, 853, 526, 770, 527, 484, 530, 402, 492, 395, 492] },
    torre: { fonte: 'original', diferenca: true, poligono: [530, 292, 832, 292, 832, 412, 530, 412],
      menos: ['piloto', 'cano', 'escotilha'],
      // buraco da escotilha embaixo do piloto (aparece quando ele se esconde)
      preencher: [{ poligono: [628, 294, 684, 294, 684, 300, 628, 300], cor: [74, 58, 38] }] },
    piloto: { fonte: 'original', poligono: [622, 212, 708, 212, 708, 298, 622, 298] },
    escotilha: { fonte: 'original', poligono: [574, 226, 621, 226, 621, 290, 618, 300, 574, 300] },
    cano: { fonte: 'original', diferenca: true, poligono: [818, 336, 990, 336, 990, 382, 818, 382],
      // continua para dentro do mantelete (aparece com a mira alta)
      preencher: [{ poligono: [786, 346, 822, 346, 822, 372, 786, 372], cor: [150, 132, 88] }] }
  },

  juntas: {
    cano: [800, 359],        // pivô no mantelete
    boca: [983, 359],        // centro da boca
    escotilha: [612, 296],   // dobradiça da tampa
    olho: [652, 260, 6, 8.5],   // olho de trás do visor
    olho2: [672, 260, 6, 8.5]   // olho da frente
  },

  // Rodagem (da vista sem torre). "guia" = roda da ESQUERDA (aqui a roda dentada de trás) e
  // "motriz" = roda da DIREITA (a polia da frente): o motor só usa os lados para a esteira.
  //   simetria (graus) = 360 / nº de dentes, raios ou parafusos: a parte escondida pela saia é
  //   completada girando a própria roda desse tanto (assim ela gira sem mostrar buraco).
  rodagem: {
    guia: { centro: [453, 515], raio: 30, esteira: 33, simetria: 30 },
    motriz: { centro: [878, 517], raio: 24, esteira: 30, simetria: 45 },
    roletes: [],
    apoio: { centros: [[522.5, 547.5], [596, 547.5], [669.5, 547.5], [743, 547.5], [816.5, 547.5]], raio: 31, esteira: 39, simetria: 45 },
    curso: 0.1
  },

  // Esteira: a de cima fica sob a saia; o trecho dos elos vem da diagonal de trás.
  //   girar: gira a vista sem torre em volta de "centro" (graus, como o PIL) antes de recortar
  //   "trecho" (coordenadas já giradas); repetirElo: usa só o 1º elo do trecho, repetido (aqui as
  //   rodas cobrem os dentes dos vizinhos); cortarCores: cores que NÃO são esteira (fundo magenta,
  //   dourado das rodas) fora da faixa dos elos.
  esteira: {
    girar: { centro: [503, 581], graus: -150.45 },
    trecho: [534, 571, 576, 595], linha: 8, meiaAltura: 5, passo: 21, fases: 8,
    repetirElo: true,       // só um elo limpo (o 1º do trecho, com o dente) repetido
    cortarCores: { cores: [[255, 0, 255], [200, 160, 90], [225, 190, 120]], tolerancia: 70 }
  }
};

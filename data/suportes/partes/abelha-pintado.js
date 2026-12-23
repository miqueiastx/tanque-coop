// ============================================================================
// ABELHA PINTADA (v0.19.0) — de onde sai cada peça do drone pintado.
// Lido por ferramentas/processar_drone_pintado.py:
//     python ferramentas/processar_cenario.py pintado-drone abelha
// que gera assets/suportes/abelha-pintado.webp (atlas) e data/suportes/pecas-pintadas-abelha.js.
//
// Várias imagens da MESMA vista (mesmo tamanho e posição; o script confere), cada uma com uma
// coisa a menos. Cada peça é o que está numa imagem ("fonte") e não está na outra ("tirando").
// Tudo em PIXELS da imagem (x para a direita, y para baixo). Polígono = x, y, x, y...
// Elipse = [x, y, meia largura, meia altura, inclinação em graus (positivo = desce para a direita)].
// Para outro drone: copie este arquivo como <id>-pintado.js e meça de novo (imagens/LEIAME.md).
// ============================================================================
export default {
  id: 'abelha',
  // caminho a partir de imagens/, sem a extensão
  imagens: {
    original: 'garagem/vitrine-abelha', limpa: 'pecas/abelha-limpa',
    semArma: 'pecas/abelha-sem-arma', semHelices: 'pecas/abelha-sem-helices'
  },
  // Pares que precisam coincidir, na área [x0, y0, x1, y1] (o corpo)
  alinhar: [['original', 'limpa', [470, 300, 880, 500]], ['limpa', 'semArma', [470, 300, 880, 500]], ['semArma', 'semHelices', [470, 300, 880, 500]]],
  limiar: 40,               // diferença de cor que separa uma imagem da outra
  reduzir: 0.5,             // tamanho no atlas (1 = o da imagem). No jogo o drone aparece com ~0,28

  escala: 0.0044,           // metros do jogo por pixel (só o desenho; o drone não tem corpo físico)
  origem: [686, 387],       // o pixel que fica no centro do drone
  contorno: { cor: [46, 32, 26], largura: 2.2 },   // linha escura nas bordas cortadas

  // fundo: 'disco' = a peça está sobre o disco rosado do giro (o disco sai; o jogo desenha o dele).
  // estender: apaga um pedaço e completa repetindo a coluna "de" até a "ate" (a parte da arma atrás do suporte).
  pecas: {
    corpo: { fonte: 'semHelices' },
    suporte: { fonte: 'limpa', tirando: 'semArma', poligono: [566, 520, 610, 520, 610, 541, 566, 541],
      mais: [[633, 530, 752, 530, 748, 545, 716, 545, 706, 552, 697, 567, 648, 560, 640, 552]] },
    arma: { fonte: 'limpa', tirando: 'semArma', poligono: [609, 536, 830, 536, 830, 620, 609, 620],
      estender: [{ poligono: [635, 528, 752, 528, 750, 545, 718, 545, 708, 551, 699, 569, 646, 562, 638, 552], de: 633, ate: 712 }] },
    helice1: { fonte: 'semArma', tirando: 'semHelices', fundo: 'disco', poligono: [410, 216, 412, 204, 470, 182, 517, 182, 517, 196, 470, 212],
      mais: [[534, 180, 575, 166, 638, 156, 640, 170, 575, 191, 534, 190]] },
    helice2: { fonte: 'semArma', tirando: 'semHelices', fundo: 'disco', poligono: [597, 206, 640, 199, 660, 200, 660, 211, 640, 215, 597, 214],
      mais: [[674, 199, 710, 194, 737, 195, 737, 205, 700, 211, 674, 210]] },
    helice3: { fonte: 'semArma', tirando: 'semHelices', fundo: 'disco', poligono: [738, 161, 780, 164, 836, 177, 836, 190, 800, 191, 738, 173],
      mais: [[854, 181, 900, 184, 946, 200, 946, 210, 880, 203, 854, 194]] },
    // mini-abelha (a de cima, à direita do rosto): corpo e as duas asas soltas, para baterem
    mini: { fonte: 'original', tirando: 'limpa', semContorno: true, franja: 60,
      poligono: [918, 492, 926, 483, 936, 484, 947, 487, 952, 482, 964, 484, 960, 474, 972, 470, 975, 480, 988, 474, 990, 484, 984, 524, 918, 524] },
    miniAsa1: { fonte: 'original', tirando: 'limpa', semContorno: true, franja: 60, poligono: [921, 462, 936, 461, 950, 480, 947, 488, 940, 486, 926, 478] },
    miniAsa2: { fonte: 'original', tirando: 'limpa', semContorno: true, franja: 60, poligono: [954, 466, 962, 459, 969, 462, 968, 471, 962, 473, 958, 482, 951, 482, 950, 474] }
  },

  // Arma: pivô (no eixo do cano, embaixo da barriga) e a lente, de onde sai o tiro.
  // O ângulo em que ela aponta na arte é MEDIDO pelo script na borda de baixo, entre as colunas "medirEixo";
  // a altura do eixo, no meio do cano, entre as colunas "meioDoCano".
  arma: { pivoX: 688, medirEixo: [648, 716], meioDoCano: [756, 762], bocaX: 804 },
  lente: [796, 583, 11, 16, 0],
  // Mangueira desenhada pelo jogo (acompanha a arma): do encaixe na barriga até a traseira da arma.
  mangueira: { de: [588, 534], ate: [622, 567], largura: 11, cor: '#6c6c70', claro: '#a3a4a8' },
  olhos: [[755, 393, 30, 33, 0], [873, 391, 15, 31, 0]],
  palpebra: { cor: '#e6d8b8', sombra: '#b9a680' },
  // Disco do giro de cada hélice; volta = velocidade (rad/s)
  helices: [
    { peca: 'helice1', disco: [524, 188, 110, 24, -12.9], volta: 41 },
    { peca: 'helice2', disco: [667, 205, 68, 13, -4.3], volta: 47 },
    { peca: 'helice3', disco: [842, 187, 102, 23, 11.1], volta: 44 }
  ],
  portinha: [578, 412],     // de onde saem as mini-abelhas do Enxame
  mini: { centro: [950, 498], largura: 62, asas: [{ peca: 'miniAsa1', eixo: [946, 485] }, { peca: 'miniAsa2', eixo: [954, 481] }] }
};

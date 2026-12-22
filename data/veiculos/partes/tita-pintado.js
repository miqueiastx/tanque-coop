// ============================================================================
// TITÃ PINTADO (v0.15.0) — peças recortadas de VISTAS LATERAIS da folha de giro.
// Lida por ferramentas/processar_pintado.py (python ferramentas/processar_cenario.py pintado),
// que recorta as peças, completa as partes escondidas nas juntas e escreve o atlas
// assets/veiculos/tita-pintado.webp + data/veiculos/pecas-pintadas.js (GERADO).
// O jogo usa as peças com visual.modo = 'pintado' na ficha do Titã (data/veiculos/tita.js)
// ou com a chave "Titã pintado" do modo laboratório.
//
// De onde vem cada peça (imagens em imagens/pecas/, fundo magenta #FF00FF):
//   lateral = tita-lateral-sem-braco.jpeg (a vista do meio, editada SEM o braço): tronco com a
//             cabine e o piloto, cabeça, lançador, placa do quadril, coxa, joelho, joelheira,
//             canela, tornozelo, calcanhar e dedos do pé.
//   braco   = tita-turnaround.jpeg, SÓ a vista do meio: o braço é o que mudou entre as duas
//             imagens (a diferença de cor separa o braço do tronco que fica atrás dele):
//             ombreira, braço, cotovelo, antebraço (com propulsores e cabo) e punho.
// As duas imagens estão na mesma escala e posição (conferido: deslocamento 0, 0).
//
// Todos os pontos estão em PIXELS das imagens (origem no canto de cima à esquerda).
//   poligono   a área da peça (fora do robô o magenta já é transparente: pode sobrar)
//   circulo    [x, y, raio] no lugar do polígono (juntas redondas)
//   menos      peças (nomes) ou círculos [x, y, raio] tirados da área
//   pivo       a junta onde a peça gira (nome de junta abaixo)
//   giro       a peça na imagem já está girada como esta parte do esqueleto
//              ('coxa', 'canela', 'joelho', 'braco', 'antebraco', 'lancador' ou 0)
//   contorno   (v0.15.1) linha escura nas bordas de CORTE que ficam à mostra (onde a peça foi
//              separada do resto da arte); a borda natural da arte já tem a linha dela
//   preencher  partes ESCONDIDAS na junta que a arte não tem: pintadas por baixo da peça
//              com uma cor lisa escura [r, g, b] (só aparecem quando a junta dobra);
//              { poligono: [...] } ou { circulo: [x, y, raio] }. Fica SÓ embaixo do que cobre a junta.
// Escreva só números, textos entre aspas simples, listas e { chaves: valores }
// (o script lê este arquivo sem JavaScript).
// ============================================================================
export default {
  imagens: { lateral: 'tita-lateral-sem-braco', braco: 'tita-turnaround' },
  limiarBraco: 28,          // diferença de cor (0 a 255) que conta como "braço" entre as imagens
  escala: 0.00694,          // metros do desenho (robô em escala 1) por pixel da imagem. v0.15.1: 12% maior
                            // (0,0062 x 1,12): com 0,0062 ele tinha a altura do design novo mas parecia pequeno
  chao: -2.0,               // y (m do desenho) do chão do jogo: a origem é calculada para a sola (juntas.sola) cair nele
  origemX: 693,             // x (pixel) que vira o centro do casco (a física não muda)
  contorno: { cor: [46, 32, 26], largura: 2.6 },   // linha das bordas de corte (cor e espessura da arte, em pixels)

  // juntas (centro dos círculos visíveis na arte)
  juntas: {
    ombro: [668, 262], cotovelo: [643, 337], pulso: [687, 443], punho: [688, 474],
    quadril: [672, 438], joelho: [672, 532], tornozelo: [648, 645], dedos: [690, 690],
    pescoco: [708, 176], cintura: [690, 390],
    lancador: [600, 172],     // encaixe do lançador nas costas (ele gira aqui)
    sola: 698                 // altura (y) da sola: o tornozelo fica (sola - tornozelo) acima do chão
  },
  // braço e perna de TRÁS: cópias das da frente, mais escuras, deslocadas (pixels)
  tras: { ombro: [15, 4], quadril: [30, -4], bracoGiro: 0.05, antebracoGiro: -0.15 },
  bocaisMochila: [545, 362, 595, 360],          // bocais de baixo da mochila (chamas do pulo)
  propulsorCanela: [598, 588, -1, -0.35],       // bocal da panturrilha: ponto e direção da chama
  olho: [791, 256, 7, 11],                      // olho do piloto: centro e raios (pisca por código)
  eixoLancador: [505, 160, 645, 128],           // de trás para a frente da caixa do lançador
  bocaLancador: [648, 124],                     // centro da boca: os mísseis saem daqui
  pontas: [624, 108, 633, 108, 642, 108, 627, 125, 636, 125, 644, 125, 629, 141, 637, 141, 646, 141],
  raioPonta: 4.6,

  pecas: {
    // ---- da vista lateral sem o braço
    tronco: { fonte: 'lateral', pivo: 'origem', giro: 0,
      poligono: [480, 190, 495, 186, 525, 190, 550, 186, 556, 174, 575, 170, 600, 168, 625, 163, 652, 156, 670, 150,
        672, 168, 685, 172, 700, 174, 718, 180, 728, 191, 745, 199, 760, 202, 800, 190, 860, 250, 860, 420, 790, 400,
        772, 408, 755, 401, 735, 393, 700, 387, 655, 386, 620, 392, 480, 392],
      preencher: [
        { poligono: [552, 186, 556, 178, 600, 166, 655, 152, 660, 165, 600, 184], cor: [58, 64, 44] },   // embaixo do lançador
        { poligono: [635, 384, 655, 378, 700, 379, 738, 386, 760, 397, 760, 410, 635, 410], cor: [52, 54, 52] } ] },  // cintura embaixo da placa do quadril
    cabeca: { fonte: 'lateral', pivo: 'pescoco', giro: 0,
      poligono: [662, 62, 690, 60, 795, 85, 795, 205, 760, 202, 745, 199, 728, 191, 718, 180, 700, 174, 685, 172,
        672, 168, 670, 140, 664, 120, 662, 95],
      preencher: [{ poligono: [676, 172, 700, 177, 718, 183, 728, 194, 742, 201, 735, 212, 680, 205], cor: [46, 50, 40] }] },  // pescoço (atrás do tronco)
    lancador: { fonte: 'lateral', pivo: 'lancador', giro: 'lancador',
      poligono: [495, 140, 500, 80, 662, 80, 662, 150, 652, 156, 625, 163, 600, 168, 575, 170, 556, 174, 550, 186,
        525, 190, 495, 185] },
    saia: { fonte: 'lateral', pivo: 'quadril', giro: 0,                                             // placa do quadril
      poligono: [615, 390, 655, 383, 700, 384, 738, 391, 760, 402, 778, 412, 792, 440, 790, 482, 765, 487, 748, 482,
        745, 445, 700, 442, 645, 446, 642, 476, 622, 472, 614, 430],
      menos: [[672, 438, 37]] },
    coxa: { fonte: 'lateral', pivo: 'quadril', giro: 'coxa',
      poligono: [642, 446, 700, 442, 745, 446, 748, 480, 768, 483, 770, 505, 745, 509, 700, 508, 660, 506, 643, 500],
      mais: [[672, 438, 37]],
      preencher: [
        { poligono: [648, 425, 690, 405, 735, 412, 742, 445, 735, 470, 650, 465], cor: [50, 54, 44] },  // embaixo da placa do quadril
        { circulo: [672, 532, 36], cor: [58, 62, 58] } ] },                                           // caixa redonda do joelho (v0.15.1)
    joelho: { fonte: 'lateral', pivo: 'joelho', giro: 'canela', circulo: [672, 532, 26] },
    joelheira: { fonte: 'lateral', pivo: 'joelho', giro: 'canela',      // v0.15.1: presa na canela, como na arte
      poligono: [697, 508, 752, 508, 755, 545, 746, 568, 720, 578, 700, 562, 695, 530] },
    canela: { fonte: 'lateral', pivo: 'joelho', giro: 'canela',
      poligono: [628, 546, 672, 548, 697, 560, 707, 575, 720, 583, 727, 600, 720, 610, 730, 625, 726, 642, 700, 648,
        660, 648, 632, 646, 620, 640, 616, 612, 604, 610, 595, 588, 600, 560, 625, 548],
      menos: ['joelho', 'joelheira'],
      preencher: [{ circulo: [672, 532, 23], cor: [48, 52, 42] }] },                                 // em cima, embaixo do joelho
    tornozelo: { fonte: 'lateral', pivo: 'tornozelo', giro: 'canela', circulo: [648, 645, 21] },
    calcanhar: { fonte: 'lateral', pivo: 'tornozelo', giro: 0,
      poligono: [598, 655, 632, 650, 650, 662, 668, 655, 685, 634, 740, 630, 745, 650, 690, 652, 680, 665, 682, 700,
        598, 700],
      menos: ['tornozelo'],
      preencher: [{ poligono: [636, 632, 686, 630, 686, 646, 640, 650], cor: [46, 48, 46] }] },        // embaixo da canela
    dedos: { fonte: 'lateral', pivo: 'dedos', giro: 0,
      poligono: [678, 652, 762, 650, 774, 668, 782, 700, 678, 702],
      preencher: [{ poligono: [666, 660, 688, 658, 688, 692, 666, 692], cor: [46, 48, 46] }] },        // embaixo do calcanhar

    // ---- do braço (vista do meio da folha de giro, separado pela diferença)
    ombreira: { fonte: 'braco', pivo: 'ombro', giro: 0,
      poligono: [580, 170, 735, 170, 735, 310, 705, 305, 690, 285, 680, 284, 660, 290, 635, 290, 610, 285, 595, 275,
        580, 250] },
    braco: { fonte: 'braco', pivo: 'ombro', giro: 'braco',
      poligono: [605, 284, 635, 290, 660, 290, 680, 284, 690, 285, 705, 305, 702, 332, 668, 338, 640, 318, 615, 318,
        605, 300],
      preencher: [{ poligono: [636, 256, 692, 256, 692, 286, 636, 286], cor: [52, 58, 40] }] },        // em cima, embaixo da ombreira
    cotovelo: { fonte: 'braco', pivo: 'cotovelo', giro: 'braco', circulo: [643, 337, 24] },
    antebraco: { fonte: 'braco', pivo: 'cotovelo', giro: 'antebraco',
      poligono: [570, 292, 625, 286, 630, 318, 668, 334, 702, 340, 720, 400, 716, 440, 690, 444, 650, 440, 655, 482,
        598, 484, 570, 430],
      menos: ['punho'],
      preencher: [{ poligono: [622, 322, 664, 322, 664, 352, 622, 352], cor: [46, 50, 42] }] },        // embaixo do cotovelo
    punho: { fonte: 'braco', pivo: 'punho', giro: 'antebraco',
      poligono: [650, 440, 690, 443, 712, 436, 728, 460, 728, 505, 690, 512, 652, 505, 648, 470] }
  }
};

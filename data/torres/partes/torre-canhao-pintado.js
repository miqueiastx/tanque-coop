// ============================================================================
// TORRE CANHÃO PINTADA (v0.23.0) — de onde sai cada peça da torre pintada.
// Lido por ferramentas/processar_torre_aereo.py:
//     python ferramentas/processar_cenario.py pintado-torre torre-canhao
// que gera assets/torres/torre-canhao-pintado.webp e data/torres/pecas-pintadas-torre-canhao.js.
// Tudo em PIXELS da imagem (1344x756, virada para a direita), menos "escala".
// ============================================================================
export default {
  id: 'torre-canhao',
  imagens: { inteira: 'pecas/torre-canhao', lisa: 'pecas/torre-canhao-cupula-lisa' },
  alinhar: [['inteira', 'lisa', [480, 460, 820, 640]]],
  reduzir: 0.5,
  contorno: { cor: [30, 24, 24], largura: 3 },

  escala: 0.0061,          // metros por pixel: a boca do cano cai em corpo.comprimentoCano da ficha
  escalaBaseY: 1,          // estica só a altura da base (concreto), para o pé ficar enterrado no chão
  pivo: [641, 282],        // eixo de giro do cano (centro da cúpula)
  boca: [1035, 282],       // ponta do cano JÁ montado (depois de "montar")
  meia: 341,               // linha onde a cúpula acaba e a base começa
  lampada: [697, 176, 15, 18],                   // centro e raios da lâmpada (o clarão é do jogo)
  seteira: [650, 507, 78, 13],                   // centro e meia largura/altura da fenda

  pecas: {
    base: { fonte: 'lisa', poligono: [488, 338, 792, 338, 792, 345, 1070, 345, 1070, 660, 220, 660, 220, 345, 488, 345] },
    // cúpula da versão sem cano. apagar = o clarão vermelho em volta da lâmpada; tingir = lâmpada apagada
    // e o reflexo vermelho no metal sem cor
    cupula: {
      fonte: 'lisa', poligono: [410, 140, 830, 140, 830, 341.5, 410, 341.5],
      apagar: [[640, 145, 697, 145, 697, 157.5, 690, 159, 685, 165, 681, 175, 679, 182, 676, 181.5, 671, 187.8, 656, 185.6, 640, 185],
        [697, 145, 745, 145, 745, 212, 730, 205, 713.5, 198, 714.5, 193, 712.5, 189, 712.5, 175, 710.5, 166, 705, 160, 697, 157.5]],
      tingir: [{ poligono: [660, 195, 672, 192, 712, 204, 745, 212, 745, 228, 660, 228], cinza: 0.85 },
        { poligono: [672, 180, 716, 188, 714, 206, 668, 200], cinza: 0.5 },
        { poligono: [679, 188, 680, 174, 684, 164, 690, 158, 698, 156, 706, 159, 712, 167, 713, 180, 711, 192, 695, 190], cinza: 0.35, escuro: 0.55 }]
    },
    // a mesma lâmpada, acesa (o jogo desenha por cima e pisca)
    lampada: { fonte: 'lisa', poligono: [681, 186.5, 682.5, 175, 686, 166, 691, 160.5, 698, 159, 704.5, 161.5, 709.5, 168, 711, 178, 709.5, 190.5, 695, 189] },
    // cano: tubo grosso do eixo até fora da cúpula, ombro, tubo fino e o freio de boca. [x0, x1, largura nova]
    cano: { fonte: 'inteira', montar: { x: 641, y: [246, 318], pedacos: [[828, 902, 212], [902, 930, 28], [932, 1064, 50], [1068, 1178, 110]] } }
  }
};

// ============================================================================
// BOMBARDEIRO PINTADO (v0.23.0, especial do Jabuti) — campos comuns em helicoptero-pintado.js.
//     python ferramentas/processar_cenario.py pintado-aereo bombardeiro
//   helices  cubo de cada hélice, rx/ry = meia largura e meia altura do giro (quase de lado)
//   porta    y = dobradiça: a porta fechada (tampa) encolhe até ela, e a porta aberta (bandeja) cresce dela
// ============================================================================
export default {
  id: 'bombardeiro',
  imagens: { limpo: 'pecas/bombardeiro-limpo', semHelices: 'pecas/bombardeiro-sem-helices' },
  alinhar: [['limpo', 'semHelices', [200, 260, 760, 580]]],
  limiar: 40,
  reduzir: 0.5,
  contorno: { cor: [38, 28, 22], largura: 3 },

  escala: 0.0056,           // antes de aparencia.tamanho
  saida: [742, 505],
  helices: [{ peca: 'pa', cone: 'cone1', cubo: [838, 404], rx: 62, ry: 121 }, { peca: 'pa', cone: 'cone2', cubo: [982, 415], rx: 57, ry: 111 }],
  porta: { y: 519 },
  olhos: [[990, 241.5, 7, 9.3], [1012.5, 241.5, 5.8, 9]],
  visor: '#3b4a50',

  pecas: {
    corpo: { fonte: 'semHelices', contornar: true, apagar: [[540, 519, 893, 519, 904, 523, 960, 522, 960, 590, 540, 590], [590, 508.5, 603, 511, 642, 511, 642, 521, 590, 521]] },
    bandeja: { fonte: 'semHelices', contornar: true, poligono: [555, 519, 893, 519, 904, 523, 960, 522, 960, 585, 555, 585] },
    tampa: { tampa: { poligono: [577, 468, 727, 471, 737, 478, 752, 482, 780, 482, 789, 474, 877, 476, 885, 494, 904, 522, 760, 521, 645, 520.5, 625, 515, 597, 508, 587, 498],
      cor: [164, 144, 108], corBaixo: [134, 116, 86], linha: [52, 38, 26], emendas: [[676, 470, 679, 517], [779, 480, 783, 520], [588, 494, 888, 500]],
      rebites: [[610, 484], [640, 484], [700, 484], [730, 488], [806, 488], [840, 488], [866, 488]] } },
    pa: { fonte: 'limpo', tirando: 'semHelices', poligono: [826, 335, 830, 295, 838, 281, 847, 295, 851, 335, 847, 384, 834, 384] },
    // a ponta do cubo cobre a raiz das pás
    cone1: { fonte: 'semHelices', poligono: [826, 380, 846, 380, 862, 387, 874, 398, 878, 404, 872, 413, 852, 424, 837, 430, 826, 430] },
    cone2: { fonte: 'semHelices', poligono: [970, 392, 987, 391, 1003, 397, 1015, 408, 1018, 415, 1012, 423, 992, 433, 980, 438, 970, 438] }
  }
};

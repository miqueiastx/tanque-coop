// ============================================================================
// HELICÓPTERO PINTADO (v0.23.0, especial do Tatu) — de onde sai cada peça. Lido por
//     python ferramentas/processar_cenario.py pintado-aereo helicoptero
// que gera assets/apoio/helicoptero-pintado.webp e data/apoio/pecas-pintadas-helicoptero.js.
// Tudo em PIXELS da imagem, menos "escala" (metros por pixel).
//   saida    boca de onde saem os disparos. O desenho é encaixado para ela cair no ponto de disparo
//            da ficha do tanque: mudar a arte não muda de onde o tiro sai.
//   rotor    cubo, raio das pás, graus = inclinação da pá na arte, altura = achatamento do giro (visto de lado), pas = quantas
//   cauda    cubo e raio do rotor da cauda (visto de frente: gira inteiro)
//   olhos    [x, y, rx, ry] de cada olho do piloto; visor = cor que os cobre quando ele pisca
// ============================================================================
export default {
  id: 'helicoptero',
  imagens: { limpo: 'pecas/helicoptero-limpo', semHelices: 'pecas/helicoptero-sem-helices' },
  alinhar: [['limpo', 'semHelices', [560, 300, 1100, 580]]],
  limiar: 40,
  reduzir: 0.5,
  contorno: { cor: [46, 32, 26], largura: 3 },

  escala: 0.00564,          // antes de aparencia.tamanho
  saida: [716, 525],
  rotor: { cubo: [757, 173], raio: 450, graus: 7.8, altura: 0.12, pas: 4 },
  cauda: { cubo: [186, 292], raio: 112 },
  olhos: [[929, 372.5, 11.5, 14], [965.5, 371, 9, 13.5]],
  visor: '#33434a',

  pecas: {
    corpo: { fonte: 'semHelices', apagar: [[730, 226, 738, 226, 734, 233, 729, 234], [773, 226, 781, 226, 783, 232, 777, 232]] },
    // uma pá do rotor (a de cima, à esquerda); o jogo repete e inclina
    pa: { fonte: 'limpo', poligono: [300, 100, 365, 100, 700, 153, 714, 160, 714, 181, 680, 180, 640, 180, 300, 134] },
    // as duas pás da cauda, sem o cubo
    cauda: { fonte: 'limpo', poligono: [239, 199, 259, 220, 228, 273, 209, 277, 201, 284, 192, 272, 198, 258], mais: [[119, 360, 138, 379, 179, 328, 181, 312, 172, 304, 165, 302, 148, 314]] }
  }
};

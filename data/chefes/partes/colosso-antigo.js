// ============================================================================
// COLOSSO ANTIGO (três quartos, até a v0.23): reserva, chave "Chefões antigos" do laboratório. O de
// agora é colosso.js.
// PARTES DA IMAGEM — lida por ferramentas/processar_chefes.py, que
// recorta imagens/chefes/colosso.jpeg (fundo magenta) e gera o atlas
// assets/chefes/colosso-antigo.webp e data/chefes/imagens.js. Trocou a imagem? Ajuste
// os pontos abaixo (em PIXELS da imagem original, origem no canto de cima à
// esquerda) e rode: python ferramentas/processar_cenario.py chefes
// As provas (partes desenhadas por cima da imagem) ficam em
// capturas/processamento/chefes/.
//
// Escreva só números, textos entre aspas simples, listas e { chaves: valores }
// (o script lê este arquivo sem JavaScript).
// ============================================================================
export default {
  imagem: 'colosso',            // imagens/chefes/colosso.jpeg (.jpg/.png também)
  // Escala: os pixels "largura" (começo e fim da esteira) viram "metros" no jogo
  // (igual à largura do chassi da ficha do chefe, para a imagem bater com o corpo físico).
  largura: [110, 1235], metros: 10,
  chao: 700,                    // linha de baixo da esteira (fica no chão)
  // Abaixo desta linha fica a parte de baixo (esteira e rodas, presa ao chassi); acima,
  // o casco, que balança na suspensão.
  corte: 622,

  // Canhões que giram (só a parte que gira; a base fica no casco). "remover" sai do
  // casco e vira a peça; "estender" vai junto na peça mas continua no casco (fica
  // escondido atrás do mantelete e cobre a emenda quando o cano gira).
  // pivo = em volta de onde gira; boca = de onde saem os tiros. atira: os tiros
  // da rajada se alternam entre os canhões que atiram.
  canhoes: [
    { remover: [262, 184, 546, 184, 546, 274, 262, 274],
      estender: [546, 190, 600, 190, 600, 270, 546, 270],
      pivo: [600, 240], boca: [272, 228], atira: true },
    { remover: [96, 343, 352, 343, 352, 402, 96, 402],
      estender: [352, 348, 395, 348, 395, 398, 352, 398],
      pivo: [400, 372], boca: [104, 372], atira: true }
  ],

  // Morteiro (tubo que recua ao lançar a bomba gigante). As bombas saem da boca.
  morteiro: {
    remover: [1040, 262, 1138, 196, 1190, 210, 1198, 262, 1112, 326, 1066, 356, 1040, 332],
    pivo: [998, 336], boca: [1165, 226], fixo: true
  },

  // Rodas de apoio que giram (centro e raio). espelhar: a metade de cima está
  // escondida pela saia; usa a metade de baixo espelhada para a roda inteira.
  rodas: [
    { x: 520, y: 634, r: 45, espelhar: true },
    { x: 630, y: 634, r: 45, espelhar: true },
    { x: 740, y: 634, r: 45, espelhar: true },
    { x: 850, y: 634, r: 45, espelhar: true },
    { x: 960, y: 634, r: 45, espelhar: true },
    { x: 1070, y: 634, r: 45, espelhar: true }
  ],

  // Faixas da esteira que "correm" (deslizam) quando o chefe anda. passo = distância
  // entre dois elos (0 = o script mede sozinho).
  esteiras: [
    { recorte: [470, 686, 1125, 700], passo: 0 }
  ],

  // Olhos do robô piloto (brilham e piscam) e a cor do brilho.
  olhos: [ { x: 758, y: 112, r: 7 }, { x: 777, y: 112, r: 7 } ],
  corOlhos: '#ff5a3c',
  // Pálpebra (piscada): retângulo que cobre o visor [x0, y0, x1, y1] e a cor.
  palpebra: [745, 103, 791, 121], corPalpebra: '#55534f',

  // Luzes (brilho que pulsa; piscar = vezes por segundo, 0 = acesa).
  luzes: [
    { x: 597, y: 176, r: 8, cor: '#ff8a3c', piscar: 0.6 },
    { x: 681, y: 181, r: 8, cor: '#ff8a3c', piscar: 0.6, fase: 0.5 }
  ],

  // Saída de fumaça (escapamento) e ponto do motor (fumaça preta com vida baixa).
  escapamento: [1198, 438],
  motor: [820, 420]
};

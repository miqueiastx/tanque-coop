// ============================================================================
// PARTES DA IMAGEM DA FORTALEZA — lida por ferramentas/processar_chefes.py
// (veja o cabeçalho de data/chefes/partes/colosso.js: o que cada campo quer dizer
// e como rodar). Pontos em PIXELS de imagens/chefes/fortaleza.jpeg.
// A Fortaleza não anda: sem rodas nem esteira e sem "corte" (o bunker não balança).
// ============================================================================
export default {
  imagem: 'fortaleza',
  largura: [130, 1215], metros: 9,
  chao: 700,

  canhoes: [
    { remover: [368, 126, 548, 136, 548, 201, 368, 201],
      estender: [548, 138, 615, 138, 615, 206, 548, 206],
      pivo: [640, 182], boca: [382, 163], atira: true }
  ],

  // Os três tubos de morteiro de trás (só a parte de cima; as bases ficam no bunker).
  morteiro: {
    remover: [846, 264, 866, 222, 900, 210, 962, 200, 1002, 204, 1040, 228, 1034, 266],
    pivo: [930, 292], boca: [985, 214]
  },

  // Nichos: a torrinha de dentro sai (desliza no sentido do cano) quando a Fortaleza
  // invoca torres. "remover" tira a torrinha do bunker e o buraco é pintado com
  // "preencher" (o fundo escuro do nicho). sair = quantos pixels ela anda para fora.
  nichos: [
    { remover: [628, 494, 700, 494, 700, 532, 628, 532], preencher: [44, 40, 36],
      direcao: [1, 0], sair: 22 },
    { remover: [990, 500, 1068, 500, 1068, 536, 990, 536], preencher: [44, 40, 36],
      direcao: [1, 0], sair: 22 }
  ],

  olhos: [ { x: 862, y: 375, r: 6 }, { x: 884, y: 375, r: 6 } ],
  corOlhos: '#ff4a3a',
  palpebra: [852, 367, 896, 383], corPalpebra: '#6d6a66',

  // Luzes de alerta: piscam (mais rápido no estágio furioso).
  luzes: [
    { x: 285, y: 345, r: 13, cor: '#ff3b2f', piscar: 1.4 },
    { x: 1102, y: 350, r: 13, cor: '#ff3b2f', piscar: 1.4, fase: 0.5 }
  ],

  escapamento: [983, 340],
  motor: [700, 450]
};

// GERADO a partir do modelo 3D do Pelicano (não editar à mão). Quadro: [x, y, largura, altura, origem x, origem y] na folha, em px.
// A origem é o meio do corpo; ele está virado para a direita. PPU = px por unidade do modelo.
export const FOLHA = 'assets/veiculos/pelicano/quadros.webp', PPU = 64;
// SUBMARINO e MUDANDO ficam noutra folha, que só a garagem baixa: na partida ele gasta menos memória.
export const FOLHA_SUB = 'assets/veiculos/pelicano/submarino.webp';
// v0.55.0: só os 4 quadros de SUBMARINO (a mesma posição na folha), para as fases debaixo d'água: um terço da memória.
export const FOLHA_MAR = 'assets/veiculos/pelicano/mar.webp';
// hélice em 4 posições
export const VOANDO = [
  [0, 0, 433, 196, 261.6, 97.1],
  [435, 0, 433, 196, 261.6, 97.1],
  [0, 198, 433, 196, 261.6, 97.1],
  [435, 198, 433, 195, 261.6, 97.1]
];
// hélice em 4 posições
export const SUBMARINO = [
  [0, 0, 433, 205, 261.6, 127.1],
  [435, 0, 433, 205, 261.6, 127.1],
  [870, 0, 433, 204, 261.6, 127.1],
  [1305, 0, 433, 204, 261.6, 127.1]
];
// de voador (0) a submarino (6)
export const MUDANDO = [
  [435, 207, 433, 193, 261.6, 97.1],
  [1305, 207, 433, 186, 261.6, 97.1],
  [435, 410, 433, 176, 261.6, 97.1],
  [870, 410, 433, 167, 261.6, 97.1],
  [0, 410, 433, 178, 261.6, 105.1],
  [870, 207, 433, 192, 261.6, 116.1],
  [0, 207, 433, 201, 261.6, 124.1]
];
// de fechado a aberto
export const BICO = [
  [525, 396, 173, 83, -111.4, 27.1],
  [350, 396, 173, 95, -111.4, 27.1],
  [175, 396, 173, 109, -111.4, 27.1],
  [0, 396, 173, 126, -111.4, 27.1]
];
// canhão de baixo, apontado para a frente; gira em PONTOS.canhao
export const CANHAO = [700, 396, 109, 49, -1.4, -34.9];
// Pontos em centésimos de unidade, y para baixo: bancos do piloto e do copiloto, eixo do canhão, ponta do canhão, papo, bico (de onde sai o tiro), hélice
export const PONTOS = { lug1: [89.9, -76.1], lug2: [-56.3, -78.9], canhao: [41.1, 92.9], ponta: [159.3, 104.7], papo: [157.9, 117.4], bico: [335.8, 40.9], helice: [-338, -40.9] };
// Copiloto: o robô de sempre com boné vermelho, em quadros lado a lado: olhando para a frente, de olhos fechados, para quem joga e sorrindo.
// larg, alt = px de cada quadro; x, y, escala = lugar dele no desenho do robô (src/engine/robo.js).
export const COPILOTO = { arquivo: 'assets/veiculos/pelicano/copiloto.webp', larg: 222, alt: 242, x: 16.667, y: 116.667, escala: 0.36 };
// v0.55.1: tudo que é medida do desenho mora aqui, para trocar a folha sem mexer no resto. Em centésimos de unidade, y para baixo.
export const BOLHA = { meia: 76, altura: 195 };   // bolha de vidro de cada robô, no submarino
export const CAIXA = { x0: -409, x1: 445, y0: -252, y1: 150 };   // o desenho inteiro, com os robôs

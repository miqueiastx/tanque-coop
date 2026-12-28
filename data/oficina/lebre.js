// ============================================================================
// GARAGEM NOVA DA LEBRE (v0.41.0). Campos explicados em data/oficina/tatu.js; as armas (iguais nos três tanques) em armas.js.
// anel: o anel da torre é uma peça solta (soquete): fica no tanque quando a arma sai.
// pecas e alvo são GERADOS junto com assets/garagem/oficina-lebre.webp (ferramentas/processar_oficina.py): não mexa à mão.
// ============================================================================
import armas from './armas.js';

export default {
  arquivo: 'assets/garagem/oficina-lebre.webp',
  robo: { x: 458, base: 149, escala: 0.335, vizinhas: { direita: 'lanca', baixo: 'blindagem' } },   // o robô do jogador na escotilha: x do desenho dele, corte do busto e tamanho (v0.39.0)
  armas, escapeNaFrente: true, anel: 'soquete', eixo: [780, 248], chao: 684, escala: 0.84, fumaca: [262, 372], bala: 470, bate: [930, 1135],
  partes: {
    blindagem: { nome: 'Blindagem', melhoria: 'vida', mira: [610, 410], zoom: 1, faisca: 270, vizinhas: { cima: 'lanca', baixo: 'motor', direita: 'arma', esquerda: 'motor' },
      pecas: ['Placas traseiras', 'Saia completa', 'Placa da torre', 'Armadura de latão', 'Pá de aço'] },
    motor: { nome: 'Esteira e motor', melhoria: 'velocidade', mira: [600, 600], zoom: 1, faisca: 270, vizinhas: { cima: 'blindagem', direita: 'arma' },
      pecas: ['Segundo escapamento', 'Rodas de tração de latão', 'Esteira de garras', 'Escapamento turbo', 'Rodas reforçadas'] },
    lanca: { nome: 'Lança-mísseis', melhoria: 'recarga', mira: [640, 173], zoom: 1.55, faisca: 30, vizinhas: { cima: 'robo', baixo: 'blindagem', direita: 'arma', esquerda: 'robo' },
      pecas: ['Caixa de 6 tubos', 'Caixa com reforço de aço', 'Lançador pesado', 'Radar', 'Lançador blindado com sensor'] },
    arma: { nome: 'Arma principal', melhoria: 'dano', mira: [850, 280], zoom: 1.3, faisca: 110, vizinhas: { cima: 'lanca', baixo: 'blindagem', esquerda: 'blindagem' } }
  },
  camadas: { esteira: [0, 2, 3, 5], escape: [0, 1, 4] },
  troca: {
    'lanca-1': ['lanca', 'lanca-0', null], 'lanca-3': ['lanca', 'lanca-2', null], 'blindagem-4': ['blindagem', 'blindagem-3', null],
    'motor-3': ['esteira', 'esteira-2', null], 'motor-4': ['escape', 'escape-1', null]
  },
  alvo: {
    'lanca-1': [713, 117], 'lanca-2': [710, 122], 'lanca-3': [706, 122], 'lanca-4': [688, 52], 'lanca-5': [694, 109], 'motor-1': [230, 375], 'motor-2': [318, 535],
    'motor-3': [600, 640], 'motor-4': [260, 390], 'motor-5': [620, 600], 'blindagem-1': [440, 495], 'blindagem-2': [765, 495], 'blindagem-3': [662, 240],
    'blindagem-4': [610, 495], 'blindagem-5': [1050, 540]
  },
  pecas: {
    'corpo': [3, 3, 773, 552, 200, -2], 'soquete': [364, 2135, 50, 91, 768, 205], 'esteira-0': [745, 1579, 732, 209, 235, 464],
    'esteira-2': [3, 1579, 739, 209, 229, 464], 'esteira-3': [3, 1357, 744, 219, 227, 464], 'esteira-5': [750, 1357, 744, 219, 227, 464],
    'escape-0': [3, 2135, 221, 102, 226, 339], 'escape-1': [1416, 1990, 279, 111, 168, 330], 'escape-4': [966, 1990, 292, 124, 155, 318],
    'blindagem-1': [660, 1990, 303, 142, 288, 423], 'blindagem-2': [3, 1990, 654, 142, 288, 423], 'blindagem-3': [661, 558, 654, 398, 288, 167],
    'blindagem-4': [3, 558, 655, 398, 288, 167], 'blindagem-5': [779, 3, 834, 487, 288, 167], 'z-blindagem': [3, 959, 751, 395, 222, 155],
    'lanca-0': [227, 2135, 134, 95, 641, 93], 'lanca-1': [1832, 1990, 127, 108, 640, 74], 'lanca-2': [1698, 1990, 131, 109, 638, 73],
    'lanca-3': [1261, 1990, 152, 124, 628, 58], 'lanca-4': [1322, 1791, 152, 169, 628, 13], 'lanca-5': [1168, 1791, 151, 175, 628, 7],
    'i-motor-1': [1783, 959, 152, 230, 0, 0], 'i-motor-2': [987, 959, 219, 230, 0, 0], 'i-motor-3': [757, 959, 227, 230, 0, 0],
    'i-motor-4': [1209, 959, 210, 230, 0, 0], 'i-motor-5': [1623, 959, 157, 230, 0, 0], 'i-blindagem-1': [1497, 1357, 220, 217, 0, 0],
    'i-blindagem-2': [1477, 1791, 230, 154, 0, 0], 'i-blindagem-3': [1649, 1579, 197, 197, 0, 0], 'i-blindagem-4': [935, 1791, 230, 185, 0, 0],
    'i-blindagem-5': [236, 1791, 230, 192, 0, 0], 'i-lanca-1': [3, 1791, 230, 196, 0, 0], 'i-lanca-2': [469, 1791, 230, 192, 0, 0],
    'i-lanca-3': [702, 1791, 230, 187, 0, 0], 'i-lanca-4': [1480, 1579, 166, 199, 0, 0], 'i-lanca-5': [1422, 959, 198, 230, 0, 0]
  }
};

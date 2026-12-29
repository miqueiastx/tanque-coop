// ============================================================================
// GARAGEM NOVA DO JABUTI (v0.41.0). Campos explicados em data/oficina/tatu.js; as armas (iguais nos três tanques) em armas.js.
// fundo: o buraco da escotilha, desenhado atrás do robô.
// pecas e alvo são GERADOS junto com assets/garagem/oficina-jabuti.webp (ferramentas/processar_oficina.py): não mexa à mão.
// ============================================================================
import armas from './armas.js';

export default {
  arquivo: 'assets/garagem/oficina-jabuti.webp',
  // v0.47.1: a giratória e o raio são pintados na cor do Tatu; aqui, só o pedaço pintado, na cor deste tanque, colado por cima.
  // pecas (geradas da folha das armas da 0.42.2): [x, y, largura, altura no remendo, x, y dentro da peça]. Mudou a folha das armas? Refaça.
  encaixe: { arquivo: 'assets/garagem/oficina-encaixe-jabuti.webp', pecas: {
      'b-metra-2': [124, 146, 106, 115, 2, 0], 'b-metra-3': [2, 343, 119, 68, 2, 0], 'b-metra-5': [363, 2, 116, 117, 3, 0],
      'b-raio-2': [241, 264, 107, 70, 2, 0], 'b-raio-5': [120, 2, 118, 135, 3, 10], 'metra-0': [467, 264, 119, 68, 2, 0],
      'metra-1': [233, 146, 118, 114, 3, 0], 'metra-2': [482, 2, 119, 115, 2, 0], 'metra-3': [2, 146, 119, 115, 2, 0],
      'metra-4': [241, 2, 119, 118, 2, 0], 'metra-5': [354, 146, 118, 114, 2, 0], 'raio-0': [124, 343, 119, 66, 2, 0],
      'raio-1': [124, 264, 114, 70, 2, 0], 'raio-2': [351, 264, 113, 69, 2, 0], 'raio-3': [2, 264, 119, 76, 2, 0], 'raio-4': [2, 2, 115, 141, 6, 4],
      'raio-5': [475, 146, 119, 114, 2, 40]
  } },
  robo: { x: 448, base: 163, escala: 0.335, vizinhas: { direita: 'lanca', baixo: 'blindagem' } },   // o robô do jogador na escotilha: x do desenho dele, corte do busto e tamanho (v0.39.0)
  armas, escapeNaFrente: true, fundo: 'furo', eixo: [834, 261], chao: 684, escala: 0.84, fumaca: [95, 330], bala: 470, bate: [995, 1190],
  partes: {
    blindagem: { nome: 'Blindagem', melhoria: 'vida', mira: [610, 440], zoom: 1, faisca: 270, vizinhas: { cima: 'lanca', baixo: 'motor', direita: 'arma', esquerda: 'motor' },
      pecas: ['Placas dianteiras', 'Saia completa', 'Placa da torre', 'Casco de jabuti', 'Pá de espinhos'] },
    motor: { nome: 'Esteira e motor', melhoria: 'velocidade', mira: [600, 600], zoom: 1, faisca: 270, vizinhas: { cima: 'blindagem', direita: 'arma' },
      pecas: ['Escapamento de aço', 'Esteira reforçada', 'Molas e aros laranja', 'Motor turbo', 'Rodas douradas e garras'] },
    lanca: { nome: 'Lança-mísseis', melhoria: 'recarga', mira: [660, 173], zoom: 1.55, faisca: 30, vizinhas: { cima: 'robo', baixo: 'blindagem', direita: 'arma', esquerda: 'robo' },
      pecas: ['Caixa de 6 tubos', 'Caixa com reforço de aço', 'Lançador pesado', 'Radar', 'Lançador blindado com sensor'] },
    arma: { nome: 'Arma principal', melhoria: 'dano', mira: [900, 280], zoom: 1.3, faisca: 110, vizinhas: { cima: 'lanca', baixo: 'blindagem', esquerda: 'blindagem' } }
  },
  camadas: { esteira: [0, 2, 3, 5], escape: [0, 1, 4] },
  troca: {
    'lanca-1': ['lanca', 'lanca-0', null], 'lanca-3': ['lanca', 'lanca-2', null], 'blindagem-4': ['blindagem', 'blindagem-3', null],
    'motor-3': ['esteira', 'esteira-2', null], 'motor-4': ['escape', 'escape-1', null]
  },
  alvo: {
    'lanca-1': [735, 106], 'lanca-2': [728, 116], 'lanca-3': [729, 110], 'lanca-4': [707, 44], 'lanca-5': [734, 78], 'motor-1': [222, 240], 'motor-2': [555, 640],
    'motor-3': [555, 610], 'motor-4': [225, 340], 'motor-5': [555, 650], 'blindagem-1': [800, 487], 'blindagem-2': [330, 487], 'blindagem-3': [565, 245],
    'blindagem-4': [555, 487], 'blindagem-5': [1110, 487]
  },
  pecas: {
    'blindagem-5': [3, 3, 1071, 434, 107, 177], 'corpo': [3, 440, 962, 419, 72, 146], 'blindagem-3': [968, 440, 886, 357, 107, 177],
    'blindagem-4': [3, 862, 886, 357, 107, 177], 'escape-1': [892, 862, 381, 320, 83, 137], 'esteira-5': [3, 1222, 938, 273, 93, 425],
    'esteira-3': [944, 1222, 918, 261, 104, 425], 'i-lanca-5': [3, 1498, 198, 230, 0, 0], 'i-motor-3': [204, 1498, 230, 218, 0, 0],
    'escape-4': [437, 1498, 411, 216, 53, 241], 'i-blindagem-3': [851, 1498, 230, 200, 0, 0], 'i-lanca-4': [1084, 1498, 166, 199, 0, 0],
    'i-motor-2': [1253, 1498, 230, 198, 0, 0], 'escape-0': [1486, 1498, 381, 196, 83, 261], 'i-lanca-1': [3, 1731, 230, 196, 0, 0],
    'i-lanca-2': [236, 1731, 230, 192, 0, 0], 'i-motor-4': [469, 1731, 230, 192, 0, 0], 'i-lanca-3': [702, 1731, 230, 187, 0, 0],
    'i-motor-5': [935, 1731, 230, 185, 0, 0], 'esteira-0': [924, 1930, 916, 180, 105, 506], 'esteira-2': [3, 1930, 918, 180, 104, 506],
    'i-blindagem-5': [3, 2113, 230, 179, 0, 0], 'lanca-4': [390, 2113, 152, 169, 647, 12], 'lanca-5': [236, 2113, 151, 175, 647, 6],
    'i-blindagem-4': [545, 2113, 230, 151, 0, 0], 'z-blindagem': [778, 2113, 962, 140, 72, 425], 'furo': [1743, 2113, 207, 134, 406, 27],
    'i-blindagem-1': [3, 2295, 230, 129, 0, 0], 'blindagem-1': [1280, 2295, 454, 120, 539, 414], 'blindagem-2': [391, 2295, 886, 120, 107, 414],
    'lanca-3': [236, 2295, 152, 124, 647, 57], 'lanca-2': [1737, 2295, 131, 109, 657, 72], 'lanca-1': [3, 2427, 127, 108, 659, 73],
    'lanca-0': [133, 2427, 134, 95, 660, 92], 'i-blindagem-2': [270, 2427, 230, 85, 0, 0], 'i-motor-1': [503, 2427, 230, 84, 0, 0]
  }
};

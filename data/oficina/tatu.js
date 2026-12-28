// ============================================================================
// GARAGEM NOVA DO TATU (v0.38.0): o tanque grande, montado peça por peça (src/game/garagem-oficina.js).
// A ficha do tanque aponta para cá em garagem.oficina. Tanque sem esse campo usa a garagem de sempre.
//   Medidas em pixels da CENA: 1344 x 756, 200 px por metro, chão em y = 684, eixo da arma em y = 325.
//   partes: as quatro partes que se escolhem no próprio tanque.
//     melhoria = qual melhoria da ficha do tanque ela sobe ('dano' = o nível da arma equipada)
//     mira, zoom = para onde a câmera vai quando a bancada abre; faisca = meia largura da chuva de faíscas
//     vizinhas = para onde vai o direcional (cima, baixo, direita, esquerda)
//     pecas = nome das 5 peças (as da arma ficam no bloco "loja" de cada arma, em data/armas/)
//   camadas: qual desenho aparece em cada nível (o motor troca só alguns: vale o último até o nível)
//   troca: peças que SAEM antes de a nova entrar: [camada, desenho que sai, o que fica enquanto isso]
//   canoDe: no tiro, do x dado para a frente é cano e corre; antes é soquete, luva e aletas, que ficam parados
//   pecas: [x, y, largura, altura no atlas, x, y na cena]. b- = arma sem a peça que sai; o- = a que sai; n- = a que
//     entra, de lado; i- = na bancada; z-blindagem = contorno. alvo = ponto do tanque para onde a peça voa.
// pecas e alvo foram GERADOS junto com assets/garagem/oficina-tatu.webp: não mexa à mão.
// ============================================================================
export default {
  arquivo: 'assets/garagem/oficina-tatu.webp',
  robo: { x: 472, base: 241, escala: 0.335, vizinhas: { direita: 'lanca', baixo: 'blindagem' } },   // o robô do jogador na escotilha: x do desenho dele, corte do busto e tamanho (v0.39.0)
  eixoArma: 325, chao: 684, fumaca: [262, 372], bala: 470,
  partes: {
    blindagem: { nome: 'Blindagem', melhoria: 'vida', mira: [610, 440], zoom: 1, faisca: 270, vizinhas: { cima: 'lanca', baixo: 'motor', direita: 'arma', esquerda: 'motor' },
      pecas: ['Placas traseiras', 'Saia completa', 'Placa da torre', 'Armadura de latão', 'Pá de aço'] },
    motor: { nome: 'Esteira e motor', melhoria: 'velocidade', mira: [600, 600], zoom: 1, faisca: 270, vizinhas: { cima: 'blindagem', direita: 'arma' },
      pecas: ['Segundo escapamento', 'Rodas de tração de latão', 'Esteira de garras', 'Escapamento turbo', 'Rodas reforçadas'] },
    lanca: { nome: 'Lança-mísseis', melhoria: 'recarga', mira: [640, 235], zoom: 1.55, faisca: 30, vizinhas: { cima: 'robo', baixo: 'blindagem', direita: 'arma', esquerda: 'robo' },
      pecas: ['Caixa de 6 tubos', 'Caixa com reforço de aço', 'Lançador pesado', 'Radar', 'Lançador blindado com sensor'] },
    arma: { nome: 'Arma principal', melhoria: 'dano', mira: [850, 342], zoom: 1.3, faisca: 110, vizinhas: { cima: 'lanca', baixo: 'blindagem', esquerda: 'blindagem' } }
  },
  camadas: { esteira: [0, 2, 3, 5], escape: [0, 1, 4] },
  troca: {
    'canhao-2': ['arma', 'o-canhao-2', 'b-canhao-2'], 'canhao-5': ['arma', 'o-canhao-5', 'b-canhao-5'],
    'metra-2': ['arma', 'o-metra-2', 'b-metra-2'], 'metra-3': ['arma', 'o-metra-3', 'b-metra-3'], 'metra-5': ['arma', 'o-metra-5', 'b-metra-5'],
    'raio-2': ['arma', 'o-raio-2', 'b-raio-2'], 'raio-5': ['arma', 'o-raio-5', 'b-raio-5'],
    'lanca-1': ['lanca', 'lanca-0', null], 'lanca-3': ['lanca', 'lanca-2', null], 'blindagem-4': ['blindagem', 'blindagem-3', null],
    'motor-3': ['esteira', 'esteira-2', null], 'motor-4': ['escape', 'escape-1', null]
  },
  canoDe: { canhao: [877, 877, 877, 986, 1022, 1022], metra: [832, 886, 886, 886, 967, 967] },
  recuo: { canhao: 26, metra: 5 },
  alvo: {
    'canhao-1': [957, 321], 'canhao-2': [1120, 321], 'canhao-3': [868, 319], 'canhao-4': [1089, 320], 'canhao-5': [1214, 322], 'metra-1': [853, 354],
    'metra-2': [1032, 322], 'metra-3': [847, 364], 'metra-4': [935, 318], 'metra-5': [1082, 324], 'raio-1': [999, 321], 'raio-2': [1165, 322],
    'raio-3': [926, 321], 'raio-4': [1081, 323], 'raio-5': [1229, 324], 'lanca-1': [721, 199], 'lanca-2': [714, 209], 'lanca-3': [715, 203],
    'lanca-4': [693, 137], 'lanca-5': [720, 171], 'motor-1': [285, 395], 'motor-2': [893, 570], 'motor-3': [600, 620], 'motor-4': [262, 420],
    'motor-5': [608, 625], 'blindagem-1': [456, 505], 'blindagem-2': [748, 505], 'blindagem-3': [660, 325], 'blindagem-4': [600, 500], 'blindagem-5': [1010, 560]
  },
  pecas: {
    'corpo': [3, 3, 737, 513, 233, 26], 'blindagem-1': [774, 2481, 295, 47, 309, 484], 'blindagem-2': [186, 2481, 585, 47, 309, 484],
    'blindagem-3': [1253, 519, 585, 242, 309, 289], 'blindagem-4': [3, 519, 585, 299, 308, 258], 'blindagem-5': [743, 3, 777, 367, 308, 258],
    'esteira-0': [3, 1658, 719, 177, 243, 511], 'esteira-2': [725, 1658, 719, 177, 243, 511], 'esteira-3': [3, 1473, 711, 182, 243, 511],
    'esteira-5': [717, 1473, 711, 182, 243, 511], 'escape-0': [836, 2125, 89, 112, 266, 373], 'escape-1': [928, 2125, 72, 111, 267, 374],
    'escape-4': [1003, 2125, 71, 111, 268, 374], 'z-blindagem': [591, 519, 659, 293, 291, 237], 'canhao-0': [971, 2335, 325, 70, 782, 290],
    'canhao-1': [642, 2335, 326, 70, 782, 290], 'canhao-2': [1613, 2243, 379, 71, 782, 289], 'canhao-3': [928, 2409, 379, 68, 782, 291],
    'canhao-4': [751, 2243, 448, 76, 782, 287], 'canhao-5': [1478, 2125, 486, 89, 782, 281], 'metra-0': [1635, 2409, 236, 68, 782, 291],
    'metra-1': [442, 2125, 236, 114, 782, 291], 'metra-2': [3, 2125, 322, 115, 782, 290], 'metra-3': [1124, 1995, 322, 117, 782, 291],
    'metra-4': [469, 1995, 322, 118, 782, 290], 'metra-5': [794, 1995, 327, 117, 782, 291], 'raio-0': [416, 2409, 279, 69, 782, 290],
    'raio-1': [309, 2335, 330, 70, 782, 290], 'raio-2': [1414, 2335, 513, 69, 782, 290], 'raio-3': [235, 2243, 513, 78, 782, 286],
    'raio-4': [469, 1838, 516, 147, 782, 252], 'raio-5': [459, 1278, 517, 187, 782, 232], 'b-canhao-2': [3, 2335, 303, 71, 782, 289],
    'o-canhao-2': [1341, 2481, 62, 43, 1046, 303], 'n-canhao-2': [1874, 2409, 115, 65, 1046, 293], 'b-canhao-5': [1202, 2243, 408, 76, 782, 287],
    'o-canhao-5': [3, 2481, 114, 65, 1116, 293], 'n-canhao-5': [3, 2243, 152, 89, 1116, 281], 'b-metra-2': [328, 2125, 111, 115, 782, 290],
    'o-metra-2': [1406, 2481, 133, 40, 885, 305], 'n-metra-2': [1072, 2481, 219, 46, 885, 303], 'b-metra-3': [1310, 2409, 322, 68, 782, 291],
    'o-metra-3': [158, 2243, 74, 83, 813, 322], 'b-metra-5': [1449, 1995, 322, 117, 782, 291], 'o-metra-5': [1294, 2481, 44, 44, 1060, 304],
    'n-metra-5': [120, 2481, 63, 53, 1046, 300], 'b-raio-2': [1299, 2335, 112, 70, 782, 290], 'o-raio-2': [698, 2409, 227, 69, 885, 290],
    'n-raio-2': [3, 2409, 410, 69, 885, 290], 'b-raio-5': [988, 1838, 513, 147, 782, 252], 'o-raio-5': [1504, 1838, 45, 146, 1253, 253],
    'n-raio-5': [1212, 1278, 158, 187, 1141, 232], 'lanca-0': [1341, 2125, 134, 95, 646, 178], 'lanca-1': [1211, 2125, 127, 99, 645, 174],
    'lanca-2': [1077, 2125, 131, 101, 643, 172], 'lanca-3': [681, 2125, 152, 113, 633, 160], 'lanca-4': [1447, 1658, 152, 175, 633, 98],
    'lanca-5': [1602, 1658, 151, 174, 633, 99], 'i-motor-1': [1708, 821, 152, 230, 0, 0], 'i-motor-2': [912, 821, 219, 230, 0, 0],
    'i-motor-3': [236, 821, 227, 230, 0, 0], 'i-motor-4': [1134, 821, 210, 230, 0, 0], 'i-motor-5': [1548, 821, 157, 230, 0, 0],
    'i-blindagem-1': [236, 1054, 220, 217, 0, 0], 'i-blindagem-2': [3, 1838, 230, 154, 0, 0], 'i-blindagem-3': [1327, 1054, 197, 197, 0, 0],
    'i-blindagem-4': [1606, 1278, 230, 185, 0, 0], 'i-blindagem-5': [1760, 1054, 230, 192, 0, 0], 'i-canhao-1': [236, 1278, 220, 191, 0, 0],
    'i-canhao-2': [3, 1995, 230, 127, 0, 0], 'i-canhao-3': [236, 1995, 230, 124, 0, 0], 'i-canhao-4': [1756, 1658, 185, 173, 0, 0],
    'i-canhao-5': [1552, 1838, 230, 138, 0, 0], 'i-metra-1': [459, 1054, 230, 210, 0, 0], 'i-metra-2': [236, 1838, 230, 150, 0, 0],
    'i-metra-3': [466, 821, 220, 230, 0, 0], 'i-metra-4': [1431, 1473, 230, 179, 0, 0], 'i-metra-5': [1373, 1278, 230, 186, 0, 0],
    'i-raio-1': [692, 1054, 230, 204, 0, 0], 'i-raio-2': [925, 1054, 230, 203, 0, 0], 'i-raio-3': [3, 821, 230, 230, 0, 0], 'i-raio-4': [3, 1054, 230, 221, 0, 0],
    'i-raio-5': [689, 821, 220, 230, 0, 0], 'i-lanca-1': [1527, 1054, 230, 196, 0, 0], 'i-lanca-2': [3, 1278, 230, 192, 0, 0], 'i-lanca-3': [979, 1278, 230, 187, 0, 0],
    'i-lanca-4': [1158, 1054, 166, 199, 0, 0], 'i-lanca-5': [1347, 821, 198, 230, 0, 0]
  }
};

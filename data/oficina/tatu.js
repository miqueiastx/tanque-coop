// ============================================================================
// GARAGEM NOVA DO TATU (v0.38.0): o tanque grande, montado peça por peça (src/game/garagem-oficina.js).
// A ficha do tanque aponta para cá em garagem.oficina. Tanque sem esse campo usa a garagem de sempre.
//   Medidas em pixels da CENA: 1344 x 756, 200 px por metro, chão em y = 684.
//   partes: as quatro partes que se escolhem no próprio tanque.
//     melhoria = qual melhoria da ficha do tanque ela sobe ('dano' = o nível da arma equipada)
//     mira, zoom = para onde a câmera vai quando a bancada abre; faisca = meia largura da chuva de faíscas
//     vizinhas = para onde vai o direcional (cima, baixo, direita, esquerda)
//     pecas = nome das 5 peças (as da arma ficam no bloco "loja" de cada arma, em data/armas/)
//   eixo: onde a arma encaixa na torre [x, y]. As armas são as mesmas para os três tanques: data/oficina/armas.js
//   bate: x onde a bala de teste bate, sem e com a pá da frente (blindagem 5)
//   camera (opcional): lugar da câmera com o tanque inteiro (sem ela, vale a de data/garagem.js)
//   escala: tamanho do tanque parado na página (1 = normal); na bancada é sempre 1. Os tanques altos usam menos, para caber o robô.
//   escapeNaFrente: o escape é desenhado na frente do casco (Lebre e Jabuti). fundo e anel: peças que aqueles dois têm a mais
//   camadas: qual desenho aparece em cada nível (o motor troca só alguns: vale o último até o nível)
//   troca: peças que SAEM antes de a nova entrar: [camada, desenho que sai, o que fica enquanto isso]
//   pecas: [x, y, largura, altura no atlas, x, y na cena]. i- = na bancada; z-blindagem = contorno. alvo = ponto do tanque para onde a peça voa.
// pecas e alvo são GERADOS junto com assets/garagem/oficina-tatu.webp (ferramentas/processar_oficina.py): não mexa à mão.
// ============================================================================
import armas from './armas.js';

export default {
  arquivo: 'assets/garagem/oficina-tatu.webp',
  robo: { x: 472, base: 241, escala: 0.335, vizinhas: { direita: 'lanca', baixo: 'blindagem' } },   // o robô do jogador na escotilha: x do desenho dele, corte do busto e tamanho (v0.39.0)
  armas, eixo: [782, 325], chao: 684, fumaca: [262, 372], bala: 470, bate: [930, 1100],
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
    'lanca-1': ['lanca', 'lanca-0', null], 'lanca-3': ['lanca', 'lanca-2', null], 'blindagem-4': ['blindagem', 'blindagem-3', null],
    'motor-3': ['esteira', 'esteira-2', null], 'motor-4': ['escape', 'escape-1', null]
  },
  alvo: {
    'lanca-1': [721, 199], 'lanca-2': [714, 209], 'lanca-3': [715, 203], 'lanca-4': [693, 137], 'lanca-5': [720, 171], 'motor-1': [285, 395], 'motor-2': [893, 570],
    'motor-3': [600, 620], 'motor-4': [262, 420], 'motor-5': [608, 625], 'blindagem-1': [456, 505], 'blindagem-2': [748, 505], 'blindagem-3': [660, 325],
    'blindagem-4': [600, 500], 'blindagem-5': [1010, 560]
  },
  pecas: {
    'corpo': [3, 3, 737, 415, 233, 124], 'blindagem-1': [728, 1520, 295, 47, 309, 484], 'blindagem-2': [140, 1520, 585, 47, 309, 484],
    'blindagem-3': [1253, 421, 585, 242, 309, 289], 'blindagem-4': [3, 421, 585, 299, 308, 258], 'blindagem-5': [743, 3, 777, 367, 308, 258],
    'esteira-0': [717, 1155, 719, 177, 243, 511], 'esteira-2': [3, 1340, 719, 177, 243, 511], 'esteira-3': [1168, 956, 711, 182, 243, 511],
    'esteira-5': [3, 1155, 711, 182, 243, 511], 'escape-0': [1422, 1340, 89, 112, 266, 373], 'escape-1': [1514, 1340, 72, 111, 267, 374],
    'escape-4': [1589, 1340, 71, 111, 268, 374], 'z-blindagem': [591, 421, 659, 293, 291, 237], 'lanca-0': [3, 1520, 134, 95, 646, 178],
    'lanca-1': [1797, 1340, 127, 108, 645, 159], 'lanca-2': [1663, 1340, 131, 109, 643, 158], 'lanca-3': [1267, 1340, 152, 124, 633, 143],
    'lanca-4': [879, 1340, 152, 169, 633, 98], 'lanca-5': [725, 1340, 151, 175, 633, 92], 'i-motor-1': [1029, 723, 152, 230, 0, 0],
    'i-motor-2': [233, 723, 219, 230, 0, 0], 'i-motor-3': [3, 723, 227, 230, 0, 0], 'i-motor-4': [455, 723, 210, 230, 0, 0], 'i-motor-5': [869, 723, 157, 230, 0, 0],
    'i-blindagem-1': [1184, 723, 220, 217, 0, 0], 'i-blindagem-2': [1034, 1340, 230, 154, 0, 0], 'i-blindagem-3': [1576, 723, 197, 197, 0, 0],
    'i-blindagem-4': [935, 956, 230, 185, 0, 0], 'i-blindagem-5': [236, 956, 230, 192, 0, 0], 'i-lanca-1': [3, 956, 230, 196, 0, 0],
    'i-lanca-2': [469, 956, 230, 192, 0, 0], 'i-lanca-3': [702, 956, 230, 187, 0, 0], 'i-lanca-4': [1407, 723, 166, 199, 0, 0], 'i-lanca-5': [668, 723, 198, 230, 0, 0]
  }
};

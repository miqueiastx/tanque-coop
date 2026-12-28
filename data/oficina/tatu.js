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
    'corpo': [3, 3, 737, 415, 233, 124], 'blindagem-1': [727, 1518, 294, 47, 310, 484], 'blindagem-2': [140, 1518, 584, 47, 310, 484],
    'blindagem-3': [1253, 421, 584, 242, 310, 289], 'blindagem-4': [3, 421, 585, 297, 308, 260], 'blindagem-5': [743, 3, 777, 365, 308, 260],
    'esteira-0': [713, 1153, 719, 177, 243, 511], 'esteira-2': [3, 1338, 719, 177, 243, 511], 'esteira-3': [1168, 954, 707, 182, 252, 511],
    'esteira-5': [3, 1153, 707, 182, 252, 511], 'escape-0': [1422, 1338, 89, 112, 266, 373], 'escape-1': [1514, 1338, 72, 111, 267, 374],
    'escape-4': [1589, 1338, 71, 111, 268, 374], 'z-blindagem': [591, 421, 659, 293, 291, 237], 'lanca-0': [3, 1518, 134, 95, 646, 178],
    'lanca-1': [1797, 1338, 127, 108, 645, 159], 'lanca-2': [1663, 1338, 131, 109, 643, 158], 'lanca-3': [1267, 1338, 152, 124, 633, 143],
    'lanca-4': [879, 1338, 152, 169, 633, 98], 'lanca-5': [725, 1338, 151, 175, 633, 92], 'i-motor-1': [1029, 721, 152, 230, 0, 0],
    'i-motor-2': [233, 721, 219, 230, 0, 0], 'i-motor-3': [3, 721, 227, 230, 0, 0], 'i-motor-4': [455, 721, 210, 230, 0, 0], 'i-motor-5': [869, 721, 157, 230, 0, 0],
    'i-blindagem-1': [1184, 721, 220, 217, 0, 0], 'i-blindagem-2': [1034, 1338, 230, 154, 0, 0], 'i-blindagem-3': [1576, 721, 197, 197, 0, 0],
    'i-blindagem-4': [935, 954, 230, 185, 0, 0], 'i-blindagem-5': [236, 954, 230, 192, 0, 0], 'i-lanca-1': [3, 954, 230, 196, 0, 0],
    'i-lanca-2': [469, 954, 230, 192, 0, 0], 'i-lanca-3': [702, 954, 230, 187, 0, 0], 'i-lanca-4': [1407, 721, 166, 199, 0, 0], 'i-lanca-5': [668, 721, 198, 230, 0, 0]
  }
};

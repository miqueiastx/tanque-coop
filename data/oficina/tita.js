// ============================================================================
// GARAGEM DO TITÃ EM 3D (v0.46.0): partes e peças. A ficha do Titã aponta para cá em garagem.oficina3d.
// Quem usa: src/game/garagem-tita.js (a página) e src/game/tita-vivo.js (o modelo). Preços, níveis e efeitos NÃO ficam aqui:
// são os das melhorias da ficha (data/veiculos/tita.js) e de data/garagem.js.
//   camera: o Titã inteiro. x, y = para onde ela olha (1 = 1 unidade do modelo; o chão é y 0 e o Titã tem uns 6); alto = quantas unidades
//     cabem na altura da tela (menos = mais perto); giro = para que lado ele está virado, em radianos (0 = de frente; 3,14 = de costas)
//   partes: melhoria = qual melhoria da ficha ela sobe; camera = quando a bancada abre; ponto = onde o mouse ou o dedo acha a parte;
//     vizinhas = para onde vai o direcional; pecas = nome das 5 peças, na ordem dos níveis
// ============================================================================
export default {
  pele: 'assets/veiculos/tita-pele.webp',
  camera: { x: 0, y: 2.92, alto: 9.4, giro: 0.55 },
  vitrine: { x: 0, y: 3.4, alto: 11, giro: 0 },   // antes de comprar: menor, por causa do balão e do preço
  robo: { camera: { giro: 0.3 }, ponto: [0, 4.3, 1.3], vizinhas: { cima: 'lanca', baixo: 'blindagem', direita: 'arma', esquerda: 'motor' } },
  partes: {
    arma: { nome: 'Canhões de antebraço', melhoria: 'dano', camera: { x: 0.3, y: 3.75, alto: 6, giro: 0.72 }, ponto: [1.55, 3.4, 1.6],
      vizinhas: { cima: 'lanca', baixo: 'blindagem', esquerda: 'robo', direita: 'motor' },
      pecas: ['Luva com resfriador', 'Cano longo com freio', 'Amortecedor e tambor', 'Cano extra', 'Canhão de fogo'] },
    lanca: { nome: 'Lança-mísseis', melhoria: 'recarga', camera: { x: -0.2, y: 5.25, alto: 5, giro: 0.5 }, ponto: [-1.12, 6.3, -0.6],
      vizinhas: { baixo: 'robo', direita: 'arma', esquerda: 'motor' },
      pecas: ['Segundo lançador', 'Cinta de aço', 'Lançador de 16 mísseis', 'Radar', 'Mira a laser'] },
    blindagem: { nome: 'Blindagem', melhoria: 'vida', camera: { x: 0, y: 3.05, alto: 8, giro: 0.3 }, ponto: [0, 1.75, 0.9],
      vizinhas: { cima: 'robo', direita: 'arma', esquerda: 'motor' },
      pecas: ['Joelheiras com espinho', 'Saia de aço', 'Couraça de latão', 'Ombreiras de guerra', 'Gola de aço e garras'] },
    motor: { nome: 'Motor e jatos', melhoria: 'velocidade', camera: { x: 0, y: 4.15, alto: 6.9, giro: 2.62 }, ponto: [0, 4.5, -1.7],
      vizinhas: { cima: 'lanca', baixo: 'blindagem', direita: 'robo', esquerda: 'arma' },
      pecas: ['Escapes duplos', 'Propulsores grandes', 'Jatos nas pernas', 'Turbina nas costas', 'Asas a jato'] }
  },
  giro: { dedo: 0.0095, analogico: 3, vitrine: 0.5 },   // quanto ele vira: por pixel arrastado, por segundo no analógico direito e sozinho (antes de comprar)
  // v0.48.1: aparelho lento. etapas = [nitidez, milissegundos por quadro]: passou desse tempo, a nitidez desce para ela, uma de cada vez.
  // Na menor, "vezes" medidas seguidas acima de "desistir" ms (143 = 7 quadros por segundo) trocam o 3D pela pintura, só com o Titã
  // inteiro na tela. descanso = segundos sem medir depois de abrir a página, de comprar e de refazer as peças da luta.
  ritmo: { nitidez: 0.8, etapas: [[0.6, 21], [0.45, 60], [0.3, 100]], desistir: 143, vezes: 3, descanso: 2.5 },
  sons: { voa: 'garagem_troca', encaixa: 'mola_queda', missil: 'missil_lancamento', jato: 'nitro', pousa: 'passos_tita', bala: 'impacto_tanque' }
};

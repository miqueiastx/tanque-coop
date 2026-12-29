// ============================================================================
// ROBÔ DO JOGADOR (v0.42.0, em 3D): o que dá para escolher na oficina do robô, com preços e cores.
// Ele pilota todos os tanques, anda no mapa e aparece nos menus. Como mudar um preço, um nome ou uma cor, ou criar
// uma peça: docs/COMO-PERSONALIZAR.md, "O robô do jogador".
//
// A escolha e as compras ficam no progresso salvo pelo id de cada opção: não troque um id que já saiu.
// Opção com preco 0 é de todo mundo. A primeira de cada lista é a do robô novo. Cor é sempre grátis.
// ============================================================================
const VIVAS = ['#e8493a', '#3f86dc', '#5fae3d', '#f7b733', '#9a6ae0', '#3a3f49'];

export default {
  // O robô marfim com antena já em fotos: aparece sem esperar o 3D e fica no lugar dele onde não há WebGL.
  // Mudou a primeira opção de alguma lista? Gere de novo com ferramentas/robo-padrao.html.
  padrao: { ficha: 'assets/robo/padrao.json', lado: 'assets/robo/padrao-lado.webp', corpo: 'assets/robo/padrao-corpo.webp', voltas: 'assets/robo/padrao-voltas.webp',
    poses: { arquivo: 'assets/robo/padrao-poses.webp', escala: 0.5, ordem: ['aceno', 'alegre', 'festa', 'borda', 'piloto'] } },

  // v0.44.0: o robô colado nas pinturas de escotilha vazia, em px da pintura. cabeca = centro da cabeça; ppu = px por unidade do boneco;
  // borda = onde a escotilha corta o corpo; braco = o braço da frente passa por cima da borda; vidro = cor da cabine sobre o robô (Titã).
  // Poses: src/engine/robo-gerar.js, NAS_PINTURAS.
  pinturas: {
    'assets/historia/abertura-04.webp': { cabeca: [643, 176], ppu: 41.8, borda: 293.5, pose: 'aceno', braco: true },
    'assets/historia/vitoria-colosso.webp': { cabeca: [615, 277], ppu: 31.2, borda: 346, pose: 'alegre', braco: true },
    'assets/historia/vitoria-fortaleza.webp': { cabeca: [332.5, 164.5], ppu: 26.8, borda: 226, pose: 'festa' },
    'assets/historia/vitoria-mamute.webp': { cabeca: [453, 308], ppu: 29, borda: 371, pose: 'borda', braco: true },
    'assets/garagem/vitrine-tatu.webp': { cabeca: [357.5, 89], ppu: 42, borda: 175, pose: 'aceno', braco: true },
    'assets/garagem/vitrine-lebre.webp': { cabeca: [400, 79], ppu: 37, borda: 156, pose: 'aceno', braco: true },
    'assets/garagem/vitrine-jabuti.webp': { cabeca: [477, 65], ppu: 31, borda: 120, pose: 'aceno', braco: true },
    'assets/garagem/vitrine-tita.webp': { cabeca: [281.7, 212.6], ppu: 17.23, borda: 267.4, pose: 'piloto', vidro: [85, 130, 150, 0.14] }
  },
  esperaPintura: 5,   // segundos esperando a foto 3D antes de usar o robô de sempre
  // O título abre sempre com "arquivo" (robô de sempre) ou com a foto guardada no aparelho. "vazia" só serve para fazer essa foto.
  titulo: { arquivo: 'assets/historia/titulo.webp', vazia: 'assets/historia/titulo-vazia.webp', lugar: { cabeca: [585.5, 299], ppu: 32, borda: 369.5, pose: 'aceno', braco: true } },

  // Partes, na ordem da tela. item = a lista de "opcoes"; cor = o campo da cor, que muda com Y.
  //   y, d = altura e distância da câmera; gira = para que lado ele vira (radianos; 0 = de frente)
  // A primeira é o robô inteiro, meio de lado (sem "item": só gira). Só a oficina usa esta lista.
  partes: {
    inteiro: { nome: 'Seu robô', y: 2.75, d: 40, gira: -0.5 },
    cabeca: { nome: 'Cabeça', item: 'cabeca', cor: 'corCabeca', y: 4.1, d: 21, gira: 0 },
    olhos: { nome: 'Olhos', item: 'olho', cor: 'luz', y: 3.85, d: 16, gira: 0 },
    pintura: { nome: 'Pintura', item: 'pad', cor: 'cor', y: 2.5, d: 32.5, gira: 0 },
    adesivo: { nome: 'Adesivo', item: 'ades', cor: 'corAdes', y: 2.05, d: 17.5, gira: 0 },
    costas: { nome: 'Costas', item: 'costas', cor: 'corCostas', y: 2.35, d: 27, gira: 2.55 }
  },

  opcoes: {
    // cores = as cores daquela peça (null = uma só). modelo = nome da peça no 3D, quando é diferente do id.
    cabeca: [
      { id: 'antena', nome: 'Antena', preco: 0, cores: null },
      { id: 'bone', nome: 'Boné', preco: 300, cores: VIVAS },
      { id: 'fones', nome: 'Fones de ouvido', preco: 400, cores: VIVAS },
      { id: 'gato', nome: 'Orelhas de gato', preco: 400, cores: ['#3a3f49', '#f5843a', '#f2efe6', '#f27fb8', '#9a6ae0'] },
      { id: 'palha', nome: 'Chapéu de palha', preco: 500, cores: VIVAS },
      { id: 'capacete', nome: 'Capacete', preco: 500, cores: ['#5f7a2c', '#b39a62', '#5d6673', '#3f86dc'] },
      { id: 'moicano', nome: 'Moicano', preco: 800, cores: VIVAS },
      { id: 'cartola', nome: 'Cartola', preco: 900, cores: ['#33343c', '#7a3fc4', '#b3303c', '#2f7d5a'] },
      { id: 'viking', nome: 'Elmo viking', preco: 1200, cores: ['#8b8f98', '#d9a02f', '#7c5a3a'] },
      { id: 'coroa', nome: 'Coroa', preco: 2000, cores: ['#f2b51d', '#cfd6de', '#f08fb8'] }
    ],
    olho: [
      { id: 'redondos', nome: 'Olhos redondos', preco: 0 },
      { id: 'serios', nome: 'Olhos sérios', preco: 0 },
      { id: 'arregalados', nome: 'Olhos arregalados', preco: 0, modelo: 'grandes' },
      { id: 'felizes', nome: 'Olhos felizes', preco: 0 },
      { id: 'bravos', nome: 'Olhos bravos', preco: 0 },
      { id: 'pisca', nome: 'Piscadela', preco: 100 },
      { id: 'coracao', nome: 'Olhos de coração', preco: 300 },
      { id: 'estrela', nome: 'Olhos de estrela', preco: 300 }
    ],
    pad: [
      { id: 'liso', nome: 'Pintura lisa', preco: 0 },
      { id: 'duas', nome: 'Duas cores', preco: 200 },
      { id: 'listras', nome: 'Listras de corrida', preco: 300 },
      { id: 'camuflado', nome: 'Camuflado', preco: 400 },
      { id: 'onca', nome: 'Pele de onça', preco: 600 },
      { id: 'raios', nome: 'Raios', preco: 600 },
      { id: 'estrelas', nome: 'Noite de estrelas', preco: 800 },
      { id: 'chamas', nome: 'Chamas', preco: 1000 }
    ],
    ades: [
      { id: 'nada', nome: 'Sem adesivo', preco: 0, cores: null },
      { id: 'estrela', nome: 'Estrela', preco: 100, cores: VIVAS },
      { id: 'raio', nome: 'Raio', preco: 100, cores: VIVAS },
      { id: 'coracao', nome: 'Coração', preco: 100, cores: VIVAS },
      { id: 'pata', nome: 'Patinha', preco: 200, cores: VIVAS },
      { id: 'sete', nome: 'Número 7', preco: 200, cores: VIVAS },
      { id: 'foguete', nome: 'Foguete', preco: 300, cores: VIVAS },
      { id: 'dino', nome: 'Dinossauro', preco: 400, cores: VIVAS },
      { id: 'brasil', nome: 'Bandeira do Brasil', preco: 300, cores: null }
    ],
    costas: [
      { id: 'nada', nome: 'Sem acessório', preco: 0, cores: null },
      { id: 'cachecol', nome: 'Cachecol', preco: 300, cores: VIVAS },
      { id: 'gravata', nome: 'Gravata-borboleta', preco: 300, cores: VIVAS },
      { id: 'mochila', nome: 'Mochila', preco: 500, cores: ['#8a6a3a', '#5f7a2c', '#3f86dc', '#e8493a', '#f27fb8'] },
      { id: 'capa', nome: 'Capa de herói', preco: 900, cores: VIVAS },
      { id: 'asas', nome: 'Asas de metal', preco: 1200, cores: ['#c3cad2', '#f2b51d', '#4f97e8', '#f27fb8'] },
      { id: 'jato', nome: 'Mochila a jato', preco: 1500, cores: ['#e8493a', '#3f86dc', '#f7b733', '#6e7683'] }
    ],
    // cores da luz dos olhos e da lataria (valem para qualquer olho e qualquer pintura)
    luz: [
      { id: 'azul', nome: 'Azul', preco: 0, cor: '#5cf0ff' }, { id: 'amarela', nome: 'Amarela', preco: 0, cor: '#ffe14a' },
      { id: 'verde', nome: 'Verde', preco: 0, cor: '#8dff6a' }, { id: 'vermelha', nome: 'Vermelha', preco: 0, cor: '#ff6a5a' },
      { id: 'rosa', nome: 'Rosa', preco: 0, cor: '#ff9df0' }, { id: 'branca', nome: 'Branca', preco: 0, cor: '#f4fbff' }
    ],
    cor: [
      { id: 'marfim', nome: 'Marfim', preco: 0, cor: '#e6dcc2' }, { id: 'azul', nome: 'Azul', preco: 0, cor: '#4f97e8' },
      { id: 'vermelho', nome: 'Vermelho', preco: 0, cor: '#e8493a' }, { id: 'verde', nome: 'Verde', preco: 0, cor: '#74bf4c' },
      { id: 'amarelo', nome: 'Amarelo', preco: 0, cor: '#f7b733' }, { id: 'rosa', nome: 'Rosa', preco: 0, cor: '#f27fb8' },
      { id: 'roxo', nome: 'Roxo', preco: 0, cor: '#9a6ae0' }, { id: 'turquesa', nome: 'Turquesa', preco: 0, cor: '#3cc9b6' },
      { id: 'laranja', nome: 'Laranja', preco: 0, cor: '#f5843a' }, { id: 'grafite', nome: 'Grafite', preco: 0, cor: '#6e7683' },
      { id: 'dourado', nome: 'Dourado', preco: 0, cor: '#e0aa2f' }, { id: 'branco', nome: 'Branco', preco: 0, cor: '#f5f3ec' }
    ]
  },

  // Figuras feitas do 3D (src/engine/robo-gerar.js): tamanho em relação ao desenho, em 1080p (720p faz menores).
  figuras: { lado: 0.5, corpo: 0.6, mapa: 1, giro: 1.2, voltas: 0.8, espera: 25 },   // espera = segundos antes de desistir do 3D

  // Ele olha para quem joga (src/game/olhar-robo.js). Segundos; vida e projetil são os limites para ele NÃO olhar.
  olhar: { cada: [12, 25], vira: 0.32, fica: 1.36, vidaMinima: 0.4, projetil: 14, depoisDoDano: 3, comecoDoChefe: 6 },

  // Piloto dos tanques (busto de lado). escala, x e y = tamanho e canto do desenho do robô, em px da pintura do
  // veículo (assets/veiculos/): a cabeça dele cobre a do piloto pintado, com o mesmo centro e a mesma altura.
  // Tanque fora da lista fica com o piloto da pintura. apagar = [x, y, largura, altura]: resto do piloto antigo na peça da
  // escotilha, que some quando o robô entra. janela (Titã) = contorno do vidro: ele só aparece ali dentro.
  piloto: {
    tatu: { escala: 0.23, x: 575.5, y: 128, apagar: [597, 204, 10, 43] },
    lebre: { escala: 0.23, x: 573.5, y: 104 },
    jabuti: { escala: 0.135, x: 611.7, y: 205.5 },
    tita: { escala: 0.131, x: 734.6, y: 201, janela: [780, 219, 796, 218, 806, 227, 813, 239, 818, 256, 820.5, 275, 820, 295, 817, 310.5, 810, 312, 802, 322, 798, 321, 768, 297, 766, 283, 764, 262, 761, 250, 771, 233] }
  },

  // No mapa de fases (src/game/robo-mapa.js).
  mapa: {
    altura: 92,              // px na tela
    velocidade: 430,         // px por segundo entre fases vizinhas
    velocidadeLonge: 850,    // no máximo, quando a fase escolhida está longe
    passo: 0.17              // passadas para cada 14 px andados: maior = pernas mais rápidas
  }
};

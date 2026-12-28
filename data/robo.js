// ============================================================================
// ROBÔ DO JOGADOR (v0.39.0): o que dá para escolher na oficina do robô, com preços e cores.
// Ele pilota todos os tanques e anda no mapa. Como criar um chapéu, uma cor ou um par de olhos:
// docs/COMO-PERSONALIZAR.md, "O robô do jogador".
//
// A escolha e as compras ficam no progresso salvo pelo id de cada opção: não troque um id que já saiu.
// Opção com preco 0 é de todo mundo. A primeira de cada lista é a do robô novo.
// ============================================================================
export default {
  // Arte: robo.json diz onde cada desenho está dentro de robo.webp: nome: [x, y, largura, altura, posX, posY].
  //   f- = de frente, corpo inteiro; l- = de lado, busto; i- = a peça solta, na bancada.
  //   Desenho que não existir (ainda) simplesmente não aparece. Para trocar a arte, basta trocar os dois arquivos.
  arte: { imagem: 'assets/robo/robo.webp', pecas: 'assets/robo/robo.json' },

  // Partes do corpo, na ordem da tela. campos = as listas de "opcoes" que aparecem na bancada.
  //   mira = onde a plaquinha aponta (px do desenho de frente, 744 x 756); placa = altura dela
  partes: {
    cabeca: { nome: 'Cabeça', campos: ['cabeca'], mira: [282, 140], explica: 'Que chapéu combina com o nosso robô?' },
    olhos: { nome: 'Olhos', campos: ['olho', 'luz'], mira: [252, 280], explica: 'Escolha o jeito do olhar e a cor da luz!' },
    costas: { nome: 'Pescoço e costas', campos: ['costas'], mira: [267, 420], explica: 'Uma capa de herói ou um cachecol?' },
    cor: { nome: 'Pintura', campos: ['cor'], mira: [267, 560], explica: 'Vamos pintar a lataria dele!' }
  },

  opcoes: {
    // desenho = nome da peça em robo.json (sem o f-, l- ou i-); null = já está no corpo do robô, ou não tem peça
    cabeca: [
      { id: 'antena', nome: 'Antena', preco: 0, desenho: 'antena' },
      { id: 'bone', nome: 'Boné', preco: 300, desenho: 'bone' },
      { id: 'capacete', nome: 'Capacete', preco: 500, desenho: 'capacete' },
      { id: 'moicano', nome: 'Moicano', preco: 800, desenho: 'moicano' },
      { id: 'coroa', nome: 'Coroa', preco: 2000, desenho: 'coroa' }
    ],
    costas: [
      { id: 'nada', nome: 'Sem acessório', preco: 0, desenho: null },
      { id: 'cachecol', nome: 'Cachecol', preco: 300, desenho: 'cachecol' },
      { id: 'capa', nome: 'Capa de herói', preco: 900, desenho: 'capa' },
      { id: 'jato', nome: 'Mochila a jato', preco: 1500, desenho: 'jato' }
    ],
    // forma: redondo, serio, arregalado, feliz ou bravo (src/engine/robo.js, olhosRobo)
    olho: [
      { id: 'redondos', nome: 'Redondos', preco: 0, forma: 'redondo' },
      { id: 'serios', nome: 'Sérios', preco: 0, forma: 'serio' },
      { id: 'arregalados', nome: 'Arregalados', preco: 0, forma: 'arregalado' },
      { id: 'felizes', nome: 'Felizes', preco: 0, forma: 'feliz' },
      { id: 'bravos', nome: 'Bravos', preco: 0, forma: 'bravo' }
    ],
    luz: [
      { id: 'azul', nome: 'Luz azul', preco: 0, cor: '#5cf0ff' },
      { id: 'amarela', nome: 'Luz amarela', preco: 0, cor: '#ffe14a' },
      { id: 'verde', nome: 'Luz verde', preco: 0, cor: '#8dff6a' },
      { id: 'vermelha', nome: 'Luz vermelha', preco: 0, cor: '#ff6a5a' },
      { id: 'rosa', nome: 'Luz rosa', preco: 0, cor: '#ff9df0' }
    ],
    // a cor multiplica a lataria: o marfim é a pintura original
    cor: [
      { id: 'marfim', nome: 'Marfim', preco: 0, cor: '#ece4d0' },
      { id: 'azul', nome: 'Azul', preco: 0, cor: '#5aa0eb' },
      { id: 'vermelho', nome: 'Vermelho', preco: 0, cor: '#f0584a' },
      { id: 'verde', nome: 'Verde', preco: 0, cor: '#82c85a' },
      { id: 'amarelo', nome: 'Amarelo', preco: 0, cor: '#fabe3c' },
      { id: 'rosa', nome: 'Rosa', preco: 0, cor: '#f58cc0' },
      { id: 'grafite', nome: 'Grafite', preco: 0, cor: '#7c828e' },
      { id: 'turquesa', nome: 'Turquesa', preco: 0, cor: '#46d2c0' }
    ]
  },

  // Oficina do robô (src/game/oficina-robo.js), em segundos.
  //   voa = a peça da bancada até o robô; volta = a peça devolvida; sai = a antiga saindo; pinta = a tinta descendo;
  //   olho = a troca dos olhos; chega = o robô pulando para a frente do tanque; pressa = quanto acelera com outro comando esperando
  tempos: { voa: 0.62, volta: 0.5, sai: 0.3, pinta: 0.8, olho: 0.34, chega: 0.5, pressa: 1.9 },
  sons: { voar: 'garagem_troca', encaixar: 'mola_queda' },

  // Piloto dos tanques (busto de lado). escala, x e y = tamanho e canto do desenho do robô, em px da pintura do
  // veículo (assets/veiculos/): a cabeça dele cobre a do piloto pintado, com o mesmo centro e a mesma altura.
  // Tanque fora da lista fica com o piloto da pintura. janela (Titã) = contorno do vidro: ele só aparece ali dentro.
  piloto: {
    tatu: { escala: 0.23, x: 575.5, y: 128 },
    lebre: { escala: 0.23, x: 573.5, y: 104 },
    jabuti: { escala: 0.135, x: 611.7, y: 205.5 },
    tita: { escala: 0.131, x: 734.6, y: 201, janela: [780, 219, 796, 218, 806, 227, 813, 239, 818, 256, 820.5, 275, 820, 295, 817, 310.5, 810, 312, 802, 322, 798, 321, 768, 297, 766, 283, 764, 262, 761, 250, 771, 233] }
  },

  // No mapa de fases (src/game/robo-mapa.js). corDetalhe = metal do pescoço, braços e pés do boneco 3D.
  mapa: {
    altura: 92,              // px na tela
    velocidade: 430,         // px por segundo entre fases vizinhas
    velocidadeLonge: 850,    // no máximo, quando a fase escolhida está longe
    passo: 0.17,             // passadas para cada 14 px andados: maior = pernas mais rápidas
    corDetalhe: '#7f7a6e',
    espera: 12               // segundos de espera pela figura 3D antes de ficar com o robô pintado
  }
};

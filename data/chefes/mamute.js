// ============================================================================
// FICHA DE CHEFÃO — "Mamute" (fase 3)
// ----------------------------------------------------------------------------
// Tanque gigante de gelo, com presas na frente. Mais forte que o Colosso e
// com DOIS estágios de fúria (60% e 30% de vida), cada um mais rápido e com
// mais bombas; no último chama rinocerontes. Campos explicados em
// data/chefes/colosso.js.
// ============================================================================
export default {
  id: 'mamute',
  nome: 'MAMUTE',
  vida: 8500,
  pontos: 2200,
  pontosBonus: 4500,
  diamantes: 80,
  duracaoDerrota: 2.6,
  sons: { entrada: 'chefe_entrada', estagio: 'chefe_estagio', destruido: 'chefe_derrotado' },
  // Apresentação quando chega (v0.8.0; tempos em data/historia/reproducao.js):
  //   fala = arquivo de voz (falas/<nome>.wav pelo script); legenda = texto na tela;
  //   quem = personagem (data/historia/personagens.js); subtitulo = embaixo do nome;
  //   anguloPose = até onde o canhão sobe na pose (graus)
  apresentacao: {
    fala: 'chefe-mamute-vortex', quem: 'vortex',
    legenda: 'No gelo, quem manda é o Mamute! Brrr, que medo... de vocês não!',
    subtitulo: 'O tanque das presas de gelo', anguloPose: 45
  },
  // Piscada ao levar dano (v0.5.1: mais curta e leve; o padrão dos veículos é
  // duracao 0.15 s e intensidade 0.45). intensidade = força da tinta vermelha (0 a 1).
  piscarDano: { duracao: 0.06, intensidade: 0.18 },

  chassi: {
    largura: 11, altura: 2.8, chanfro: 1.2,
    densidade: 1.7, atrito: 0.6, amortecimentoGiro: 2,
    centroMassa: { x: 0, y: -0.8 },
    estabilidade: { anguloMaximo: 28, giroVolta: 25 }
  },
  torre: { x: -0.8, y: 1.7, raio: 1.8 },
  rodas: {
    raio: 0.95, posicoesX: [-4.4, -2.6, -0.9, 0.9, 2.6, 4.4], alturaY: -1.7,
    densidade: 1.5, atrito: 1.0, suspensaoHz: 3, amortecimento: 0.85
  },
  motor: { velocidade: 4.5, torque: 300 },
  canhao: {
    arma: 'canhao-mamute',
    anguloMin: -5, anguloMax: 175,
    anguloInicial: 20, velocidadeGiro: 95,
    comprimento: 3.8, espessura: 0.6,
    multiplicadorDano: 1
  },
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 2, penalidadeVida: 0, alturaReposicao: 2 },
  explosaoMorte: { particulas: 90, cores: ['#ffffff', '#cfeeff', '#8fd3ff', '#4f6b8a'], tamanho: 0.7, tremor: 1 },

  // Desenho em partes: vermelho-escuro coberto de neve, presas de marfim,
  // visor e olhos azul-gelo, chaminé atrás.
  visual: {
    estilo: 'brutal',
    contorno: 0.11,
    escalaPiloto: 0.85,
    cores: {
      casco: '#7a3328', cascoClaro: '#96463a', cascoEscuro: '#55221a',
      olhos: '#8fe3ff', farol: '#8fe3ff'
    },
    detalhes: { espinhos: 5, ferrugem: 6, rachaduras: 2, paineis: 0 },
    escape: { x: -4.6, y: 2.7 },
    formasAtras: [
      { tipo: 'retangulo', x: -4.6, y: 1.8, largura: 0.6, altura: 1.6, cor: '#2b2729', contorno: true }   // chaminé
    ],
    formas: [
      { tipo: 'poligono', pontos: [-5.45, 1.3, 3.55, 1.3, 3.2, 1.7, 1.2, 1.78, -1.6, 1.66, -5.2, 1.78], cor: '#eef6fc', contorno: true }, // neve no teto
      { tipo: 'poligono', pontos: [5.3, -0.2, 7.3, 0.2, 7.9, 1.0, 6.9, 0.55, 5.3, 0.45], cor: '#f4ecd8', contorno: true },   // presa de cima
      { tipo: 'poligono', pontos: [5.3, -0.55, 7.0, -0.5, 7.6, 0.05, 6.6, -0.15, 5.3, 0.0], cor: '#e8dcc0', contorno: true }, // presa de baixo
      { tipo: 'circulo', x: 1.4, y: 0.35, raio: 0.5, cor: '#cfe4f5', contorno: true },                                           // emblema
      { tipo: 'poligono', pontos: [1.4, 0.7, 1.72, 0.12, 1.08, 0.12], cor: '#55221a' },
      { tipo: 'retangulo', x: -3.2, y: 0.25, largura: 0.4, altura: 0.4, cor: '#8fe3ff', contorno: true },                       // respiros gelados
      { tipo: 'retangulo', x: -2.6, y: 0.25, largura: 0.4, altura: 0.4, cor: '#8fe3ff', contorno: true },
      { tipo: 'poligono', pontos: [-4.3, -0.5, -3.7, -0.5, -4.0, -1.0], cor: '#eef6fc' },                                         // pingentes de gelo
      { tipo: 'poligono', pontos: [-1.3, -0.5, -0.7, -0.5, -1.0, -1.05], cor: '#eef6fc' },
      { tipo: 'poligono', pontos: [2.0, -0.5, 2.6, -0.5, 2.3, -0.95], cor: '#eef6fc' }
    ]
  },
  aparencia: {
    corChassi: '#5f7f9e', corBorda: '#1b2a3a', corTorre: '#7393b3',
    corCano: '#243446', corRodas: '#c9d8e6', corEsteira: '#18222e', corDetalhe: '#3f5a77',
    formas: [
      { tipo: 'poligono', pontos: [-5.0, 1.4, 4.2, 1.4, 3.6, 1.9, -4.5, 1.9], cor: '#e9f2fb', contorno: true },      // neve no teto
      { tipo: 'poligono', pontos: [5.4, -0.4, 7.4, 0.2, 7.9, 1.0, 7.0, 0.5, 5.4, 0.3], cor: '#f4ecd8', contorno: true },  // presa de cima
      { tipo: 'poligono', pontos: [5.4, -1.0, 7.0, -0.9, 7.6, -0.3, 6.6, -0.5, 5.4, -0.4], cor: '#e8dcc0', contorno: true }, // presa de baixo
      { tipo: 'retangulo', x: 4.2, y: 0.5, largura: 1.4, altura: 0.28, cor: '#8fe3ff' },                               // visor gelado
      { tipo: 'retangulo', x: -2.8, y: -0.5, largura: 0.5, altura: 0.5, cor: '#8fe3ff' },                              // respiros
      { tipo: 'retangulo', x: -2.0, y: -0.5, largura: 0.5, altura: 0.5, cor: '#8fe3ff' },
      { tipo: 'circulo', x: 1.4, y: -0.2, raio: 0.55, cor: '#cfe4f5', contorno: true },                                // emblema
      { tipo: 'poligono', pontos: [1.4, 0.2, 1.75, -0.4, 1.05, -0.4], cor: '#3f5a77' },
      { tipo: 'retangulo', x: -4.6, y: 2.4, largura: 0.6, altura: 1.2, cor: '#2a3a4c', contorno: true },               // chaminé
      { tipo: 'poligono', pontos: [-4.2, -1.3, -3.6, -1.3, -3.9, -1.9], cor: '#e9f2fb' },                              // pingentes de gelo
      { tipo: 'poligono', pontos: [-1.2, -1.3, -0.6, -1.3, -0.9, -2.0], cor: '#e9f2fb' },
      { tipo: 'poligono', pontos: [2.0, -1.3, 2.6, -1.3, 2.3, -1.8], cor: '#e9f2fb' }
    ]
  },

  comportamento: { primeiroAtaque: 2.2, pausaEntreAtaques: 1.4 },
  movimento: {
    distanciaPreferida: 21, tolerancia: 3, recuar: true,
    velocidadeTravado: 0.3, tempoTravado: 2, tempoDestravar: 1,
    // Se o tanque ficar pelas costas (passou por cima, foi lançado...) este tanto de
    // segundos, o chefe vira para ele. Apague para o chefe nunca virar.
    tempoVirar: 1.5
  },
  entrada: { distancia: 40, alturaQueda: 3, tempoCamera: 1.8 },

  ataques: [
    { tipo: 'rajada', peso: 3, recarga: 4, alcance: 48, tiros: 6, intervalo: 0.26, imprecisao: 5, preparo: 0.4 },
    { tipo: 'bomba_gigante', peso: 4, recarga: 5, arma: 'bomba-mamute', quantidade: 1, anguloLancamento: 72,
      preparo: 0.8, previsao: 0.6, aviso: { antecedencia: 1.6, cor: '#3fb6ff', som: 'assobio_bomba' } },
    { tipo: 'invocar', peso: 2, recarga: 14, inimigo: 'besouro', quantidade: 2, limiteVivos: 2, intervalo: 0.9,
      distancia: 3, som: 'chefe_invocar' }
  ],

  // Dois estágios de fúria.
  estagios: [
    {
      vidaAbaixo: 0.6, mensagem: 'O MAMUTE ESTÁ FURIOSO!', brilho: '#3fb6ff',
      cadencia: 1.2, dano: 1.05, velocidade: 1.4,
      ataques: [
        { tipo: 'rajada', peso: 3, recarga: 3.5, alcance: 48, tiros: 7, intervalo: 0.22, imprecisao: 5, preparo: 0.3 },
        { tipo: 'bomba_gigante', peso: 5, recarga: 4, arma: 'bomba-mamute', quantidade: 2, espalhamento: 7,
          anguloLancamento: 72, preparo: 0.7, previsao: 0.6, escalaRaio: 1.2,
          aviso: { antecedencia: 1.6, cor: '#3fb6ff', som: 'assobio_bomba' } },
        { tipo: 'invocar', peso: 2, recarga: 12, inimigo: 'besouro', quantidade: 2, limiteVivos: 3, intervalo: 0.9,
          distancia: 3, som: 'chefe_invocar' }
      ]
    },
    {
      vidaAbaixo: 0.3, mensagem: 'NEVASCA DE AÇO!', brilho: '#ff3b30',
      cadencia: 1.35, dano: 1.1, velocidade: 1.6,
      ataques: [
        { tipo: 'rajada', peso: 3, recarga: 3, alcance: 48, tiros: 8, intervalo: 0.2, imprecisao: 5, preparo: 0.25 },
        { tipo: 'bomba_gigante', peso: 5, recarga: 3.5, arma: 'bomba-mamute', quantidade: 2, espalhamento: 7,
          anguloLancamento: 72, preparo: 0.6, previsao: 0.6, escalaRaio: 1.3,
          aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
        { tipo: 'invocar', peso: 2, recarga: 14, inimigo: 'rinoceronte', quantidade: 1, limiteVivos: 2, intervalo: 0.9,
          distancia: 3, som: 'chefe_invocar' }
      ]
    }
  ]
};

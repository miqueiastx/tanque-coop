// ============================================================================
// FICHA DE CHEFÃO — "Fortaleza" (fase 2)
// ----------------------------------------------------------------------------
// Um bunker gigante com canhão no topo. Não anda (movimento.fixo): cai do
// céu à frente do tanque e fica ali. Ataca com rajadas, um trio de morteiros
// com aviso no chão e chama TORRES pequenas (ataque invocar com uma ficha de
// data/torres/). Campos explicados em data/chefes/colosso.js.
// ============================================================================
export default {
  id: 'fortaleza',
  nome: 'FORTALEZA',
  vida: 8000,
  pontos: 1800,
  pontosBonus: 3500,
  diamantes: 55,
  duracaoDerrota: 2.4,
  sons: { entrada: 'chefe_entrada', estagio: 'chefe_estagio', destruido: 'chefe_derrotado' },
  // Apresentação quando chega (v0.8.0; tempos em data/historia/reproducao.js):
  //   fala = arquivo de voz (falas/<nome>.wav pelo script); legenda = texto na tela;
  //   quem = personagem (data/historia/personagens.js); subtitulo = embaixo do nome;
  //   anguloPose = até onde o canhão sobe na pose (graus)
  apresentacao: {
    fala: 'chefe-fortaleza-vortex', quem: 'vortex',
    legenda: 'Ninguém passa pela minha Fortaleza! Nem tentem!',
    subtitulo: 'O bunker que não se mexe', anguloPose: 35
  },
  // Piscada ao levar dano (v0.5.1: mais curta e leve; o padrão dos veículos é
  // duracao 0.15 s e intensidade 0.45). intensidade = força da tinta vermelha (0 a 1).
  piscarDano: { duracao: 0.06, intensidade: 0.18 },

  // ----------------------------------------------------------- corpo
  // Rodas pequenas e escondidas (aparencia.semRodas): só servem para apoiar no chão.
  chassi: {
    largura: 9, altura: 3.6, chanfro: 1.4,
    densidade: 4, atrito: 1, amortecimentoGiro: 4,
    centroMassa: { x: 0, y: -1.2 },
    estabilidade: { anguloMaximo: 15, giroVolta: 20 }
  },
  torre: { x: 0.6, y: 2.1, raio: 1.7 },
  rodas: {
    raio: 0.6, posicoesX: [-3.4, -1.1, 1.1, 3.4], alturaY: -1.6,
    densidade: 3, atrito: 1.2, suspensaoHz: 4, amortecimento: 0.9
  },
  motor: { velocidade: 1, torque: 600 },
  canhao: {
    arma: 'canhao-fortaleza',
    anguloMin: -5, anguloMax: 175,
    anguloInicial: 25, velocidadeGiro: 80,
    comprimento: 4.2, espessura: 0.7,
    multiplicadorDano: 1
  },
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 2, penalidadeVida: 0, alturaReposicao: 2 },
  explosaoMorte: { particulas: 90, cores: ['#fff1a8', '#ffb347', '#d9822b', '#6b5a43'], tamanho: 0.7, tremor: 1 },

  // Desenho em partes: casamata de concreto sem esteira, torre vermelha,
  // seteiras acesas, sacos de areia e alicerce.
  visual: {
    estilo: 'brutal',
    semRodas: true,
    contorno: 0.12,
    escalaPiloto: 0.85,
    cores: {
      casco: '#8d8780', cascoClaro: '#a9a39b', cascoEscuro: '#67625c',
      torre: '#9c3a2c', torreClaro: '#bf5440', torreEscuro: '#6e2519'
    },
    detalhes: { espinhos: 0, ferrugem: 9, rachaduras: 5, paineis: 0, escapamento: false },
    formasAtras: [
      { tipo: 'poligono', pontos: [-4.9, -1.6, 4.9, -1.6, 5.6, -2.25, -5.6, -2.25], cor: '#5d5349', contorno: true }  // alicerce
    ],
    formas: [
      { tipo: 'listras', x: 0, y: 1.2, largura: 7.6, altura: 0.4, cor: '#f2c230', cor2: '#2b2729' },   // faixa de perigo
      { tipo: 'retangulo', x: 2.4, y: 0.2, largura: 1.8, altura: 0.36, cor: '#1c140b', contorno: true }, // seteiras
      { tipo: 'retangulo', x: -0.8, y: 0.2, largura: 1.8, altura: 0.36, cor: '#1c140b', contorno: true },
      { tipo: 'retangulo', x: 2.4, y: 0.2, largura: 1.2, altura: 0.12, cor: '#ff8c1a' },
      { tipo: 'retangulo', x: -0.8, y: 0.2, largura: 1.2, altura: 0.12, cor: '#ff8c1a' },
      { tipo: 'circulo', x: -3.7, y: -1.25, raio: 0.42, cor: '#c9a66b', contorno: true },              // sacos de areia
      { tipo: 'circulo', x: -2.9, y: -1.3, raio: 0.42, cor: '#bf9a5e', contorno: true },
      { tipo: 'circulo', x: -3.3, y: -0.6, raio: 0.42, cor: '#c9a66b', contorno: true },
      { tipo: 'circulo', x: 3.0, y: -1.3, raio: 0.42, cor: '#bf9a5e', contorno: true },
      { tipo: 'circulo', x: 3.8, y: -1.25, raio: 0.42, cor: '#c9a66b', contorno: true },
      { tipo: 'circulo', x: 3.4, y: -0.6, raio: 0.42, cor: '#bf9a5e', contorno: true },
      { tipo: 'poligono', pontos: [-1.3, -0.75, 1.3, -0.75, 1.0, -1.45, -1.0, -1.45], cor: '#2b2729', contorno: true }, // portão
      { tipo: 'retangulo', x: 0, y: -1.1, largura: 1.6, altura: 0.1, cor: '#ff3b30' }
    ]
  },
  aparencia: {
    semRodas: true,
    corChassi: '#b08a57', corBorda: '#3e2e1a', corTorre: '#8f6f45',
    corCano: '#3a2c1c', corRodas: '#6b5a43', corEsteira: '#3e2e1a', corDetalhe: '#7a5d38',
    formas: [
      { tipo: 'poligono', pontos: [-4.9, -1.8, 4.9, -1.8, 5.6, -2.4, -5.6, -2.4], cor: '#6b5a43', contorno: true },   // alicerce
      { tipo: 'retangulo', x: 0, y: 1.05, largura: 7.4, altura: 0.35, cor: '#9b7a4b' },                              // laje de cima
      { tipo: 'retangulo', x: 2.6, y: 0.2, largura: 1.8, altura: 0.32, cor: '#1c140b' },                             // seteiras
      { tipo: 'retangulo', x: -0.4, y: 0.2, largura: 1.8, altura: 0.32, cor: '#1c140b' },
      { tipo: 'retangulo', x: 2.6, y: 0.2, largura: 1.2, altura: 0.12, cor: '#ff8c1a' },                             // brilho nas seteiras
      { tipo: 'retangulo', x: -0.4, y: 0.2, largura: 1.2, altura: 0.12, cor: '#ff8c1a' },
      { tipo: 'circulo', x: -3.4, y: -1.2, raio: 0.45, cor: '#c9a66b', contorno: true },                             // sacos de areia
      { tipo: 'circulo', x: -2.6, y: -1.25, raio: 0.45, cor: '#c9a66b', contorno: true },
      { tipo: 'circulo', x: 3.5, y: -1.2, raio: 0.45, cor: '#c9a66b', contorno: true },
      { tipo: 'circulo', x: 4.2, y: -1.25, raio: 0.45, cor: '#c9a66b', contorno: true },
      { tipo: 'retangulo', x: -3.6, y: 2.6, largura: 0.12, altura: 2.2, cor: '#2b2b2b' },                            // antena
      { tipo: 'circulo', x: -3.6, y: 3.7, raio: 0.18, cor: '#ff3b30' },
      { tipo: 'poligono', pontos: [-1.5, -0.7, 1.5, -0.7, 1.1, -1.5, -1.1, -1.5], cor: '#e0533a', contorno: true }  // faixa de perigo
    ]
  },

  // ----------------------------------------------------------- comportamento
  comportamento: { primeiroAtaque: 2.5, pausaEntreAtaques: 1.5 },
  movimento: {
    fixo: true,               // não anda: fica onde caiu
    distanciaPreferida: 0, tolerancia: 0,
    velocidadeTravado: 0.3, tempoTravado: 2, tempoDestravar: 1,
    // Se o tanque ficar pelas costas (passou por cima, foi lançado...) este tanto de
    // segundos, o chefe vira para ele. Apague para o chefe nunca virar.
    tempoVirar: 1.5
  },
  entrada: { distancia: 42, alturaQueda: 3, tempoCamera: 2 },

  // ----------------------------------------------------------- ataques
  // invocar com espacamento: cada torre chamada fica "espacamento" metros depois da anterior.
  ataques: [
    { tipo: 'rajada', peso: 3, recarga: 4, alcance: 55, tiros: 6, intervalo: 0.24, imprecisao: 6, preparo: 0.4 },
    { tipo: 'bomba_gigante', peso: 4, recarga: 5.5, arma: 'morteiro-fortaleza', quantidade: 2, espalhamento: 6,
      anguloLancamento: 70, preparo: 0.9, previsao: 0.5, aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
    { tipo: 'invocar', peso: 2, recarga: 16, inimigo: 'torre-metralhadora', quantidade: 2, limiteVivos: 2, intervalo: 0.8,
      distancia: 5, espacamento: 6, som: 'chefe_invocar' }
  ],

  estagios: [
    {
      vidaAbaixo: 0.5, mensagem: 'A FORTALEZA ABRIU FOGO TOTAL!', brilho: '#ff8c1a',
      cadencia: 1.25, dano: 1, velocidade: 1,
      ataques: [
        { tipo: 'rajada', peso: 3, recarga: 3.5, alcance: 55, tiros: 8, intervalo: 0.2, imprecisao: 6, preparo: 0.3 },
        { tipo: 'bomba_gigante', peso: 5, recarga: 4.5, arma: 'morteiro-fortaleza', quantidade: 3, espalhamento: 6,
          anguloLancamento: 70, preparo: 0.7, previsao: 0.5, aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
        { tipo: 'invocar', peso: 2, recarga: 13, inimigo: 'torre-metralhadora', quantidade: 3, limiteVivos: 3, intervalo: 0.7,
          distancia: 5, espacamento: 6, som: 'chefe_invocar' }
      ]
    }
  ]
};

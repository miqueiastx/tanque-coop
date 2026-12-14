// ============================================================================
// FICHA DE CHEFÃO — "Colosso"
// ----------------------------------------------------------------------------
// Um chefe usa TODOS os campos de um veículo (veja data/veiculos/tatu.js:
// chassi, torre, rodas, motor, canhao, desvirar, explosaoMorte, aparencia) e
// mais os blocos de chefe: comportamento, movimento, entrada, ataques e estagios.
// Distâncias em metros, tempos em segundos, ângulos em graus.
// ============================================================================
export default {
  id: 'colosso',
  nome: 'COLOSSO',            // aparece na barra de vida e no aviso de entrada
  vida: 9000,                 // ~70 s com os bots, ~90 s com jogadores (v0.2.4: 13000; v0.3.0: luta mais curta)
  pontos: 1500,               // pontos por destruir
  pontosBonus: 3000,          // bônus extra por vencer o chefe
  diamantes: 40,                 // diamantes por derrotar o chefe
  duracaoDerrota: 2.2,        // segundos de explosões em sequência antes da explosão final
  // Sons (ids de data/audio/efeitos.js)
  //   entrada = quando aparece; estagio = ao mudar de estágio; destruido = explosão final
  sons: { entrada: 'chefe_entrada', estagio: 'chefe_estagio', destruido: 'chefe_derrotado' },
  // Apresentação quando chega (v0.8.0; tempos em data/historia/reproducao.js):
  //   fala = arquivo de voz (falas/<nome>.wav pelo script); legenda = texto na tela;
  //   quem = personagem (data/historia/personagens.js); subtitulo = embaixo do nome;
  //   anguloPose = até onde o canhão sobe na pose (graus)
  apresentacao: {
    fala: 'chefe-colosso-vortex', quem: 'vortex',
    legenda: 'Conheçam o Colosso, o tanque mais gigante que eu já construí!',
    subtitulo: 'O tanque gigante', anguloPose: 50
  },
  // Piscada ao levar dano (v0.5.1: mais curta e leve; o padrão dos veículos é
  // duracao 0.15 s e intensidade 0.45). intensidade = força da tinta vermelha (0 a 1).
  piscarDano: { duracao: 0.06, intensidade: 0.18 },

  // ----------------------------------------------------------- corpo (veículo)
  chassi: {
    largura: 10, altura: 2.4, chanfro: 1.0,
    densidade: 1.6, atrito: 0.6, amortecimentoGiro: 2,
    centroMassa: { x: 0, y: -0.7 },   // bem baixo: estável
    // Nunca capota: acima deste ângulo, o giro é travado e corrigido.
    estabilidade: { anguloMaximo: 28, giroVolta: 25 }
  },
  torre: { x: -0.6, y: 1.45, raio: 1.6 },
  rodas: {
    raio: 0.9, posicoesX: [-4, -2, 0, 2, 4], alturaY: -1.5,
    densidade: 1.5, atrito: 1.0, suspensaoHz: 3, amortecimento: 0.85
  },
  motor: { velocidade: 4, torque: 220 },   // lento e forte
  canhao: {
    arma: 'canhao-colosso',
    anguloMin: -5, anguloMax: 175,       // 175 = consegue mirar para trás
    anguloInicial: 20, velocidadeGiro: 90,
    comprimento: 3.4, espessura: 0.55,
    multiplicadorDano: 1
  },
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 2, penalidadeVida: 0, alturaReposicao: 2 },
  explosaoMorte: { particulas: 90, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5a5a5a'], tamanho: 0.7, tremor: 1 },

  // Desenho em partes (v0.8.0, redesenhado da referência imagens/referencias/chefe-colosso):
  // tanque gigante carvão e vermelho enferrujado, duas torres (a principal com freio de boca
  // e uma segunda, mais baixa, na frente), morteiro duplo nas costas (as bombas saem dele),
  // rodagem com muitas rodas, espinhos e robô de visor vermelho na escotilha.
  // Coordenadas em metros a partir do centro do casco (x para a FRENTE, y para cima).
  // Só desenho: corpo, rodas e canhão da física continuam os mesmos.
  visual: {
    estilo: 'brutal',
    contorno: 0.11,
    escalaPiloto: 0.85,
    cores: {
      casco: '#7d2e24', cascoClaro: '#9c4434', cascoEscuro: '#521c16',
      torre: '#a3372a', torreClaro: '#c9553f', torreEscuro: '#6a2018',
      cano: '#383232', canoClaro: '#5a5252', canoEscuro: '#1f1b1b',
      esteira: '#2a2626', esteiraElos: '#4a4343', rodas: '#5a5252', rodasMiolo: '#2c2828'
    },
    cano: { anel: true, freio: true },
    detalhes: { espinhos: 9, ferrugem: 12, rachaduras: 3, paineis: 0 },
    // muitas rodas de apoio (só desenho), roda motriz e roda-guia grandes
    rodagem: {
      rodas: 9, raioRoda: 0.52, abertura: 0.35,
      motriz: { raio: 0.8, altura: 0.3, x: 0 },
      guia: { raio: 0.72, altura: 0.34, x: 0 },
      roletes: [0.22, 0.5, 0.78], raioRolete: 0.16
    },
    escape: { x: -4.75, y: 2.7 },        // fumaça sai da chaminé
    // morteiro duplo nas costas: as bombas gigantes saem daqui (ataque bomba_gigante)
    morteiro: { x: -3.55, y: 1.9, angulo: 125, tubos: 2, espessura: 0.36, comprimento: 1.6, base: { largura: 1.5, altura: 0.55 } },
    // segunda torre, baixa, na frente: segue metade da mira e recua junto
    canhoesExtras: [{ x: 3.1, y: 0.85, comprimento: 2.6, espessura: 0.36, angulo: 6, segueMira: 0.45, freio: true }],
    luzes: [{ x: 4.75, y: 0.7, raio: 0.13, cor: '#ff5a3a', piscar: 0 }],   // farol vermelho
    formasAtras: [
      { tipo: 'retangulo', x: -4.75, y: 1.8, largura: 0.42, altura: 1.7, cor: '#2b2729', contorno: true }   // chaminé
    ],
    formas: [
      // bloco blindado de cima (dá o volume da referência; a torre fica por cima dele)
      { tipo: 'poligono', pontos: [-4.3, 1.1, 2.4, 1.1, 2.0, 1.95, -4.0, 1.95], cor: '#8a3227', claro: '#ab4a38', escuro: '#5a1e17', contorno: true },
      { tipo: 'poligono', pontos: [-1.0, 1.2, 0.2, 1.2, 0.2, 1.85, -1.0, 1.85], cor: '#6a6260', claro: '#857c79', escuro: '#4a4442', contorno: true },   // placa cinza
      { tipo: 'poligono', pontos: [1.6, 1.55, 2.0, 1.7, 1.6, 1.85], cor: '#9a938f', contorno: true },          // espinhos do bloco
      { tipo: 'poligono', pontos: [-2.4, 1.95, -2.2, 2.35, -2.0, 1.95], cor: '#9a938f', contorno: true },
      // saia blindada cinza enferrujada sobre a esteira
      { tipo: 'poligono', pontos: [-4.7, -0.2, 4.2, -0.2, 4.75, 0.5, -4.45, 0.5], cor: '#5b5452', claro: '#77706d', escuro: '#3a3433', contorno: true },
      { tipo: 'retangulo', x: -2.6, y: 0.15, largura: 0.06, altura: 0.6, cor: '#2b2729' },                       // juntas das placas
      { tipo: 'retangulo', x: -0.4, y: 0.15, largura: 0.06, altura: 0.6, cor: '#2b2729' },
      { tipo: 'retangulo', x: 1.8, y: 0.15, largura: 0.06, altura: 0.6, cor: '#2b2729' },
      { tipo: 'listras', x: 3.2, y: 0.85, largura: 1.6, altura: 0.26, cor: '#f2c230', cor2: '#2b2729' },        // faixa de perigo
      // aríete na frente
      { tipo: 'poligono', pontos: [4.85, -0.55, 6.25, -0.2, 6.25, 0.2, 4.85, 0.6], cor: '#5b5452', claro: '#77706d', escuro: '#3a3433', contorno: true },
      { tipo: 'circulo', x: -2.8, y: 1.5, raio: 0.3, cor: '#d9b84a', contorno: true },                         // emblema do Vórtex
      { tipo: 'circulo', x: -2.8, y: 1.5, raio: 0.14, cor: '#a3372a' },
      { tipo: 'retangulo', x: -4.0, y: 0.8, largura: 0.3, altura: 0.3, cor: '#ff6a00', contorno: true },        // respiros (brilho do motor)
      { tipo: 'retangulo', x: -3.55, y: 0.8, largura: 0.3, altura: 0.3, cor: '#ff6a00', contorno: true },
      { tipo: 'circulo', x: -4.1, y: -0.02, raio: 0.07, cor: '#c9c2bd' },                                       // rebites da saia
      { tipo: 'circulo', x: -2.5, y: -0.02, raio: 0.07, cor: '#c9c2bd' },
      { tipo: 'circulo', x: -0.6, y: -0.02, raio: 0.07, cor: '#c9c2bd' },
      { tipo: 'circulo', x: 1.3, y: -0.02, raio: 0.07, cor: '#c9c2bd' },
      { tipo: 'circulo', x: 3.2, y: -0.02, raio: 0.07, cor: '#c9c2bd' }
    ]
  },
  aparencia: {
    corChassi: '#5b546b', corBorda: '#1e1a26', corTorre: '#6d6680',
    corCano: '#2a2632', corRodas: '#a79fb8', corEsteira: '#1b1820', corDetalhe: '#3d3749',
    // Desenho próprio (x para a FRENTE do chefe, y para cima, metros a partir do centro do casco).
    formas: [
      { tipo: 'poligono', pontos: [-4.4, 1.2, 3.6, 1.2, 3.0, 1.6, -3.9, 1.6], cor: '#4a4458', contorno: true },  // placa de cima
      { tipo: 'poligono', pontos: [5.0, -1.2, 6.1, -0.8, 5.0, 0.5], cor: '#3a3346', contorno: true },           // aríete
      { tipo: 'retangulo', x: -4.1, y: 2.2, largura: 0.6, altura: 1.3, cor: '#2b2733', contorno: true },          // chaminés
      { tipo: 'retangulo', x: -3.3, y: 2.0, largura: 0.5, altura: 0.9, cor: '#2b2733', contorno: true },
      { tipo: 'retangulo', x: 3.9, y: 0.45, largura: 1.3, altura: 0.26, cor: '#ff8c1a' },                         // visor
      { tipo: 'retangulo', x: -2.6, y: -0.45, largura: 0.5, altura: 0.5, cor: '#ff6a00' },                        // respiros
      { tipo: 'retangulo', x: -1.8, y: -0.45, largura: 0.5, altura: 0.5, cor: '#ff6a00' },
      { tipo: 'circulo', x: 1.2, y: -0.2, raio: 0.5, cor: '#d9b84a', contorno: true },                            // emblema
      { tipo: 'circulo', x: 1.2, y: -0.2, raio: 0.22, cor: '#5b546b' },
      { tipo: 'circulo', x: -4.0, y: 0.75, raio: 0.13, cor: '#c9c2d6' },                                          // rebites
      { tipo: 'circulo', x: -2.4, y: 0.75, raio: 0.13, cor: '#c9c2d6' },
      { tipo: 'circulo', x: -0.8, y: 0.75, raio: 0.13, cor: '#c9c2d6' },
      { tipo: 'circulo', x: 0.8, y: 0.75, raio: 0.13, cor: '#c9c2d6' },
      { tipo: 'circulo', x: 2.4, y: 0.75, raio: 0.13, cor: '#c9c2d6' }
    ]
  },

  // ----------------------------------------------------------- comportamento
  comportamento: {
    primeiroAtaque: 2.5,      // segundos depois de aparecer até o primeiro ataque
    pausaEntreAtaques: 1.6    // descanso entre um ataque e o próximo
  },
  movimento: {
    distanciaPreferida: 22,   // fica a esta distância do tanque
    tolerancia: 3,            // folga antes de andar de novo
    recuar: true,             // se o tanque chegar perto demais, dá ré
    // Se tentar andar e ficar parado (preso num morro), dá ré um pouco e tenta de novo.
    velocidadeTravado: 0.3, tempoTravado: 2, tempoDestravar: 1,
    // Se o tanque ficar pelas costas (passou por cima, foi lançado...) este tanto de
    // segundos, o chefe vira para ele. Apague para o chefe nunca virar.
    tempoVirar: 1.5
  },
  entrada: {
    distancia: 40,            // metros à frente do tanque onde aparece
    alturaQueda: 3,           // cai deste tanto acima do chão
    tempoCamera: 1.8          // segundos em que a câmera mostra o chefe (jogadores continuam no controle)
  },

  // ----------------------------------------------------------- ataques
  // Todo ataque tem: tipo, peso (chance de ser escolhido), recarga (segundos até repetir)
  // e, opcional, alcance (só usa se o tanque estiver até essa distância).
  //   rajada:        tiros, intervalo, imprecisao (graus), preparo (s), arma (padrão: a do canhão), som
  //   bomba_gigante: arma, quantidade, espalhamento (m entre bombas), anguloLancamento (graus),
  //                  preparo (s levantando o cano), previsao (0 = mira onde o tanque está; 1 = onde ele
  //                  vai estar), escalaRaio (multiplica o raio da arma),
  //                  aviso: { antecedencia (s antes do impacto), cor, som (toca quando o aviso aparece) }
  //   invocar:       inimigo (id em data/veiculos/), quantidade, limiteVivos, intervalo, distancia, som
  ataques: [
    { tipo: 'rajada', peso: 3, recarga: 4, alcance: 45, tiros: 5, intervalo: 0.28, imprecisao: 5, preparo: 0.4 },
    { tipo: 'bomba_gigante', peso: 4, recarga: 5, arma: 'bomba-colosso', quantidade: 1, anguloLancamento: 72,
      preparo: 0.9, previsao: 0.6, aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
    { tipo: 'invocar', peso: 2, recarga: 14, inimigo: 'besouro', quantidade: 2, limiteVivos: 2, intervalo: 0.9,
      distancia: 3, som: 'chefe_invocar' }
  ],

  // ----------------------------------------------------------- estágios
  // Quando a vida cai abaixo de vidaAbaixo (0.5 = 50%), entra no estágio.
  //   cadencia: >1 ataca mais seguido   dano: multiplica o dano   velocidade: multiplica a velocidade
  //   ataques: (opcional) troca a lista de ataques   brilho: cor da aura   mensagem: aviso na tela
  estagios: [
    {
      vidaAbaixo: 0.5, mensagem: 'O COLOSSO ESTÁ FURIOSO!', brilho: '#ff3b30',
      cadencia: 1.3, dano: 1, velocidade: 1.6,
      ataques: [
        { tipo: 'rajada', peso: 3, recarga: 4, alcance: 45, tiros: 6, intervalo: 0.24, imprecisao: 5, preparo: 0.3 },
        { tipo: 'bomba_gigante', peso: 5, recarga: 3.5, arma: 'bomba-colosso', quantidade: 2, espalhamento: 7,
          anguloLancamento: 72, preparo: 0.7, previsao: 0.6, escalaRaio: 1.35,
          aviso: { antecedencia: 1.6, cor: '#ff2a2a', som: 'assobio_bomba' } },
        { tipo: 'invocar', peso: 2, recarga: 12, inimigo: 'besouro', quantidade: 2, limiteVivos: 3, intervalo: 0.9,
          distancia: 3, som: 'chefe_invocar' }
      ]
    }
  ]
};

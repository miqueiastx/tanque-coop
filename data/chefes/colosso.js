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

  // Desenho em partes: carvão com torre vermelha, aríete na frente,
  // duas chaminés atrás e faixa de perigo. Coordenadas em metros a partir do
  // centro do casco (x para a FRENTE, y para cima).
  visual: {
    estilo: 'brutal',
    contorno: 0.11,
    escalaPiloto: 0.85,
    cores: {
      casco: '#47403f', cascoClaro: '#615856', cascoEscuro: '#2e2928',
      torre: '#9c3a2c', torreClaro: '#bf5440', torreEscuro: '#6e2519'
    },
    detalhes: { espinhos: 7, ferrugem: 8, rachaduras: 3, paineis: 0 },
    escape: { x: -4.1, y: 3.1 },        // fumaça sai da chaminé
    formasAtras: [
      { tipo: 'retangulo', x: -4.1, y: 1.9, largura: 0.6, altura: 2.4, cor: '#2b2729', contorno: true },   // chaminés
      { tipo: 'retangulo', x: -3.3, y: 1.6, largura: 0.5, altura: 1.8, cor: '#2b2729', contorno: true }
    ],
    formas: [
      { tipo: 'poligono', pontos: [4.7, -0.5, 6.3, -0.15, 6.3, 0.25, 4.7, 0.8], cor: '#6d6567', contorno: true }, // aríete
      { tipo: 'listras', x: 2.2, y: 0.05, largura: 3.2, altura: 0.36, cor: '#f2c230', cor2: '#2b2729' },        // faixa de perigo
      { tipo: 'circulo', x: -2.2, y: 0.35, raio: 0.46, cor: '#d9b84a', contorno: true },                       // emblema
      { tipo: 'circulo', x: -2.2, y: 0.35, raio: 0.2, cor: '#47403f' },
      { tipo: 'retangulo', x: -3.9, y: 0.1, largura: 0.36, altura: 0.36, cor: '#ff6a00', contorno: true },      // respiros (brilho do motor)
      { tipo: 'retangulo', x: -3.35, y: 0.1, largura: 0.36, altura: 0.36, cor: '#ff6a00', contorno: true }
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

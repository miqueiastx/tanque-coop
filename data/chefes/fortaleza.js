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

  // Desenho em partes (v0.8.0, redesenhado da referência imagens/referencias/chefe-fortaleza):
  // bunker parado de concreto com placas vermelhas, sacos de areia, torre giratória com canhão,
  // tubos de morteiro atrás (as bombas saem deles), janela blindada com o robô comandante,
  // nichos de onde saem as torres chamadas e luzes de alerta nas pontas. Só desenho.
  visual: {
    estilo: 'brutal',
    semRodas: true,
    contorno: 0.12,
    escalaPiloto: 0.85,
    cores: {
      casco: '#9a948c', cascoClaro: '#b8b2a9', cascoEscuro: '#6c6760',
      torre: '#a3372a', torreClaro: '#c9553f', torreEscuro: '#6a2018',
      cano: '#3a3535', canoClaro: '#5c5656', canoEscuro: '#211d1d'
    },
    cano: { anel: true, freio: true },
    detalhes: { espinhos: 0, ferrugem: 9, rachaduras: 6, paineis: 0, escapamento: false },
    morteiro: { x: -3.0, y: 1.75, angulo: 118, tubos: 2, espessura: 0.42, comprimento: 1.7, base: { largura: 1.7, altura: 0.5 } },
    luzes: [
      { x: -4.15, y: 2.0, raio: 0.2, cor: '#ff3b30', piscar: 1.1 },
      { x: 4.15, y: 2.0, raio: 0.2, cor: '#ff3b30', piscar: 1.1, fase: 0.5 }
    ],
    formasAtras: [
      { tipo: 'poligono', pontos: [-4.9, -1.6, 4.9, -1.6, 5.6, -2.25, -5.6, -2.25], cor: '#6e675e', claro: '#8a8278', escuro: '#4f4943', contorno: true },  // laje da base
      { tipo: 'retangulo', x: -4.15, y: 1.9, largura: 0.22, altura: 0.35, cor: '#3a3535', contorno: true },   // postes das luzes
      { tipo: 'retangulo', x: 4.15, y: 1.9, largura: 0.22, altura: 0.35, cor: '#3a3535', contorno: true }
    ],
    formas: [
      // placas vermelhas parafusadas
      { tipo: 'poligono', pontos: [-4.2, 0.55, -1.3, 0.55, -1.3, 1.35, -4.0, 1.35], cor: '#a3372a', claro: '#c9553f', escuro: '#6a2018', contorno: true },
      { tipo: 'poligono', pontos: [2.6, 0.55, 4.25, 0.55, 3.9, 1.35, 2.6, 1.35], cor: '#a3372a', claro: '#c9553f', escuro: '#6a2018', contorno: true },
      { tipo: 'listras', x: 0, y: 1.6, largura: 8.2, altura: 0.3, cor: '#f2c230', cor2: '#2b2729' },     // faixa de perigo no topo
      // janela blindada com o robô comandante (visor vermelho)
      { tipo: 'retangulo', x: 0.65, y: 0.85, largura: 3.2, altura: 1.05, cor: '#4a4545', contorno: true },
      { tipo: 'retangulo', x: 0.65, y: 0.85, largura: 2.7, altura: 0.7, cor: '#1c1616', contorno: true },
      { tipo: 'poligono', pontos: [0.15, 0.5, 1.15, 0.5, 1.1, 1.05, 0.2, 1.05], cor: '#6e6a6a', contorno: true },
      { tipo: 'retangulo', x: 0.65, y: 0.85, largura: 0.75, altura: 0.14, cor: '#ff3b30' },
      { tipo: 'retangulo', x: -0.35, y: 0.85, largura: 0.1, altura: 0.7, cor: '#4a4545' },              // grade da janela
      { tipo: 'retangulo', x: 1.65, y: 0.85, largura: 0.1, altura: 0.7, cor: '#4a4545' },
      // nichos das torres chamadas (arco escuro com uma torre pequena dentro)
      { tipo: 'retangulo', x: -2.55, y: -0.9, largura: 1.9, altura: 1.3, cor: '#6c6760', contorno: true },
      { tipo: 'retangulo', x: -2.55, y: -0.95, largura: 1.5, altura: 1.0, cor: '#241d1a', contorno: true },
      { tipo: 'circulo', x: -2.55, y: -1.1, raio: 0.36, cor: '#6c6760', claro: '#8a8278', escuro: '#4f4943', contorno: true },
      { tipo: 'retangulo', x: -3.0, y: -1.0, largura: 0.5, altura: 0.14, cor: '#3a3535', contorno: true },
      { tipo: 'retangulo', x: 2.75, y: -0.9, largura: 1.9, altura: 1.3, cor: '#6c6760', contorno: true },
      { tipo: 'retangulo', x: 2.75, y: -0.95, largura: 1.5, altura: 1.0, cor: '#241d1a', contorno: true },
      { tipo: 'circulo', x: 2.75, y: -1.1, raio: 0.36, cor: '#6c6760', claro: '#8a8278', escuro: '#4f4943', contorno: true },
      { tipo: 'retangulo', x: 2.3, y: -1.0, largura: 0.5, altura: 0.14, cor: '#3a3535', contorno: true },
      // sacos de areia (com volume)
      { tipo: 'circulo', x: -4.55, y: -1.25, raio: 0.42, cor: '#c9a66b', claro: '#dcbd86', escuro: '#a2814d', contorno: true },
      { tipo: 'circulo', x: -3.75, y: -1.3, raio: 0.42, cor: '#bf9a5e', claro: '#d4b078', escuro: '#987744', contorno: true },
      { tipo: 'circulo', x: -4.15, y: -0.65, raio: 0.42, cor: '#c9a66b', claro: '#dcbd86', escuro: '#a2814d', contorno: true },
      { tipo: 'circulo', x: 4.0, y: -1.3, raio: 0.42, cor: '#bf9a5e', claro: '#d4b078', escuro: '#987744', contorno: true },
      { tipo: 'circulo', x: 4.8, y: -1.25, raio: 0.42, cor: '#c9a66b', claro: '#dcbd86', escuro: '#a2814d', contorno: true },
      { tipo: 'circulo', x: 4.4, y: -0.65, raio: 0.42, cor: '#bf9a5e', claro: '#d4b078', escuro: '#987744', contorno: true },
      { tipo: 'retangulo', x: 0.65, y: -1.1, largura: 1.7, altura: 0.12, cor: '#ff3b30' }                   // fresta de luz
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

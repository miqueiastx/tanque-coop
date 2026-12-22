// ============================================================================
// ESTILOS DE VEÍCULO — "moldes" de aparência usados pelo desenho em partes
// (src/engine/arte-veiculo.js). Cada ficha de veículo ou chefe escolhe um
// estilo em "visual.estilo" e pode trocar qualquer valor daqui (cores,
// proporções, detalhes, piloto). Torres, drone e helicóptero usam o bloco
// "aparencia" das próprias fichas. Um tanque novo criado por ficha, sem bloco
// "visual", já nasce no estilo "amigavel" (time do jogador) ou "brutal"
// (inimigos e chefes), com tamanhos tirados do chassi, rodas, torre e canhão.
//
// Unidades: metros (como o resto das fichas). Cores: '#rrggbb'.
// Regra do guia de estilo: contorno marrom-escuro médio, cores chapadas com
// 1 tom de luz e 1 de sombra (cor, corClara, corEscura).
// ============================================================================
export default {
  // ---------------------------------------------------------------- jogador
  // Arredondado e amigável (referência: imagens/referencias/tanque-jogador.jpg).
  amigavel: {
    casco: 'arredondado',     // forma do casco: 'arredondado' | 'angular'
    torre: 'arredondada',     // forma da torre: 'arredondada' | 'angular'
    piloto: 'redondo',        // robô na escotilha: 'redondo' (olhos ciano) | 'visor' | null (sem piloto)
    contorno: 0.065,          // espessura do contorno (metros)
    esteira: 0.13,            // espessura da esteira (metros)
    elo: 0.16,                // comprimento de cada elo da esteira (metros)
    torreLargura: 2.3,        // largura da torre = raio da torre x isto
    torreAltura: 1.05,        // altura da torre = raio x isto
    cano: { anel: true, freio: true },   // anel de reforço e freio de boca (ponta larga); duplo: true = dois canos finos
    detalhes: {
      rebites: true,          // fileira de rebites no casco e na torre
      paineis: 1,             // placas parafusadas na lateral
      caixas: true,           // tambor de combustível no para-lama
      farol: true,
      escapamento: true,      // cano de escape atrás (solta fumacinha)
      antena: true,           // antena com balanço
      espinhos: 0,            // espinhos no para-lama e na torre (quantidade)
      ferrugem: 0,            // manchas de ferrugem (quantidade)
      rachaduras: 0           // riscos de dano (quantidade)
    },
    cores: {
      casco: '#7fae45', cascoClaro: '#a3cc62', cascoEscuro: '#5c8431',
      cano: '#6f9a3d', canoClaro: '#93bf58', canoEscuro: '#4f7229',
      esteira: '#4a4440', esteiraElos: '#6e6660', rodas: '#8e8a6f', rodasMiolo: '#5e5b4a',
      metal: '#b9b39a', detalhe: '#f2d14b', ferrugem: '#8a4a2a', farol: '#fff3b0',
      piloto: '#c9cdd2', pilotoEscuro: '#8d939b', olhos: '#5ff3ff', fundoOlhos: '#1d2a33',
      sombraBaixo: '#2f2a26'
      // torre, torreClaro, torreEscuro: opcionais (sem elas, a torre usa as cores do casco)
    },
    // Fumacinha do escapamento: uma baforada a cada "intervalo" segundos (mais
    // frequente andando); "vida" = segundos até sumir.
    fumacaEscape: { intervalo: 0.3, tamanho: 0.16, vida: 0.55, cor: '#e2ddd2' }
  },

  // ---------------------------------------------------------------- inimigos
  // Angular, espinhos e ferrugem (referência: imagens/referencias/tanque-inimigo.jpg).
  brutal: {
    casco: 'angular',
    torre: 'angular',
    piloto: 'visor',
    contorno: 0.065,
    esteira: 0.14,
    elo: 0.17,
    torreLargura: 2.4,
    torreAltura: 1.0,
    cano: { anel: true, freio: true },
    detalhes: {
      rebites: true, paineis: 2, caixas: false, farol: false, escapamento: true, antena: true,
      espinhos: 5, ferrugem: 6, rachaduras: 2
    },
    cores: {
      casco: '#9c3a2c', cascoClaro: '#bf5440', cascoEscuro: '#6e2519',
      cano: '#4b4646', canoClaro: '#6b6464', canoEscuro: '#2f2b2b',
      esteira: '#3b3636', esteiraElos: '#5c5555', rodas: '#5a5454', rodasMiolo: '#383333',
      metal: '#5c5757', detalhe: '#3a3434', ferrugem: '#6b3a1f', farol: '#ff6a4a',
      piloto: '#6e6a6a', pilotoEscuro: '#474343', olhos: '#ff3b30', fundoOlhos: '#2a1414',
      sombraBaixo: '#241f1f'
    },
    fumacaEscape: { intervalo: 0.3, tamanho: 0.2, vida: 0.6, cor: '#8f8580' }
  },

  // Volume (v0.7.1): para as peças não parecerem papel. Vale para tudo que é desenhado
  // em partes (tanques, inimigos, chefes, torres, drone, aeronaves, projéteis) e é
  // pré-renderizado junto com as peças: não custa nada por quadro. 0 desliga cada efeito.
  volume: {
    meioTom: 0.5,          // força da faixa de meio-tom entre a luz/sombra e a cor base (3 tons)
    larguraMeioTom: 0.14,  // altura da faixa de meio-tom (fração da altura da peça)
    luzCima: 0.24,         // degradê de luz de cima (branco, no topo de cada peça)
    sombraBaixo: 0.2,      // degradê de sombra embaixo (preto, na base de cada peça)
    brilho: 0.85,          // brilho especular do metal nas bordas de cima e curvas
    sombraContato: 0.38,   // sombra de contato: sob a torre, sob o casco na esteira, entre peças
    alturaContato: 0.2     // altura dessa sombra (metros)
  },
  // Fumaça preta quando a vida está baixa (todos os veículos e torres).
  fumacaVidaBaixa: { abaixoDe: 0.3, intervalo: 0.09, tamanho: 0.55, cor: '#2e2a28' },
  // Animações (segundos e metros)
  animacao: {
    recuo: 0.22,              // quanto o cano volta ao atirar (metros, no maior canhão)
    tempoRecuo: 0.18,
    tempoClarao: 0.09,        // clarão na boca do cano
    piscarCada: [2.2, 5],     // o piloto pisca a cada 2,2 a 5 segundos
    tempoPiscar: 0.14,
    abaixarAoDano: 0.55,      // segundos que o piloto fica abaixado depois de tomar dano
    balancoSuspensao: 0.02,   // sobe-e-desce do casco andando (metros)
    antena: { mola: 60, amortecimento: 5, empurrao: 0.06 },  // balanço da antena
    // v0.16.1 (tanques pintados): passou desta inclinação (graus), o piloto se abaixa para dentro
    // da torre e a tampa da escotilha fecha; "tempo" = segundos da animação (abrir ou fechar).
    esconderPiloto: { angulo: 100, tempo: 0.25 }
  }
};

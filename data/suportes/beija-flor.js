// ============================================================================
// FICHA DE SUPORTE — "Beija-flor" (drone do Jogador 2)
// ----------------------------------------------------------------------------
// O drone segue o tanque sozinho; o jogador só mira, atira e usa habilidades.
// Distâncias em metros, tempos em segundos.
// ============================================================================
export default {
  id: 'beija-flor',
  nome: 'Beija-flor',

  // Como o drone acompanha o tanque.
  seguir: {
    distanciaAtras: 3,     // quantos metros atrás do tanque ele fica
    altura: 5.5,           // quantos metros acima do tanque
    alturaMinimaSolo: 3,   // nunca desce mais perto do chão que isto
    suavidade: 3,          // rapidez para alcançar a posição (mais = mais grudado)
    oscilacao: 0.25        // balanço para cima e para baixo (só visual)
  },

  // Arma do drone (id de uma ficha em data/armas/).
  arma: 'metralhadora-beija-flor',
  multiplicadorDano: 1,    // multiplica o dano das armas do drone (a melhoria "Mira" sobe isto)
  // Arma usada enquanto o TURBO estiver ativo (efeito armasTurbo).
  armaTurbo: 'missil-beija-flor',

  // Mira com o analógico (qualquer um dos dois). A mira GIRA até a direção
  // apontada; quanto mais inclinado o analógico, mais rápido ela gira.
  mira: {
    // v0.6.1 (estava "muito sensível"): velocidadeMaxima 220 -> 180, expoente 1,5 -> 2,
    // suavidade 14 -> 11, aproximacao nova (12); assistência forca 2,5 -> 1,5, cone 15 -> 10,
    // freio novo (0,2) e sem puxar com o analógico parado. Medido com jogador simulado
    // (tremor de mão ±6°): erro com alvo parado 2,5° -> 1,2°; alvo andando 2,5° -> 2,2°;
    // virar 120° até o alvo 0,8 s -> 1,1 s.
    velocidadeMaxima: 180, // graus por segundo com o analógico todo inclinado
    expoente: 2,           // curva de resposta: 1 = linear; 2 = toque leve gira bem devagar
    limiarAnalogico: 0.3,  // inclinação mínima (0 a 1) para a mira se mexer
    aproximacao: 12,       // perto do destino gira no máximo isto x o ângulo que falta (graus/s
                           // por grau): o tremor da mão mexe pouco a mira. 0 = desligado
    suavidade: 11,         // suavização do movimento (maior = segue mais rápido, menor = mais macio)
    // Assistência: com um inimigo perto da mira, ajuda sem "grudar".
    assistencia: {
      forca: 1.5,          // puxão para o inimigo (0 desliga; 2-4 é leve; 8+ quase gruda)
      freio: 0.2,          // com o inimigo dentro do cone, a mira gira 20% mais devagar (0 desliga)
      puxarParado: false,  // true = puxa mesmo com o analógico solto (era assim até a v0.6.0)
      cone: 10,            // só ajuda se o inimigo estiver até estes graus da mira
      alcance: 30          // e até estes metros do drone
    },
    // Alvo desenhado na direção da mira. null = desligado (padrão desde a v0.2.1).
    // Para religar (distancia = metros à frente do drone; raio e espessura em metros):
    //   reticula: { distancia: 6, raio: 0.55, espessura: 0.1, cor: '#ffe066', corContorno: '#1b2630' }
    reticula: null
  },

  // Energia gasta pelas habilidades.
  energia: {
    maxima: 100,
    regeneracao: 10        // energia recuperada por segundo
  },

  // Habilidades. O NOME de cada bloco (escudo, conserto, turbo) é a ação do
  // controle que dispara a habilidade (veja data/controles.js).
  //   custo    = energia gasta
  //   duracao  = quanto tempo o efeito dura no tanque
  //   recarga  = tempo de espera até poder usar de novo
  //   efeito   = o que muda no tanque enquanto dura:
  //       danoRecebidoMult -> multiplica o dano que o tanque recebe (0.25 = recebe só 25%)
  //       danoCausadoMult  -> multiplica o dano dos tiros do tanque (2 = dobro)
  //       curaPorSegundo   -> vida recuperada por segundo
  //       armasTurbo       -> true = armas no modo turbo: o canhão do tanque atira em
  //                           rajada (bloco "turbo" da arma) e o drone usa a armaTurbo
  //       cargaEspecialMult -> multiplica a carga do especial do tanque enquanto dura
  //   visual   = como o efeito aparece: tipo 'bolha', 'brilho' ou 'cruzes', e a cor
  habilidades: {
    escudo: {
      nome: 'Escudo', custo: 40, duracao: 4, recarga: 8,
      sons: { liga: 'escudo_liga', desliga: 'escudo_desliga' },  // ao usar / quando o efeito acaba
      efeito: { danoRecebidoMult: 0.25 },
      visual: { tipo: 'bolha', cor: '#5fd3ff' }
    },
    conserto: {
      nome: 'Conserto', custo: 35, duracao: 2, recarga: 10,
      sons: { liga: 'conserto' },  // ao usar
      efeito: { curaPorSegundo: 30 },
      visual: { tipo: 'cruzes', cor: '#6dff7a' }
    },
    turbo: {
      nome: 'Turbo', custo: 30, duracao: 5, recarga: 10,
      sons: { liga: 'turbo', armas: 'turbo_misseis' },  // ao usar; armas = troca para mísseis
      // Até a v0.2.3 era danoCausadoMult: 2. Agora o turbo muda as armas (rajada + mísseis).
      efeito: { armasTurbo: true, cargaEspecialMult: 1.5 },
      visual: { tipo: 'brilho', cor: '#ffb030' }
    }
  },

  // GARAGEM (v0.6.0): página do drone. Melhorias compartilhadas (valem com
  // qualquer tanque). Mesmo formato das melhorias dos tanques (veja data/veiculos/tatu.js).
  garagem: {
    nome: 'Beija-flor',
    descricao: 'Drone de apoio: escudo, conserto e turbo. Melhorias valem para todos os tanques.',
    melhorias: {
      energia: { nome: 'Bateria', icone: 'energia', texto: '+{n}% de energia',
        campos: ['energia.maxima'], niveis: [1.1, 1.2, 1.3, 1.4, 1.5] },
      regeneracao: { nome: 'Gerador', icone: 'raio', texto: '+{n}% de energia/segundo',
        campos: ['energia.regeneracao'], niveis: [1.1, 1.2, 1.32, 1.45, 1.6] },
      escudo: { nome: 'Escudo', icone: 'escudo', texto: '-{n}% de dano no escudo',
        campos: ['habilidades.escudo.efeito.danoRecebidoMult'], niveis: [0.9, 0.8, 0.7, 0.6, 0.5] },
      conserto: { nome: 'Conserto', icone: 'chave', texto: '+{n}% de vida consertada',
        campos: ['habilidades.conserto.efeito.curaPorSegundo'], niveis: [1.12, 1.25, 1.4, 1.55, 1.7] },
      dano: { nome: 'Mira', icone: 'dano', texto: '+{n}% de dano do drone',
        campos: ['multiplicadorDano'], niveis: [1.08, 1.16, 1.25, 1.35, 1.45] }
    }
  },

  // Piloto automático (usado quando só existe 1 controle).
  iaAutomatica: {
    alcance: 26,           // só atira em inimigos até esta distância
    imprecisao: 4,         // erro de mira em graus
    danoParaEscudo: 45,    // liga o escudo se o tanque levar este dano...
    janelaDano: 2          // ...dentro destes segundos
  },

  // Desenho em partes (src/engine/arte-aereos.js): corpo arredondado azul-claro
  // e branco, olho-câmera ciano que segue a mira, dois rotores com marcas de
  // giro, canhãozinho embaixo e esquis. Inclina na direção em que se move.
  aparencia: {
    tamanho: 0.7,          // raio do corpo (metros)
    corCorpo: '#7fb3dd',   // azul-claro (traseira e tampa)
    corClaro: '#e8f0f6',   // branco (frente)
    corEscuro: '#4f86b5',  // sombra do azul
    corOlho: '#5ff3ff',    // lente da câmera
    corHelice: '#e8f0f6',
    corArma: '#5a6570',
    corMetal: '#8d99a6',   // braços, cubos dos rotores, esquis
    corDetalhe: '#f2a33b', // marquinhas laranja
    inclinacaoMaxima: 22,  // graus de inclinação ao andar de lado
    inclinacaoPorVelocidade: 2.5  // graus por m/s
  }
};

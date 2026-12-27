// ============================================================================
// FICHA DE SUPORTE — "Beija-flor" (drone do Jogador 2)
// ----------------------------------------------------------------------------
// O drone segue o tanque sozinho; o jogador só mira, atira e usa habilidades.
// Distâncias em metros, tempos em segundos.
// ============================================================================
import pecasPintadas from './pecas-pintadas-beija-flor.js';   // GERADO pelo script (atlas e medidas da arte)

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
    // v0.36.1 (a mira copiava o tremor da mão): velocidadeMaxima 180 -> 150, aproximacao 12 -> 6, assistência
    // forca 1,5 -> 5 e cone 10 -> 18. Baixar só a velocidadeMaxima não muda nada: perto do alvo quem manda é a
    // aproximacao. O jogador ajusta em Opções > Jogo > Sensibilidade da mira (data/ajustes.js, sensibilidadeMira).
    velocidadeMaxima: 150, // graus por segundo com o analógico todo inclinado
    expoente: 2,           // curva de resposta: 1 = linear; 2 = toque leve gira bem devagar
    limiarAnalogico: 0.3,  // inclinação mínima (0 a 1) para a mira se mexer
    aproximacao: 6,        // perto do destino gira no máximo isto x o ângulo que falta (graus/s
                           // por grau): o tremor da mão mexe pouco a mira. 0 = desligado
    suavidade: 11,         // suavização do movimento (maior = segue mais rápido, menor = mais macio)
    // Assistência: com um inimigo perto da mira, ajuda sem "grudar".
    assistencia: {
      forca: 5,            // puxão para o inimigo (0 desliga; 2-4 é leve; 8+ quase gruda)
      freio: 0.2,          // com o inimigo dentro do cone, a mira gira 20% mais devagar (0 desliga)
      puxarParado: false,  // true = puxa mesmo com o analógico solto (era assim até a v0.6.0)
      cone: 18,            // só ajuda se o inimigo estiver até estes graus da mira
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

  // Habilidades do drone: desde a v0.11.0 ficam nas peças de data/equipamentos/drone-ativos.js
  // (encaixes A, B e X, cada um ligado a uma ação de data/controles.js). Campos de cada uma:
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
  // v0.11.0: as habilidades A, B e X são EQUIPAMENTOS (data/equipamentos/drone-ativos.js),
  // escolhidos na garagem. "inicial" = peça de cada encaixe (a, b, x) no começo.
  habilidades: {},
  equipamentos: { inicial: { a: 'escudo', b: 'conserto', x: 'turbo' } },

  // GARAGEM (v0.6.0): página do drone. Melhorias compartilhadas (valem com
  // qualquer tanque). Mesmo formato das melhorias dos tanques (veja data/veiculos/tatu.js).
  garagem: {
    nome: 'Beija-flor',
    vitrine: 'drone',      // ilustração da garagem (chave de data/garagem-vitrines.js; sem ela, o id do drone)
    preco: 0,              // v0.12.0: o drone que já vem com o jogo (Coruja 2000, Abelha 2200)
    // Barras da página do drone (0 a 10), v0.12.0. O Beija-flor é o equilibrado.
    atributos: { ataque: 5, cura: 5, energia: 5 },
    descricao: 'Drone de apoio: escudo, conserto e turbo. Melhorias valem para todos os tanques.',
    // (Escudo e Conserto eram melhorias até a v0.10.3: agora são os níveis das peças.)
    melhorias: {
      energia: { nome: 'Bateria', icone: 'energia', atributo: 'energia', texto: '+{n}% de energia',
        explica: 'Cabe mais energia! Dá para usar mais poderes seguidos.',
        valor: { rotulo: 'Energia', campo: 'energia.maxima' },
        campos: ['energia.maxima'], niveis: [1.1, 1.2, 1.3, 1.4, 1.5] },
      regeneracao: { nome: 'Gerador', icone: 'raio', texto: '+{n}% de energia/segundo',
        explica: 'A energia volta mais rápido!',
        valor: { rotulo: 'Energia por segundo', campo: 'energia.regeneracao' },
        campos: ['energia.regeneracao'], niveis: [1.1, 1.2, 1.32, 1.45, 1.6] },
      dano: { nome: 'Mira', icone: 'dano', atributo: 'ataque', texto: '+{n}% de dano do drone',
        explica: 'Os tiros do drone ficam mais fortes!',
        valor: { rotulo: 'Dano do tiro', campo: 'multiplicadorDano', vezes: 'arma.dano' },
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
  // v0.21.0: 'pintado' = peças recortadas da arte (padrão; src/engine/arte-drone-pintado.js; campos explicados em
  // data/suportes/abelha.js e medidas em data/suportes/partes/beija-flor-pintado.js); 'codigo' = o desenho acima,
  // que também aparece enquanto a imagem não chega.
  aparencia: {
    modo: 'pintado',
    pintado: pecasPintadas,
    piscar: { cor: '#ffffff', alfa: 0.6, duracao: 0.12 }, piscarComTanque: false,
    tamanho: 0.7,          // raio do corpo (metros)
    // v0.18.2: arma (x tamanho): pivo = ponto do corpo onde gira (x para a frente, y para cima); cano = do
    // pivô até a boca, de onde sai o tiro; recuo = quanto o cano volta ao atirar, em tempoRecuo s (só visual)
    arma: { pivo: [0, -0.86], cano: 0.85, recuo: 0.14, tempoRecuo: 0.09 },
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

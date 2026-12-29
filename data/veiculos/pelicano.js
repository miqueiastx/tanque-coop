// ============================================================================
// FICHA DE VEÍCULO — "Pelicano" (v0.54.0): drone grande de dois pilotos. Ocupa o lugar do TANQUE e do DRONE.
// ----------------------------------------------------------------------------
// Jogador 1 = piloto: voa e atira do bico. Jogador 2 = copiloto: canhão de baixo, escudo, conserto e ímã
// (data/suportes/copiloto-pelicano.js). Sozinho, o copiloto mira e atira sem ajuda, e A, B e X ficam com o Jogador 1.
// Ele não tem rodas: quem o move é o bloco "voo" (src/engine/aeronave.js). O que o LB, o RB e o Y fazem: src/game/pelicano.js.
// Desenho: quadros prontos (src/engine/arte-pelicano.js), sem 3D.
// Campos que não estão explicados aqui: data/veiculos/tatu.js.
// ============================================================================
export default {
  id: 'pelicano',
  nome: 'Pelicano',
  sons: { dano: 'impacto_tanque', destruido: 'explosao_jogador', desvirar: 'desvirar' },
  vida: 330,               // a de um tanque leve

  tripulante: 'copiloto-pelicano',   // quem fica no lugar do drone: ficha de data/suportes/

  voo: {
    altura: [2.5, 6.8],    // metros acima do chão: o mais baixo e o mais alto (meio do corpo)
    topoNaTela: 0.3,       // o corpo inteiro fica sempre abaixo desta fração da tela: dica, pontos e "Onda completa" não o cobrem (v0.56.1)
    comeco: 4.5,           // altura em que a partida começa
    subida: 7,             // metros por segundo subindo ou descendo
    resposta: 3.2,         // pressa para pegar e perder velocidade: menor = escorrega mais (inércia)
    inclinar: 9,           // graus que ele abaixa o bico a toda velocidade (e levanta de ré)
    danoEmDupla: 0.6,      // com o Jogador 2 de copiloto, leva só esta parte do dano (só com a ajuda ao Jogador 2 desligada: ligada, vale data/ajuda-j2.js)
    escapa: { rasante: 5.5, pancada: 99 },   // golpes de chefe que pegam quem está perto do chão: no rasante da Arara ele sobe acima disto e escapa; do tentáculo do Polvo, que cai de cima, só saindo de baixo
    mosquito: { ritmo: 1.35, dano: 9 }   // os Mosquitos atacam mais: tantas vezes mais rápido, e o dardo também tira vida
  },

  // Caixa que leva tiro: o corpo. Os dois robôs em cima entram em acertoExtra.
  chassi: { largura: 4.4, altura: 1.25, chanfro: 0.4, densidade: 0.6, atrito: 0.2, amortecimentoGiro: 4 },
  torre: { x: 0.15, y: 0.85, raio: 0.6 },
  rodas: { raio: 1, posicoesX: [], alturaY: 0, densidade: 1, atrito: 1, suspensaoHz: 4, amortecimento: 0.8 },   // sem rodas (raio 1: "velocidade" abaixo fica em metros por segundo)
  motor: { velocidade: 8.6, torque: 1 },

  canhao: {
    arma: 'bico-pelicano',
    anguloMin: -55, anguloMax: 40, anguloInicial: 0,
    velocidadeGiro: 110, expoenteGiro: 1.4,
    // mira do bico: sozinha, vai para o inimigo mais perto dentro do cone (graus) e do alcance (metros); o analógico direito manda quando mexido
    ajuda: { cone: 55, alcance: 26, velocidade: 90, espera: 1.2 },
    linhaMira: null,
    comprimento: 2.2, espessura: 0.3,
    multiplicadorDano: 1
  },

  // LB: bomba do papo. RB: arrancada que derruba os projéteis perto dele. Y: Mergulho do Pelicano.
  habilidades: {
    lb: { nome: 'Bomba do Papo', tipo: 'bomba_papo', icone: 'bombardeiro', recarga: 4.5, arma: 'bomba-pelicano', queda: 4, piscarPronto: true, som: 'bomba_aviao' },
    rb: { nome: 'Arrancada', tipo: 'arrancada', icone: 'chama', recarga: 6, duracao: 0.55, velocidade: 24, raio: 4.2, cor: '#7fd3ff', som: 'nitro_turbina' },
    especial: {
      nome: 'Mergulho do Pelicano', tipo: 'mergulho', icone: 'mergulho',
      carga: 540, pesoTanque: 1, pesoDrone: 1, pesoChefe: 0.06, somPronto: 'especial_pronto',
      arma: 'onda-pelicano',
      // sobe "subir" m em "preparo" s, cai a "velocidade" m/s no inimigo mais perto até "alcance" m (sem ninguém, "adiante" m) e volta
      subir: 2.5, preparo: 0.4, velocidade: 30, alcance: 13, adiante: 7, volta: 0.7,
      protecao: 0.25,        // fração do dano que ele leva durante o mergulho
      som: 'arara_rasante'
    }
  },

  // Debaixo d'água (mapas com o bloco "agua", v0.55.0): o LB vira o torpedo do bico. A espera acompanha a melhoria da Bateria.
  // alcance (m) e cone (graus) = até onde ele escolhe um alvo sozinho; curva = quanto o torpedo vira atrás dele (graus por segundo)
  agua: { lb: { nome: 'Torpedo do Bico', tipo: 'torpedo', icone: 'foguete', recarga: 4.5, arma: 'torpedo-pelicano', alcance: 26, cone: 70, curva: 150, piscarPronto: true, som: 'missil_helicoptero' } },

  garagem: {
    nome: 'Pelicano',
    descricao: 'Drone grande para dois: um pilota, o outro cuida do canhão de baixo.',
    preco: 5600,           // 1,4 vez o do Titã
    atributos: { vida: 4.5, ataque: 7, velocidade: 6 },
    poder: 106,
    melhorias: {
      vida: { nome: 'Blindagem', icone: 'vida', atributo: 'vida', texto: '+{n}% de vida',
        explica: 'O Pelicano ganha mais vida e aguenta mais pancada!',
        valor: { rotulo: 'Vida', campo: 'vida' },
        campos: ['vida'], niveis: [1.15, 1.28, 1.4, 1.5, 1.6] },
      dano: { nome: 'Canhão', icone: 'dano', atributo: 'ataque', texto: '+{n}% de dano',
        explica: 'Os dois canhões, a bomba e o mergulho ficam mais fortes!',
        valor: { rotulo: 'Dano do tiro', campo: 'canhao.multiplicadorDano', vezes: 'arma.dano' },
        campos: ['canhao.multiplicadorDano'], niveis: [1.15, 1.27, 1.38, 1.49, 1.6] },
      velocidade: { nome: 'Motor', icone: 'velocidade', atributo: 'velocidade', texto: '+{n}% de velocidade',
        explica: 'O Pelicano voa mais rápido e sobe com mais força!',
        valor: { rotulo: 'Velocidade', campo: 'motor.velocidade' },
        campos: ['motor.velocidade', 'voo.subida'], niveis: [1.06, 1.11, 1.16, 1.21, 1.26] },
      recarga: { nome: 'Bateria', icone: 'energia', texto: '-{n}% de recarga',
        explica: 'Os poderes voltam mais cedo e o copiloto tem mais energia!',
        valor: { rotulo: 'Espera do poder', campo: 'habilidades.lb.recarga', unidade: ' s' },
        campos: ['habilidades.lb.recarga', 'habilidades.rb.recarga', 'habilidades.especial.carga'],
        niveis: [0.9, 0.82, 0.75, 0.68, 0.62] },
      // Melhoria única: não muda número nenhum; guarda que ele já vira submarino (progresso: niveis.pelicano.kit). As fases do mar vão pedir.
      kit: { nome: 'Kit submarino', icone: 'mergulho', unica: true, texto: 'Compra única', som: 'kit_submarino', custos: [2800],   // metade do preço dele
        explica: 'O Pelicano vira submarino! Guarde para as fases do mar.',
        campos: [], niveis: [1] }
    }
  },

  empurraoMaximo: 3,
  desvirar: { anguloLimite: 180, tempoConfirmar: 99, tempoSegurar: 0.2, tempoAutomatico: 99, penalidadeVida: 0, alturaReposicao: 2, anguloDePe: 180 },   // nunca capota
  explosaoMorte: { particulas: 44, cores: ['#ffd166', '#ff7b39', '#7a7a7a', '#3d3d3d'], tamanho: 0.42, tremor: 0.75 },

  visual: {
    estilo: 'amigavel',
    desenho: 'pelicano',
    modo: 'pintado',
    semRodas: true,
    detalhes: { escapamento: false },
    escala: 0.62,          // metros por unidade do modelo: 5,3 m do rabo ao bico
    helice: 14,            // quadros por segundo da hélice
    bicoAberto: 0.32       // segundos de bico aberto a cada tiro
  },
  aparencia: { corChassi: '#f3efe2', corBorda: '#2a1c14', corTorre: '#4f97c4', corCano: '#51575c', corRodas: '#c9c2a8', corEsteira: '#2b2b2b', corDetalhe: '#f0963a' }
};

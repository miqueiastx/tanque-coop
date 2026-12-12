// ============================================================================
// FICHA DE VEÍCULO — "Tatu Blindado" (tanque do Jogador 1)
// ----------------------------------------------------------------------------
// Unidades: distâncias em METROS, tempos em SEGUNDOS, ângulos em GRAUS.
// O motor do jogo lê esta ficha e monta o tanque sozinho. Para criar outro
// tanque, copie este arquivo, mude o "id" e registre-o em data/index.js.
// ============================================================================
export default {
  // Identificador único (minúsculas, sem espaços). Outras fichas usam este nome.
  id: 'tatu',
  // Nome mostrado na tela.
  nome: 'Tatu Blindado',
  // Sons (ids de data/audio/efeitos.js):
  //   motor = som contínuo que acompanha a velocidade; dano = ao levar dano;
  //   destruido = explosão ao ser destruído; desvirar = ao desvirar.
  sons: { motor: 'motor_tanque', dano: 'impacto_tanque', destruido: 'explosao_jogador', desvirar: 'desvirar' },
  // Pontos de vida máximos.
  vida: 300,

  // Corpo principal (a "caixa" do tanque).
  chassi: {
    largura: 3.4,          // comprimento do casco, da traseira à frente
    altura: 0.9,           // altura do casco
    chanfro: 0.35,         // tamanho do corte diagonal nos cantos de cima (0 = caixa reta)
    densidade: 1.2,        // mais densidade = mais pesado (mais difícil de capotar, mais lento para subir)
    atrito: 0.4,           // atrito do casco quando ele raspa no chão
    amortecimentoGiro: 0.3 // freia o giro no ar (0 = gira livre; 2 = quase não gira)
    // Centro de massa (opcional; sem ele, fica no meio do casco), em metros a partir
    // do centro. Mais para trás (x negativo) e mais alto (y positivo) = empina mais
    // fácil, mas CAPOTA mais. Muito sensível: 0.05 já faz diferença. Exemplo:
    //   centroMassa: { x: -0.25, y: 0.2 }
    // (a v0.2 usava esse exemplo e capotava demais; foi retirado na v0.2.1)
  },

  // Torre: onde fica o pivô do canhão, medido a partir do centro do casco.
  torre: {
    x: -0.2,               // para frente (+) ou para trás (-)
    y: 0.5,                // para cima
    raio: 0.65             // tamanho da cúpula desenhada (também conta como área que leva tiro)
  },

  // Rodas (ligadas ao casco por suspensão com mola).
  rodas: {
    raio: 0.42,
    posicoesX: [-1.25, 0, 1.25], // posição de cada roda ao longo do casco (pode ter 2, 3, 4...)
    alturaY: -0.6,         // quão abaixo do centro do casco ficam as rodas
    densidade: 1.0,
    atrito: 0.95,          // aderência ao chão (mais = sobe morro melhor, mas empina e capota mais)
    suspensaoHz: 4.5,      // dureza da mola (mais = suspensão dura)
    amortecimento: 0.7     // 0 = pula como mola; 1 = sem quicar
  },

  // Motor (aplicado em todas as rodas).
  motor: {
    velocidade: 22,        // giro máximo das rodas (radianos/segundo). 22 x raio 0,42 ≈ 9 m/s
    torque: 35             // força do motor. Torque alto faz o tanque empinar ao arrancar
  },

  // Canhão principal.
  canhao: {
    arma: 'canhao-tatu',   // id de uma ficha em data/armas/
    anguloMin: -30,        // mira mais baixa (graus; 0 = reto para frente). -30 permite atirar morro abaixo
    anguloMax: 80,         // mira mais alta
    anguloInicial: 15,
    // O analógico direito (para cima/baixo) GIRA o canhão; soltando, ele fica parado onde está.
    velocidadeGiro: 70,    // graus por segundo com o analógico todo inclinado
    expoenteGiro: 1.6,     // curva do analógico: 1 = linear; maior = toque leve gira bem devagar (mais precisão)
    // Pontilhado que mostra a saída do tiro. null = desligado (padrão desde a v0.2.1).
    // Para religar, troque null por um bloco assim:
    //   linhaMira: {
    //     comprimento: 7,      // até onde vai o pontilhado (metros ao longo do tiro)
    //     pontos: 9,           // quantos pontinhos
    //     tamanho: 0.08,       // tamanho de cada ponto
    //     cor: '#ffffff',
    //     corContorno: '#1b2630' // borda escura para aparecer no céu claro
    //   },
    linhaMira: null,
    comprimento: 1.7,      // tamanho do cano
    espessura: 0.22,
    multiplicadorDano: 1   // multiplica o dano da arma só neste veículo
  },

  // Desvirar quando capotado (segurar Y / tecla R).
  desvirar: {
    anguloLimite: 75,      // inclinação (graus) a partir da qual o tanque conta como capotado
    tempoConfirmar: 1,     // segundos inclinado além do limite até aparecer o aviso
    tempoSegurar: 1,       // segundos segurando Y para desvirar
    tempoAutomatico: 5,    // se ninguém segurar Y, desvira sozinho depois destes segundos
    penalidadeVida: 20,    // vida perdida ao desvirar
    alturaReposicao: 2     // altura acima do chão onde o tanque reaparece
  },

  // Explosão quando o veículo é destruído.
  explosaoMorte: {
    particulas: 40,
    cores: ['#ffd166', '#ff7b39', '#7a7a7a', '#3d3d3d'],
    tamanho: 0.4,
    tremor: 0.7
  },

  // Cores do desenho (formato CSS: '#rrggbb').
  aparencia: {
    corChassi: '#5b8c3a',
    corBorda: '#2f4d1d',
    corTorre: '#6fa347',
    corCano: '#3b4a2c',
    corRodas: '#c9c2a8',
    corEsteira: '#2b2b2b',
    corDetalhe: '#f2d14b'
  }
};

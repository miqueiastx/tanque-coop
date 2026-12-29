// ============================================================================
// AJUSTES GERAIS — câmera, desempenho e física geral.
// Mexa aqui se o jogo estiver pesado ou se quiser outra sensação de câmera.
// ============================================================================
export default {
  // Tamanho lógico da tela (o jogo é desenhado nisto e esticado para a TV).
  resolucao: { largura: 1920, altura: 1080 },
  // Fração da resolução realmente desenhada. 1 = 1920x1080.
  // Se o Xbox One travar, tente 0.75 (1440x810) ou 0.5.
  escalaRender: 1,

  // Entrada na partida: as peças são preparadas aos poucos, com a tela do menu parada.
  preparo: {
    lote: 6,       // ms de trabalho por quadro (uma peça grande pode passar disto)
    descanso: 6,   // ms entre um lote e o próximo
    aviso: 0.5,    // segundos até aparecer "Carregando…"
    nosMenus: 0.15, // nos menus: um pedaço adiantado a cada tantos segundos
    esperaCena: 5,  // s: espera das imagens da cena de antes da fase (abertura) para já subi-las à GPU
    esperaImagens: 45, // s: espera das imagens da tela ou da fase, se ainda não chegaram (aparece "Carregando… 40%")
    estados: ['titulo', 'inicio', 'menu', 'fases', 'garagem', 'opcoes', 'apagar']   // telas em que a fase é adiantada
  },

  // ABERTURA DO JOGO (v0.18.1): primeiro a tela inicial aparece; o resto vem depois, em fila.
  // O perfil leve troca vários destes números (data/qualidade.js).
  abertura: {
    respiro: 0,           // s entre um trabalho pesado e o próximo (0 = sem pausa). Com respiro,
                          // música e desenhos também não são preparados ao mesmo tempo
    esperaTitulo: 4,      // s: espera a ilustração do título antes de mostrar o jogo
    chefes: true,         // true = desenhos dos chefões prontos já nos menus; false = só ao entrar na fase
    soltar: false,        // true = ao entrar numa fase, solta o que ela não usa (menus, mapa, outros chefões)
    aquecer: true,        // false = nada é adiantado nos menus (modo seguro)
    garagemEm: 'titulo',  // a partir de que tela as páginas da garagem são adiantadas: 'titulo' ou 'menu'
    memoriaUi: 0,         // milhões de pixels das peças de interface (0 = o valor de data/ui.js)
    // Se a placa de vídeo cair e o desenho se perder:
    perda: {
      conferir: 0.5,      // s entre uma conferida e outra
      desistir: 5,        // s sem a imagem voltar: oferece recarregar
      descanso: 15,       // v0.46.1: s entre um conserto e outro dos desenhos guardados
      semPausa: 120,      // perdeu de novo antes destes s: conserta sem pausar a luta
      recarregar: 9       // s sem a imagem voltar: recarrega sozinho, no máximo UMA vez
    }
  },

  fisica: {
    passo: 1 / 60,          // passo fixo da simulação (segundos)
    maxPassosPorQuadro: 4,  // limite para o jogo não "engasgar" depois de um travamento
    iteracoesVelocidade: 8, // precisão do Planck.js (mais = mais preciso e mais pesado)
    iteracoesPosicao: 3,
    // Chefes: do lado em que o tanque estava quando o chefe chegou, o chefe é uma
    // parede; se o tanque for parar do outro lado, ele atravessa o chefe para voltar
    // (nunca fica preso atrás dele, contra a borda do mapa). O contato volta quando o
    // tanque está de novo do seu lado e a "folga" (metros) fora do chefe.
    // Apague o bloco para o chefe ser sólido dos dois lados (como até a v0.7.0).
    // "derrubar": se o tanque subir em cima do chefe (investida, nitro, pulo) ainda do
    // seu lado, é empurrado de volta para esse lado a esta velocidade (m/s); 0 = não.
    passagemChefe: { folga: 1, derrubar: 5 }
  },

  camera: {
    // ENQUADRAMENTO (v0.5.0: câmera 1,5x mais perto que antes, chão embaixo).
    pixelsPorMetro: 63,     // zoom normal (mais = mais perto). Era 42 até a v0.4.0
    posicaoVertical: 0.77,  // altura do tanque na tela: 0 = topo, 1 = base.
                            // 0,77 deixa ~17% de terra visível embaixo (medido na fase 1)
    suavidade: 4,           // rapidez para seguir o tanque
    suavidadeZoom: 2,       // rapidez da troca de zoom (chefe e combate), sem trancos
    suavidadePulso: 4,      // rapidez com que um zoom rápido (arrancada do nitro) volta ao normal
    // REGRA GERAL (v0.6.1): o tanque do jogador nunca sai da tela. Depois de seguir o
    // foco (chefe, combate), a câmera é corrigida para o tanque ficar a pelo menos
    // "margem" das laterais (fração da largura), "margemTopo" do topo e "margemBase"
    // da base (frações da altura). Se tanque e chefe não couberem juntos, o chefe
    // é que fica parcialmente de fora. Para desligar, apague o bloco.
    manterNaTela: { margem: 0.08, margemTopo: 0.12, margemBase: 0.06 },
    // v0.12.1: o DRONE também fica inteiro na tela (vale para todos; o tamanho vem do desenho).
    // folga = metros a mais entre o drone e a borda; topo = fração da altura reservada ao HUD.
    droneNaTela: { folga: 0.3, topo: 0.12 },
    // FASE BÔNUS (v0.18.2): perto da base, a câmera fica presa mostrando a base inteira; conforme o
    // tanque se afasta, ela vai se soltando (e volta a prender) sem pulo. folga = m à esquerda da base;
    // margem = m entre o tanque e a borda direita quando já está toda solta; faixa = m de caminho em
    // que ela vai de presa a solta (maior = mais macio, solta mais cedo); suavidade = rapidez da troca.
    // verRuina = quando a base cai, a câmera vai até ela e para com o centro estes metros à direita.
    base: { folga: 1.5, margem: 5, faixa: 12, suavidade: 3, verRuina: 3 },
    // Luta de chefe: a câmera afasta um pouco e enquadra o tanque e o chefe juntos.
    chefe: {
      zoom: 0.8,            // zoom da luta (multiplica pixelsPorMetro)
      zoomMinimo: 0.6,      // se os dois ainda não couberem, afasta até este limite
      margem: 7,            // metros de folga nas laterais (tanque + chefe inteiros)
      seguirMeio: 0.5       // 0 = segue só o tanque; 0,5 = meio do caminho até o chefe
    },
    // Combate comum: com a câmera mais perto, os inimigos ficariam logo fora da
    // tela (eles preferem 16 a 22 m de distância). Se houver um inimigo ou torre
    // até "alcance" metros, a câmera puxa o foco na direção dele e, se preciso,
    // afasta o zoom até "zoomMinimo" para mostrar os dois.
    combate: {
      alcance: 38,          // metros (= alcance de tiro do Rinoceronte): alvos mais longe são ignorados
      seguirMeio: 0.5,      // quanto o foco anda na direção do alvo (0 a 0,5)
      margem: 3,            // metros de folga nas laterais
      zoomMinimo: 0.8,      // nunca afasta mais que isto no combate comum (igual à luta de chefe)
      suavidade: 3          // rapidez com que o foco vai e volta (sem trancos)
    },
    // RAMPAS (v0.6.0): em subida a terra chegava a cobrir metade da tela. Quando a
    // terra visível (média das colunas) passa de chaoMaximo, a câmera sobe até
    // caber — sem deixar o tanque a menos de margemAlvo da base da tela.
    // Para desligar, apague o bloco "rampa".
    // chaoMaximo fica abaixo de 0,2 porque a câmera chega no alvo com suavidade (atraso):
    // medido com 0,17 o máximo fica perto de 20%.
    rampa: { chaoMaximo: 0.17, margemAlvo: 0.1, amostras: 16 },
    // DESCIDAS (v0.46.1, pedido do dono): com o tanque no alto ou descendo a ladeira, a câmera baixa até a pista mais funda à
    // vista ficar a "margem" da base da tela, para ver os inimigos lá embaixo. O tanque nunca passa de "alvoTopo" (fração
    // da altura, a partir do topo). Para desligar, apague o bloco.
    descida: { margem: 0.08, alvoTopo: 0.34, amostras: 24 },
    antecipacao: 0.7,       // segundos de "olhar à frente" na direção do movimento
    antecipacaoMaxima: 8,   // limite desse olhar à frente, em metros
    suavidadeAntecipacao: 1.5,
    // TREMOR DE TELA (v0.6.1: estava forte demais). Cada coisa que treme (explosão,
    // tiro, nitro, investida...) soma um "trauma" de 0 a 1 (campo "tremor" na ficha da
    // arma/habilidade/veículo); o deslocamento é trauma² x maximoPx x geral.
    tremor: {
      geral: 0.55,          // MULTIPLICADOR GERAL: 1 = forte como até a v0.6.0; 0 = sem tremor
      maximoPx: 22,         // deslocamento com trauma 1 (bomba gigante), antes do "geral"
      decaimento: 2.2,      // trauma perdido por segundo (era 1,6: agora acaba ~27% antes)
      // Vários tremores juntos somam só até "limiteSoma"; um evento sozinho maior
      // (a bomba gigante, 1) ainda passa disso — ela continua sendo o maior tremor.
      limiteSoma: 0.8,
      // Tremores de eventos sem ficha própria (trauma de 0 a 1):
      eventos: { chegadaChefe: 0.5, estagioChefe: 0.6, explosoesChefeMorrendo: 0.2, investidaPadrao: 0.4 }
    }
  },

  // Apoio aéreo (especial Y): a aeronave nasce "margem" metros além de uma borda da
  // tela e some a "margem" metros além da outra (a margem cobre o tamanho do desenho;
  // a formação de vários aviões é somada sozinha). O percurso acompanha a câmera.
  apoioAereo: { margem: 6 },

  // FILA DOS INIMIGOS (tanques de chão): ninguém sobe em cima do outro.
  //   folga  = metros livres que cada um guarda do vizinho
  //   freio  = segundos de antecedência para frear (maior = freia mais cedo)
  //   colado = fração da folga abaixo da qual quem está atrás dá ré para abrir espaço
  //   alcance = quem está preso na fila atira de mais longe, por cima dos outros (1 = alcance normal)
  //   surgir = metros livres exigidos no lugar onde um inimigo novo aparece
  fila: { folga: 1.4, freio: 0.35, colado: 0.5, alcance: 1.1, surgir: 1.2 },
  // GRUPO nas ondas (v0.27.0; "grupo" em ondas -> inimigos): os do mesmo grupo surgem um atrás do outro.
  //   intervalo = segundos entre eles
  //   folga     = quantos podem passar do maxSimultaneos só para completar o grupo
  grupo: { intervalo: 0.6, folga: 2 },

  // Efeitos que o perfil "leve" (data/qualidade.js) reduz. Aqui: qualidade alta (PC).
  graficos: {
    densidadeParticulas: 1,   // fração das partículas de cada explosão (1 = todas)
    fumaca: 1,                // fração da fumaça dos escapamentos
    rodagem: 0.03,            // s: rodas e esteira de cada veículo são remontadas no máximo a cada tanto (parado: nunca)
    camadasParticulas: 1,     // 1 = todas em todo quadro; 2 = metade por quadro, em camadas alternadas (metade dos desenhos)
    furiaTinta: true,         // chefe por imagem furioso: tinta vermelha pulsando por cima
    hudTopoCada: 1,           // topo do HUD: confere se algo mudou a cada N quadros (1 = todo quadro)
    hudPulso: 12,             // degraus de brilho do pisca-pisca do topo (menos = redesenha menos)
    particulaMaxima: 0,       // raio máximo (m) de uma bola de fumaça/fogo na tela; 0 = sem limite
    limiteBonus: 'normal'     // fase bônus: qual maxSimultaneos da ficha vale ('normal' ou 'leve')
  },

  limites: {
    particulas: 350,        // máximo de partículas na tela (desempenho!)
    explosoes: 24,          // máximo de explosões animadas ao mesmo tempo (figuras: data/efeitos.js)
    projeteis: 160,
    pecas: 110,             // destroços ao mesmo tempo (data/destruicao.js); a mais antiga dá lugar
    aneis: 16,              // ondas de choque das explosões
    avisos: 8               // avisos de bomba no chão ao mesmo tempo
  },

  vibracao: true,           // vibrar o controle (se o navegador permitir)
  // Opções > Jogo > Sensibilidade da mira (só a mira do drone no analógico): multiplica velocidadeMaxima e
  // aproximacao da ficha do drone. A assistência de mira não muda.
  sensibilidadeMira: { baixa: 0.75, media: 1, alta: 1.35 },

  // Progresso das fases (v0.14.0): cada fase tem 3 ESTRELAS, uma por critério desta lista
  // (na ordem). Cada critério conseguido fica marcado para sempre, mesmo que seja em partidas
  // diferentes; a fase mostra quantas estrelas já tem. As 3 estrelas liberam a fase bônus.
  // Os critérios aparecem no cartão da fase (mapa) e na tela de resultado, com o ícone e a frase.
  //   tipo 'vencer' : vencer a fase
  //   tipo 'vida'   : vencer com pelo menos "minimo" da vida (0,33 = um terço; até a v0.50 era metade: sem as peças da antiga tela Equipar, ficou quase impossível na fase 3)
  //   tipo 'torres' : vencer com todas as torres da estrada destruídas
  //   icone: um dos ícones de src/engine/ui/icones.js (trofeu, coracao, torre, estrela...)
  // (Até a v0.13: 1 = venceu, 2 = 40% da vida, 3 = 70% da vida; o save antigo é convertido.)
  progresso: {
    estrelas: [
      { tipo: 'vencer', icone: 'trofeu', texto: 'Vencer a fase' },
      { tipo: 'vida', minimo: 0.33, icone: 'coracao', texto: 'Vencer com um terço da vida' },
      { tipo: 'torres', icone: 'torre', texto: 'Destruir todas as torres' }
    ],
    // Bônus de vitória (recompensa.diamantes da fase): cheio só na PRIMEIRA vitória de
    // cada fase; vitórias repetidas pagam esta fração (v0.7.0). Uma fase pode ter
    // "recompensa.repetida" própria. Diamantes de inimigos, torres e chefes não mudam
    // e continuam valendo na derrota.
    bonusRepetido: 0.5,       // v0.14.0: era 0,3 (prêmios maiores; ver PROPOSTA-EQUIPAMENTOS, Economia v0.14.0)
    inimigosSemFim: 3         // modo sem fim: multiplicador dos diamantes de inimigos e objetos (as fases têm o seu)
  },

  // Interface (HUD). Tamanhos em pixels da tela 1920x1080.
  hud: {
    vidaBaixa: 0.3,
    tempoDicaChefe: 7,      // segundos da frase da Aurora na primeira vez de um chefe (ficha: apresentacao.dica)
    tempoDica: 9,           // segundos que a dica da primeira partida fica na tela
    tempoAntesResultado: 1.5, // segundos depois da vitória/derrota até os botões do resultado aceitarem A         // abaixo desta fração da vida: barra vermelha + borda vermelha pulsando
    // Diamantes ganhos: o "+N" sobe um pouco onde o inimigo caiu e depois voa até o contador.
    diamantesVoando: { subir: 0.35, voar: 0.6, tamanho: 46, pulso: 0.25 },
    vinheta: {
      cor: 'rgba(255, 20, 20, 0.9)', // cor da borda vermelha
      intensidade: 0.7,     // 0 = desliga, 1 = forte
      pulsosPorSegundo: 1.2
    },
    // BARRA EM CIMA DA BASE (fase bônus, v0.19.0). acima = m acima do topo da ilustração (fica livre do rosto
    // da cúpula); topoMinimo = nunca sobe mais que isto na tela (o topo é do HUD). Cores: hud.vida.cores;
    // abaixo de "piscaAbaixo" ela pisca (piscaVezes por segundo).
    // golpe: ao levar dano, treme "tremor" px por "duracao" s. Com a base fora da tela, um golpe faz a barra
    // do TOPO piscar por "avisoTopo" s. Some enquanto alguém fala com balão.
    barraBase: {
      largura: 440, altura: 40, alturaBase: 8.1, acima: 0.25, topoMinimo: 215, margem: 24, texto: 30,
      piscaAbaixo: 0.25, piscaVezes: 2, corPisca: '#ffd9cf',
      golpe: { duracao: 0.3, tremor: 8 }, avisoTopo: 1.2
    },
    // VIDA DO TANQUE, DA BASE E DO CHEFE (v0.36.1). cores = verde acima de 50%, amarelo até 25%, vermelho abaixo; a troca
    // é aos poucos, em "passagem" da vida. O que acabou de perder fica creme por rastroEspera s e encolhe em
    // rastroEncolhe s. Ao mudar de estágio, a barra do chefe clareia uma vez, por claraoEstagio s.
    vida: {
      cores: [{ acimaDe: 0.5, cor: '#6fd24a' }, { acimaDe: 0.25, cor: '#ffd23f' }, { acimaDe: 0, cor: '#ff5a3c' }],
      passagem: 0.06, rastroEspera: 0.35, rastroEncolhe: 0.5, claraoEstagio: 0.4
    },
    barraTanque: { largura: 170, altura: 18, acima: 165 }, // barra flutuando sobre o tanque (acima do piloto)
    barraInimigo: { largura: 110, altura: 12, acima: 120 },// só aparece depois do inimigo levar dano
    // Barra do chefão no topo (cabe entre os cantos). A COR conta o estágio: a primeira é o começo e a última, o fim
    // (chefe de dois estágios usa a primeira e a última).
    barraChefe: { largura: 420, altura: 34, cores: ['#f6b52c', '#f47a22', '#dc2f34'] },
    // TOPO COMPACTO (v0.5.0): tudo cabe em ~14% da altura (150 de 1080 px).
    // Rótulos ("TANQUE", "DRONE", "ESPECIAL 40%") vão DENTRO das barras.
    topo: {
      margem: 26,           // distância das bordas da tela
      larguraBarra: 360,    // barras dos cantos (vida, especial, energia)
      alturaVida: 36,       // barra de vida do tanque e de energia do drone
      alturaEspecial: 32,   // barra do especial (embaixo da vida)
      linha1: 36,           // altura (y) do centro da 1ª linha
      linha2: 80,           // y do centro da 2ª linha (especial)
      textoBarra: 28,       // tamanho do texto dentro das barras (mínimo legível a 3 m)
      linhaDica: 122,       // y da dica curta do especial (só nas primeiras partidas)
      alturaCamada: 190,    // altura (px) da faixa do topo, desenhada em camada própria
      raioBotao: 34,        // botões LB/RB/Y e A/B/X
      espacoBotoes: 88,     // distância entre os centros dos botões
      yBotoes: 58,
      centro: {             // onda / chefe, no meio do topo
        titulo: 46, linha1: 36,
        larguraBarra: 340, alturaBarra: 32, linha2: 80, textoBarra: 28,
        texto: 38, linha3: 126
      }
    },
    quadroDica: { largura: 760, linha: 42, titulo: 34, texto: 30 },   // quadro escuro das dicas, embaixo das barras da esquerda
    // Dica do especial: aparece só nas primeiras partidas e some de vez quando o
    // especial enche pela primeira vez (contagem guardada no progresso salvo).
    partidasDicaEspecial: 2,
    // Botão de habilidade pronta piscando (Y do especial e quem tiver "piscarPronto: true"
    // na ficha da habilidade, como o LB do Tatu). velocidade = rapidez do pisca;
    // minimo = transparência mais fraca do anel (0 a 1).
    prontoPiscando: { cor: '#ffc23a', velocidade: 8, minimo: 0.2 },
    // Mensagem central ("ONDA 3", "ESPECIAL PRONTO (Y)"...). Uma por vez: as outras
    // esperam na fila (no máximo "fila"). linha = altura na tela (0 = topo, 1 = base).
    // Entre ondas ela desce para baixo de "Onda N completa!" / "Prepare-se: CHEFE!".
    // v0.6.0: metade do tamanho e logo abaixo do HUD (antes: linha 0,3 e tamanho 110,
    // cobria os veículos em subida).
    mensagens: { linha: 0.19, tamanho: 56, fila: 3,
      linhaEntreOndas: 0.32, linhaEntreOndasChefe: 0.37, tamanhoEntreOndas: 42 },
    // Entre ondas: "Onda N completa! +250" (linha1), "Próxima onda em 3" (linha2) e
    // "Prepare-se: CHEFE!" (linhaChefe). v0.6.0: antes 0,27/0,36/0,47 com 100/64/90.
    entreOndas: { linha1: 0.2, tamanho1: 58, linha2: 0.255, tamanho2: 38, linhaChefe: 0.31, tamanhoChefe: 52 },
    // Energia e habilidades A/B/X do drone ficam só no canto superior direito (painel do Jogador 2).
    // Ícone desenhado no selo de cada botão de habilidade (pelo tipo da habilidade
    // do tanque ou pelo nome da do drone). Uma habilidade pode escolher outro com
    // "icone" na ficha (ex.: o especial do Jabuti usa 'bombardeiro').
    // Ícones (src/game/icones.js): foguete, chama, helice, escudo, chave, raio, mina,
    // investida, leque, bombardeiro, jatos, vida, dano, velocidade, recarga, energia.
    icones: {
      missil_teleguiado: 'foguete', impulso: 'chama', apoio_aereo: 'helice',
      mina: 'mina', investida: 'investida', leque: 'leque', mola: 'mola', protecao: 'guardachuva',
      escudo: 'escudo', conserto: 'chave', turbo: 'raio'
    },
    // Cores do HUD (seguem a paleta de data/estilo.js)
    cores: {
      texto: '#ffffff',
      contorno: '#4e3020',
      fundoBarra: '#3a2416',
      vida: '#6fd24a',
      vidaBaixa: '#ff5a3c',
      vidaInimigo: '#f2865f',
      especial: '#ffc23a',      // carga do especial do tanque
      energia: '#41b8f0',
      progressoOnda: '#f6a53a',
      destaque: '#ffd23f',
      vitoria: '#9bd65e',
      derrota: '#f2865f',
      dano: '#ff3b30',          // piscada do INIMIGO ao levar dano
      danoJogador: '#ffffff',   // piscada do tanque do jogador (v0.11.2: branca; os inimigos são vermelhos e a criança confundia)
      fundoIcone: 'rgba(52, 32, 20, 0.82)',
      recarga: 'rgba(30, 18, 10, 0.62)',
      cobertura: '#3a2416'      // fundo escurecido das telas
    }
  }
};

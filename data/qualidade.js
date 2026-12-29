// ============================================================================
// QUALIDADE E DESEMPENHO (v0.8.2) — medidor na tela e perfis de qualidade.
// ----------------------------------------------------------------------------
// MEDIDOR: Opções > "Mostrar desempenho" (ou segure LB e depois View por
// 2 segundos; no teclado, F8). Mostra FPS, tempo de quadro (média e pior dos
// últimos 2 s), trabalho do jogo por quadro, partículas, projéteis, veículos,
// vozes de áudio e o que está acontecendo. Também guarda o PIOR quadro do
// último minuto e o que acontecia nele (para fotografar a TV).
// ============================================================================
export default {
  medidor: {
    janela: 2,            // segundos da média e do "pior" na primeira linha
    registro: 60,         // segundos do registro do pior quadro
    x: 24, y: 250,        // canto de cima/esquerda da caixa (tela 1920x1080)
    tamanho: 30,          // tamanho do texto (legível na TV)
    largura: 640,
    renovar: 0.25,        // segundos entre uma atualização do texto e outra (desenhar texto pesa)
    fundo: 'rgba(0,0,0,0.62)',
    cor: '#ffffff',
    corBom: '#7cff7c',    // tempo de quadro até "bom" ms
    corMedio: '#ffd54f',  // até "medio" ms
    corRuim: '#ff6e6e',   // acima
    bom: 17.5, medio: 34,
    // Atalho para ligar/desligar: segurar estes botões juntos por "segundos"
    // (4 = LB, 8 = View; aperte LB primeiro, para o View não trocar a tela cheia).
    atalho: { botoes: [4, 8], segundos: 2, tecla: 'F8' }
  },

  // MODO LABORATÓRIO (v0.8.3): durante a partida, segure RB e depois View por
  // "segundos" (no teclado, F9). O direcional liga/desliga cada grupo de pintura e
  // troca a resolução interna; a lista guarda o FPS médio de cada combinação, para
  // fotografar. Roteiro: docs/TESTE-XBOX.md. Sair da partida desfaz tudo.
  laboratorio: {
    direita: 1896, y: 120,    // canto de cima/direita da caixa
    tamanho: 24, largura: 620, renovar: 0.25,
    fundo: 'rgba(0,0,0,0.72)', cor: '#ffffff', corTitulo: '#8fd3ff', corDesligado: '#ff9d7a', corEscolhido: 'rgba(90,160,255,0.45)',
    atalho: { botoes: [5, 8], segundos: 2, tecla: 'F9' },
    teclas: { cima: 'F2', baixo: 'F4', esquerda: 'F6', direita: 'F7', cancelar: 'Backspace' },
    resolucoes: [1, 1600 / 1920, 1280 / 1920, 960 / 1920],   // 1 = 1920x1080 (nativa)
    espera: 1,                // segundos ignorados depois de cada troca
    minimoHistorico: 4,       // a combinação só entra na lista se ficou ligada este tempo (s)
    historico: 8,             // quantas combinações a lista guarda
    letras: 66,               // corta nomes compridos na lista
    // Enquanto o laboratório está ligado, a vida não passa destes pisos (fração),
    // para a luta durar até o fim das medições.
    vidaMinimaTanque: 0.5, vidaMinimaChefe: 0.65,
    // TESTE AUTOMÁTICO (v0.11.1; src/game/teste-desempenho.js): primeira linha da lista do
    // laboratório, ou Opções > Tela > "Testar desempenho"; B cancela. Cena sempre igual (semente).
    // v0.22.0: antes de medir, aquece até o tempo de quadro parar de mudar; depois, etapas de "etapa" s,
    // das quais os primeiros "aquecer" s não contam. Nunca passa de "maximo" s: se o aparelho for
    // lento para montar a cena, as etapas encolhem (até "etapaMinima").
    teste: {
      fase: 'fase-1', chefe: 'colosso', semente: 20261220,
      maximo: 225, etapa: 7, etapaMinima: 3.5, aquecer: 1.8,
      aquecerResolucao: 9,      // até quantos s a etapa espera depois de trocar a resolução (os desenhos são refeitos)
      // aquecimento: medianas de "janela" s; pronto quando duas seguidas diferem até "tolerancia"
      aquecimento: { janela: 2.5, tolerancia: 0.06, minimo: 7.5, maximo: 25 },
      variacaoMaxima: 0.15,     // "tudo ligado" no começo, meio e fim variou mais que isto: aviso na tabela
      resolucoes: [1, 2 / 3, 0.5],   // etapas de resolução (1 = 1920x1080)
      ignorar: 2000,            // ms: quadro maior que isto é pausa do navegador
      assentar: 4,              // s antes da 1ª etapa (o chefe cai e para; o chão com crateras é repintado)
      esperaChao: 5,            // s: até quanto a etapa espera o chão terminar de ser repintado
      fracaoFuria: 0.95,        // vida do chefe = 95% do limite do último estágio (fúria até o fim)
      vidaTanque: 0.2,          // vida do tanque fixa (abaixo de 30%: vinheta de vida baixa ligada)
      crateras: 28, craterasMuitas: 60, folgaTanque: 2.5,   // marcas no trecho visível; nada a 2,5 m do tanque
      cratera: { raio: 0.5, profundidade: 0.3 },
      particulas: 100, intervaloExplosao: 0.35, arma: 'bomba-colosso', raioExplosao: 1.4,
      explosoes: [7, 12, 9, 15, 5, 11],                 // metros à frente do tanque, em rodízio
      destrocos: 10, intervaloPecas: 0.5, pecasX: 4,
      // etapa "Com torres e apoio aéreo" (v0.23.0): x = lugar na tela (-1 = borda esquerda, 1 = direita); a
      // aeronave do tanque escolhido fica no meio, com um disparo a cada intervaloTiro s
      apoio: { torres: [{ tipo: 'torre-canhao', x: -0.72 }, { tipo: 'torre-metralhadora', x: -0.1 }, { tipo: 'torre-canhao', x: 0.45 }], intervaloTiro: 0.4 },
      tabela: {
        margem: 54, titulo: 40, perfil: 42, texto: 29, cabecalho: 26, pequeno: 25, linha: 41, rodape: 24, ganhoForte: 3,
        // fim de cada coluna, contado do começo do quadro: mediana, FPS, JS, drawImage, ganho
        colunas: [436, 504, 568, 692, 890], larguraMediana: 84, larguraGanho: 194, vao: 32, vaoBloco: 14,
        corPerfil: '#ffe066', corLinha: 'rgba(255,255,255,0.25)',
        fundo: '#0d1016', cor: '#ffffff', corTitulo: '#8fd3ff', corDestaque: 'rgba(90,160,255,0.28)', corBom: '#7dff8a', corRuim: '#ff9d7a'
      }
    }
  },

  // PERFIS DE QUALIDADE. Opções > "Qualidade": Automática / Alta / Leve.
  // "Automática" escolhe "leve" quando o navegador ou a placa de vídeo se identificam
  // como Xbox (palavras abaixo, sem ligar para maiúsculas) e "alta" no resto. Se mesmo
  // assim a partida ficar lenta, desce sozinha para "leve" e lembra disso neste aparelho.
  // Escolher Alta ou Leve nas Opções apaga essa lembrança. O medidor mostra o perfil e o
  // motivo. Trocar a qualidade nas Opções reinicia o jogo.
  // Cada perfil SOBREPÕE valores de outras fichas:
  //   ajustes -> data/ajustes.js     audio -> data/audio/volumes.js     destruicao -> data/destruicao.js
  auto: {
    padrao: 'alta',
    navegador: ['Xbox'],                        // no userAgent
    placas: ['Xbox', 'SraKmd', 'Scarlett'],     // no nome da placa de vídeo
    quadroLento: 24,      // ms: média acima disto (menos de ~42 FPS)...
    segundos: 6,          // ...durante estes segundos de partida -> perfil leve
    ignorar: 400,         // ms: quadro maior que isto é pausa do navegador, não conta
    // Alta escolhida à mão não é trocada sozinha: a mesma regra só mostra um aviso (textos: avisoLento)
    tempoAviso: 8         // s do aviso na tela, uma vez por partida
  },
  // RESOLUÇÃO (v0.23.1). Opções > Tela > "Resolução": Automática (a do perfil: escalaRender abaixo), 720p ou
  // 1080p, com qualquer perfil. Fração de 1920x1080. Só muda ao reabrir o jogo. Com o perfil Leve em 1080p há
  // uma rede de segurança: 2 aberturas seguidas que não firmam, ou a imagem perdida, voltam para "volta".
  resolucoes: { '720p': 2 / 3, '1080p': 1 },
  resolucaoSegura: { volta: '720p', tempoAviso: 9 },   // tempoAviso: s do aviso no menu
  // MODO SEGURO (v0.18.1): abre com seguro.html, pelo botão da tela de carregamento, ou sozinho
  // depois de 2 aberturas que não ficaram estáveis. É o perfil leve com isto por cima.
  seguro: {
    perfil: 'leve',
    semArquivos: true,    // sons sintetizados: nenhum MP3 é decodificado
    ajustes: { abertura: { aquecer: false, memoriaUi: 7 }, preparo: { estados: [] }, limites: { particulas: 80, pecas: 20 } },
    destruicao: { chao: { blocosGuardados: 6 } }
  },
  perfis: {
    // PC: exatamente como o jogo já era (nada sobreposto).
    alta: { ajustes: {}, audio: {} },
    // Xbox (v0.8.2): medido com a CPU 4x e 6x mais lenta (relatório da v0.8.2).
    leve: {
      ajustes: {
        // Desenha em 1280x720 e estica para a tela: 2,25x menos pixels para a placa de vídeo.
        escalaRender: 2 / 3,
        fisica: {
          // Com quadros lentos o jogo NÃO tenta recuperar com 3-4 passos de física por
          // quadro (isso deixava o quadro seguinte ainda mais lento: a "lentidão do chefe").
          maxPassosPorQuadro: 2,
          iteracoesVelocidade: 6, iteracoesPosicao: 2
        },
        limites: { particulas: 120, explosoes: 14, aneis: 8, pecas: 36 },
        graficos: {
          densidadeParticulas: 0.5,   // fração das partículas de cada explosão
          fumaca: 0.5,                // fração da fumaça dos escapamentos
          asasBorrao: false,          // Mosquito: asas sem o rastro transparente
          rodagem: 0.045,             // rodas e esteiras: remontadas a cada 3 quadros (a 60 por segundo), e só andando
          camadasParticulas: 2,       // só com "Efeitos antigos" (laboratório): bolinhas em 2 camadas do tamanho da tela
          furiaTinta: false,          // fúria do chefe só com a aura (sem a 2ª passada vermelha)
          hudTopoCada: 3,             // topo do HUD: confere se algo mudou a cada 3 quadros
          hudPulso: 4,                // pisca-pisca do topo com poucos degraus de brilho
          particulaMaxima: 1.1,       // fumaça e fogo: raio máximo na tela (m); menos pixels sobrepostos
          limiteBonus: 'leve'         // fase bônus: usa o maxSimultaneos.leve da ficha (menos inimigos ao mesmo tempo)
        },
        // Abertura e memória (v0.18.1): uma coisa por vez, e só o que a tela atual usa.
        abertura: { respiro: 0.12, chefes: false, soltar: true, garagemEm: 'menu', memoriaUi: 14 },
        preparo: { estados: ['menu', 'fases', 'garagem', 'opcoes', 'apagar'] }
      },
      // Música decodificada em 32 000 Hz (27% menos memória; os MP3 já não têm quase nada acima de
      // 16 kHz) e a faixa velha sai da memória ANTES de a nova ser decodificada.
      // mono: true corta mais metade, mas perde o estéreo.
      mistura: { prepararDepois: true, taxaEfeitos: 32000, musica: { memoria: { taxa: 32000, mono: false, ponte: 6 } } },
      audio: { maxVozes: 14, maxVozesMusica: 12 },
      // menos peças por veículo destruído, e por menos tempo
      destruicao: {
        veiculos: { pedacos: [2, 2], rodas: 2, fumacaPecas: 2, vida: 3.4 },
        chefes: { pedacos: [3, 2], rodas: 5, fumacaPecas: 4, vida: 5 },
        objetos: { fracaoPecas: 0.6 },
        crateras: { marcas: 28 }      // menos marcas para repintar a cada explosão
      }
    }
  },

  // Opções novas e seus valores padrão.
  padroes: {
    ajudaJ2: true,        // ajuda ao Jogador 2 (v0.56.0; números em data/ajuda-j2.js)
    desempenho: false,    // medidor desligado
    qualidade: 'auto',    // 'auto' | 'alta' | 'leve'
    resolucao: 'auto',    // 'auto' | '720p' | '1080p'
    taxa: 60,             // 60 ou 30 ("30 estável": último recurso se o jogo engasgar em 60)
    sensibilidade: 'media'   // mira do drone: 'baixa' | 'media' | 'alta' (números em data/ajustes.js, sensibilidadeMira)
  }
};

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

  fisica: {
    passo: 1 / 60,          // passo fixo da simulação (segundos)
    maxPassosPorQuadro: 4,  // limite para o jogo não "engasgar" depois de um travamento
    iteracoesVelocidade: 8, // precisão do Planck.js (mais = mais preciso e mais pesado)
    iteracoesPosicao: 3
  },

  camera: {
    pixelsPorMetro: 42,     // zoom (mais = mais perto)
    alturaAcima: 3,         // metros que a câmera fica acima do tanque
    suavidade: 4,           // rapidez para seguir o tanque
    antecipacao: 0.7,       // segundos de "olhar à frente" na direção do movimento
    antecipacaoMaxima: 8,   // limite desse olhar à frente, em metros
    suavidadeAntecipacao: 1.5,
    tremorMaximoPx: 22,     // tremor máximo em pixels
    tremorDecaimento: 1.6   // rapidez com que o tremor some
  },

  limites: {
    particulas: 350,        // máximo de partículas na tela (desempenho!)
    projeteis: 160,
    aneis: 16,              // ondas de choque das explosões
    avisos: 8               // avisos de bomba no chão ao mesmo tempo
  },

  vibracao: true,           // vibrar o controle (se o navegador permitir)

  // Progresso das fases: estrelas ao vencer, pela vida que sobrou no tanque.
  //   1 estrela = venceu; 2 = terminou com pelo menos "duas" da vida; 3 = pelo menos "tres".
  progresso: {
    estrelas: { duas: 0.4, tres: 0.7 }
  },

  // Interface (HUD). Tamanhos em pixels da tela 1920x1080.
  hud: {
    vidaBaixa: 0.3,
    tempoDica: 9,           // segundos que a dica da primeira partida fica na tela
    tempoAntesResultado: 1.5, // segundos depois da vitória/derrota até os botões do resultado aceitarem A         // abaixo desta fração da vida: barra vermelha + borda vermelha pulsando
    // Diamantes ganhos: o "+N" sobe um pouco onde o inimigo caiu e depois voa até o contador.
    diamantesVoando: { subir: 0.35, voar: 0.6, tamanho: 46, pulso: 0.25 },
    vinheta: {
      cor: 'rgba(255, 20, 20, 0.9)', // cor da borda vermelha
      intensidade: 0.7,     // 0 = desliga, 1 = forte
      pulsosPorSegundo: 1.2
    },
    barraTanque: { largura: 190, altura: 20, acima: 95 },  // barra flutuando sobre o tanque
    barraInimigo: { largura: 100, altura: 11, acima: 70 }, // só aparece depois do inimigo levar dano
    barraChefe: { largura: 640, altura: 40 },              // barra do chefão no topo (cabe entre os cantos)
    // Energia e habilidades A/B/X do drone ficam só no canto superior direito (painel do Jogador 2).
    cores: {
      texto: '#ffffff',
      contorno: '#13202b',
      fundoBarra: 'rgba(0,0,0,0.6)',
      vida: '#5ee36a',
      vidaBaixa: '#ff5a4f',
      vidaInimigo: '#ff6b5e',
      vidaChefe: '#ff3b6b',     // barra grande do chefão
      especial: '#ffc83d',      // carga do especial do tanque
      energia: '#4fd2ff',
      progressoOnda: '#ffb347',
      destaque: '#ffe066',
      vitoria: '#7cff8a',
      derrota: '#ff7b6b',
      dano: '#ff3b30',          // piscada do veículo ao levar dano
      fundoIcone: 'rgba(0,0,0,0.6)',
      recarga: 'rgba(0,0,0,0.6)',
      cobertura: '#08121a'      // fundo escurecido das telas de pausa/fim
    }
  }
};

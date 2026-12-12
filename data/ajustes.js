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
    aneis: 16               // ondas de choque das explosões
  },

  vibracao: true            // vibrar o controle (se o navegador permitir)
};

// ============================================================================
// VIAGEM PELO MAPA (v0.43.0): o veículo do jogador indo de uma fase para a outra. Motor: src/game/viagem.js.
// Toca nos filmes de vitória (primeira vez) e ao escolher PRÓXIMA FASE no resultado (fase já vencida antes).
// As estradas (pontos, morro que esconde) ficam em data/mapa-fases.js, "estradas".
// ============================================================================
const GIRO = { largura: 2880, altura: 2176, quadro: [320, 272], colunas: 9, poses: 65, passo: 2.8125, pe: [160, 184], porUnidade: 88.8 };
export default {
  // De que fase a que fase -> qual estrada. Fase sem trecho aqui: PRÓXIMA FASE começa direto.
  trechos: { 'fase-1>fase-2': 'campos-canion', 'fase-2>fase-3': 'canion-neve', 'fase-3>fase-4': 'neve-ponte', 'fase-4>fase-5': 'costa-rio' },

  // A folha de cada veículo (só a do veículo em uso é baixada, quando a fase começa).
  //   tanques: 65 poses, de 90 a -90 graus; o outro lado é o espelho. pe = ponto do quadro que fica na estrada; porUnidade = px por unidade do 3D.
  //   Titã: 24 direções x (8 passos + parado), sem espelho. porVolta = quanto ele anda em um ciclo de passos (se mudar, o pé escorrega).
  folhas: {
    tatu: { arquivo: 'assets/viagem/tatu-giro.webp', ...GIRO },
    lebre: { arquivo: 'assets/viagem/lebre-giro.webp', ...GIRO },
    jabuti: { arquivo: 'assets/viagem/jabuti-giro.webp', ...GIRO },
    tita: { arquivo: 'assets/viagem/tita-anda.webp', largura: 2112, altura: 3528, quadro: [176, 196], colunas: 12, direcoes: 24, passos: 8, pe: [88, 168.148], porUnidade: 27, porVolta: 3.5, tamanho: 0.7 }
  },

  // Tamanho do veículo na pintura: longe (no alto do mapa) e perto (embaixo), em px por unidade.
  tamanho: { longe: 15, perto: 21, yLonge: 478, yPerto: 808 },
  // Unidades por segundo. espera = segundos parado antes de sair; escondido = atrás do morro.
  velocidade: { tanque: 3.4, tita: 2.9, escondido: 11, espera: 0.7 },
  robo: 0.186,        // tamanho do robô do jogador na escotilha (unidades do tanque por unidade do boneco)
  cabeca: 4.58,       // altura do centro da cabeça no boneco

  // A viagem sozinha (PRÓXIMA FASE). zoom do começo ao fim; nome = segundos com o nome da fase na tela; faixa = barras pretas, em px.
  tela: { zoom: 3, zoomFim: 2.5, nome: 2.6, faixa: 70 }
};

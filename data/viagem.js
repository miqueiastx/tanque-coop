// ============================================================================
// VIAGEM PELO MAPA (v0.43.0): o veículo do jogador indo de uma fase para a outra. Motor: src/game/viagem.js.
// v0.48.0: toca inteira em toda vitória, logo depois do filme e antes do resultado; na ida para o Rio, ela já está dentro da abertura da fase 5.
// As estradas (pontos, morro que esconde) ficam em data/mapa-fases.js, "estradas".
// ============================================================================
const GIRO = { largura: 2880, altura: 2176, quadro: [320, 272], colunas: 9, poses: 65, passo: 2.8125, pe: [160, 184], porUnidade: 88.8 };
import quadrosTita from './viagem-tita.js';   // GERADO
export default {
  // De que fase a que fase -> qual estrada. Fase sem trecho aqui: do filme vai direto para o resultado.
  trechos: { 'fase-1>fase-2': 'campos-canion', 'fase-2>fase-3': 'canion-neve', 'fase-3>fase-4': 'neve-ponte', 'fase-4>fase-5': 'costa-rio' },

  // A folha de cada veículo (só a do veículo em uso é baixada, quando a fase começa).
  //   tanques: 65 poses, de 90 a -90 graus; o outro lado é o espelho. pe = ponto do quadro que fica na estrada; porUnidade = px por unidade do 3D.
  //   Titã: esta folha é a RESERVA (sem peças). A certa, com as peças compradas, é feita no aparelho antes da viagem: bloco "tita".
  //   porVolta = quanto ele anda em um ciclo de passos (se mudar, o pé escorrega).
  folhas: {
    tatu: { arquivo: 'assets/viagem/tatu-giro.webp', ...GIRO },
    lebre: { arquivo: 'assets/viagem/lebre-giro.webp', ...GIRO },
    jabuti: { arquivo: 'assets/viagem/jabuti-giro.webp', ...GIRO },
    tita: { arquivo: 'assets/viagem/tita-anda.webp', largura: 2040, altura: 4138, direcoes: 24, passos: 16, porUnidade: 27, porVolta: 3.5, tamanho: 0.7, quadros: quadrosTita },
    pelicano: { voa: true, altura: 2.1, tamanho: 0.62 }   // v0.54.0: usa os quadros da partida (sem folha); altura e tamanho em unidades do veículo
  },

  // A folha do Titã com as peças compradas: só as direções da estrada que vai tocar. passos = poses por ciclo; porUnidade = nitidez.
  // muitas = estrada com mais de "mais" direções: menos poses e nitidez, para a folha não passar de uns 32 MB. leve = perfil Leve. espera = segundos até desistir dela.
  tita: { passos: 16, porUnidade: 27, muitas: { mais: 14, passos: 12, porUnidade: 25 }, leve: { passos: 8, porUnidade: 14 }, espera: 90 },

  // Tamanho do veículo na pintura: longe (no alto do mapa) e perto (embaixo), em px por unidade.
  tamanho: { longe: 15, perto: 21, yLonge: 478, yPerto: 808 },
  // Unidades por segundo. espera = segundos parado antes de sair; escondido = atrás do morro.
  velocidade: { tanque: 3.4, tita: 2.9, escondido: 11, espera: 0.7 },
  robo: 0.186,        // tamanho do robô do jogador na escotilha (unidades do tanque por unidade do boneco)
  cabeca: 4.58,       // altura do centro da cabeça no boneco

  // Surpresa no fim de uma estrada (v0.48.0). em = onde ela aparece na pintura; falta = a quantos px da chegada começa; olho = quanto a
  // câmera vai para o lado, para caber na tela; som = o que toca. Desenhos que existem: tentaculo (src/game/viagem.js).
  surpresas: { 'neve-ponte': { desenho: 'tentaculo', em: [1545, 640], falta: 60, olho: 90, som: 'polvo_agua' } },

  // A viagem inteira, depois do filme da vitória e antes do resultado. zoom do começo ao fim; nome = segundos com o nome da fase na tela; faixa = barras pretas, em px.
  tela: { zoom: 3, zoomFim: 2.5, nome: 2.6, faixa: 70 }
};

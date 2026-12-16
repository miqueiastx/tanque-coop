// ============================================================================
// ÁUDIO — VOLUMES E MIXER
// ----------------------------------------------------------------------------
// Volumes padrão (o jogador muda no menu de pausa e o jogo lembra a escolha),
// limites para não pesar no Xbox One e os sons da interface.
// ============================================================================
export default {
  // Volumes padrão, de 0 (desligado) a 10. Usados na primeira vez ou se o
  // navegador não deixar salvar a escolha do jogador.
  musica: 6,
  efeitos: 8,
  vozes: 9,                 // falas da história (v0.8.0; Opções > Volume das vozes)
  master: 0.9,              // volume geral (0 a 1), antes do limitador
  curvaVolume: 2,           // 1 = linear; 2 = os degraus do menu soam mais por igual ao ouvido

  // Vozes = sons tocando ao mesmo tempo. Mais vozes = mais CPU.
  // Cada efeito tocando conta 1 voz; cada nota da música conta 1 voz por camada
  // do instrumento. Quando passa do limite, os sons mais antigos e menos
  // importantes são cortados (efeitos) ou as notas são puladas (música).
  maxVozes: 24,             // efeitos sonoros
  maxVozesMusica: 22,       // música

  // Compressor/limitador no fim de tudo: segura os picos (muitas explosões
  // juntas) para o som não distorcer.
  compressor: {
    limiar: -14,            // dB a partir do qual começa a comprimir
    joelho: 8,              // dB de transição suave
    razao: 12,              // 12:1 = quase um limitador
    ataque: 0.003,          // segundos para reagir
    soltura: 0.25           // segundos para soltar
  },

  // Sons com posição no mapa (tiros e explosões dos inimigos).
  posicional: {
    distanciaInicio: 18,    // até esta distância (m) da câmera: volume cheio
    distanciaFim: 70,       // a partir desta distância: volume mínimo
    volumeMinimo: 0.2,      // fração do volume lá longe
    estereo: 0.6            // 0 = mono; 1 = som totalmente para o lado do inimigo
  },

  // Falas da história: a música baixa enquanto alguém fala ("ducking") e volta depois.
  falas: {
    abafarMusica: 0.3,      // volume da música durante a fala (fração: 0.3 = 30%)
    rampaAbaixar: 0.25,     // segundos para baixar
    rampaVoltar: 0.8        // segundos para voltar depois que a fala acaba
  },

  // Latência pedida ao navegador: 'interactive' (resposta rápida) ou
  // 'playback' (mais folga, menos CPU, mas o som atrasa um pouco).
  latencia: 'interactive',

  // Contexto de áudio "ligado" mas com o relógio parado por estes segundos: o jogo refaz o som.
  relogioParado: 3,
  // Caminhos de saída que o item "Religar som" (Opções > Som) experimenta, nesta ordem:
  //   'direta' = normal; 'folgada' = buffer maior; 'elemento' = por um <audio> do navegador.
  // O escolhido fica salvo.
  saidas: ['direta', 'folgada', 'elemento'],

  // "Testar som" (tela de ativação e Opções > Som): toca sonsInterface.testeSom e depois a fala.
  teste: {
    fala: 'abertura-04-aurora',   // nome em data/historia/arquivos.js (falas)
    ate: 2.45,                    // só o começo: "Olá, pilotos! Eu sou a Aurora." (segundos)
    atrasoFala: 0.8,              // a fala entra depois do efeito
    espera: 0.8                   // sem ligar neste tempo: "Som bloqueado"
  },

  // Sons da interface: cada evento aponta para um id de data/audio/efeitos.js.
  sonsInterface: {
    testeSom: 'onda_completa',        // "Testar som" e "Religar som": dá para ouvir que voltou
    entrouLobby: 'entrou_lobby',      // jogador entrou numa vaga da tela de entrada
    saiuLobby: 'sair_lobby',          // jogador saiu da vaga (B)
    comecar: 'comecar',               // começar partida
    ondaCompleta: 'onda_completa',
    vitoria: 'vitoria',
    fimDeJogo: 'fim_de_jogo',
    menuNavegar: 'menu_navegar',      // mover no menu de pausa / mudar volume
    menuConfirmar: 'menu_confirmar',  // A no menu
    menuVoltar: 'menu_voltar',        // B no menu
    negado: 'garagem_negado',         // fase bloqueada
    contar: 'contar',                 // diamantes somando no resultado (tique)
    estrela1: 'estrela_1', estrela2: 'estrela_2', estrela3: 'estrela_3',   // estrelas do resultado, uma a uma
    diamante: 'diamante',                   // diamantes ganhos (inimigo, torre, chefe, fase)
    faseLiberada: 'fase_liberada'     // tela de resultado: a próxima fase foi liberada
  }
};

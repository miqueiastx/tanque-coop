// ============================================================================
// TEXTOS mostrados na tela. {n} é trocado por um número.
// ============================================================================
export default {
  titulo: 'TANQUE COOP',
  subtitulo: 'Tanque + Drone contra as ondas',
  ajudaTeclado: 'Teclado — J1: A/D anda, setas miram, Espaço atira, R desvira  •  J2: I/J/K/L mira, U atira, 1/2/3 habilidades  •  Esc pausa  •  F tela cheia',
  // Tela de entrada dos jogadores
  vagaJogador1: 'Jogador 1 — Tanque',
  vagaJogador2: 'Jogador 2 — Drone',
  aperteEntrar: 'Aperte A para entrar',
  vagaControle: '✓ Controle {n}',
  vagaTeclado: '✓ Teclado',
  vagaPronto: 'Pronto!',
  vagaSair: 'B para sair',
  droneSozinho: 'Sem Jogador 2, o drone joga sozinho',
  primeiroEntra: 'O primeiro controle a apertar A é o Jogador 1',
  aperteComecar: 'Jogador 1: aperte Menu para começar',
  tecladoEntrada: 'Teclado: Enter / U entram como Jogador 1 / 2  •  Backspace / O saem  •  Esc começa',
  // Chefão
  chefeChegou: 'CHEFÃO: {nome}',
  prepareChefe: 'Prepare-se: CHEFÃO!',
  // Habilidades do tanque
  especialPronto: 'ESPECIAL PRONTO (Y)',
  especialPorcento: 'ESPECIAL {n}%',
  especialCarregar: 'Especial (Y): cause dano para carregar',
  // Dica mostrada uma vez só, na primeira partida (fica marcada como vista no progresso salvo).
  dicaEspecial: [
    'DICA: barra dourada = ESPECIAL (Y)',
    'Ela enche com o dano que tanque e drone causam.',
    'Cheia: aperte Y para chamar o helicóptero.'
  ],
  // Progresso salvo
  progressoNaoSalvo: 'Progresso não será salvo',
  pausado: 'PAUSA',
  continuar: 'Aperte Menu para continuar',
  // Menu de pausa
  menuContinuar: 'Continuar',
  menuMusica: 'Volume da música',
  menuEfeitos: 'Volume dos efeitos',
  menuLobby: 'Voltar ao lobby',
  menuDesligado: 'desligado',
  ajudaMenu: 'Direcional: escolher  •  ◀ ▶: volume  •  A: confirmar (no volume: liga/desliga)  •  Menu: continuar',
  somDesativado: 'Som desativado',
  fimDeJogo: 'FIM DE JOGO',
  vitoria: 'VITÓRIA!',
  jogarNovamente: 'Aperte A para jogar de novo',
  resumo: 'Onda {onda}  •  {pontos} pontos',
  onda: 'ONDA {n}',
  ondaDeTotal: 'Onda {n} de {total}',
  ondaSemFim: 'Onda {n} (sem fim)',
  restam: 'Restam {n}',
  ondaCompleta: 'Onda {n} completa!  +{bonus}',
  proximaOnda: 'Próxima onda em {n}',
  prepareSe: 'Prepare-se!',
  primeiraOnda: 'Primeira onda em {n}',
  pontos: '{n} pts',
  tanque: 'TANQUE',
  drone: 'DRONE',
  droneAuto: 'DRONE (auto)',
  desvirar: 'Segure Y para desvirar',
  desviraSozinho: 'desvira sozinho em {n}',
  telaCheia: 'Tela cheia',

  // Tela de ativação dos controles (aparece quando nenhum controle chega ao jogo).
  ativacaoTituloXbox: 'Ative os controles do jogo',
  ativacaoPassosXbox: [
    'Aperte View (o botão de dois quadradinhos) para tela cheia.',
    'Com a setinha, clique em "Ativar som" (aqui embaixo).',
    'Leve a setinha até o ícone de controle no canto superior direito, aperte A e escolha "Usar os controles do jogo".',
    'Aperte A.'
  ],
  ativacaoDicaXbox: 'O Edge esquece essa escolha: é preciso fazer isso toda vez que abrir o jogo.',
  ativacaoTituloPC: 'Nenhum controle detectado',
  ativacaoPassosPC: [
    'Conecte um controle (cabo ou Bluetooth).',
    'Aperte qualquer botão dele: o navegador só mostra o controle depois disso.'
  ],
  ativacaoEsperando: 'Esperando um controle…',
  botaoTeclado: 'Jogar com teclado/mouse',
  botaoSom: '🔊 Ativar som',
  somAtivado: '✓ Som ativado',
  somRecusado: 'Som ainda bloqueado — clique de novo',
  erroFichas: 'Erro nas fichas — veja a lista abaixo'
};

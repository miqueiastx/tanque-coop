// ============================================================================
// CONTROLES — quais botões e teclas disparam cada AÇÃO do jogo.
// ----------------------------------------------------------------------------
// O jogo nunca lê botões diretamente: ele lê ações (atirar, escudo...).
// Aqui é onde cada ação ganha seu botão de controle e suas teclas.
//
// Números dos botões no controle padrão (Xbox, "mapping: standard"):
//   0 = A   1 = B   2 = X   3 = Y   4 = LB  5 = RB  6 = LT  7 = RT
//   8 = View (dois quadrados)  9 = Menu (três linhas)
//   10 = clique analógico esq.  11 = clique analógico dir.
//   12 = direcional cima  13 = baixo  14 = esquerda  15 = direita
// Os eixos: 0/1 = analógico esquerdo X/Y, 2/3 = analógico direito X/Y.
// Para ver os números reais de um controle, abra teste-controle.html.
//
// Teclas usam o "code" do navegador: 'KeyA', 'Space', 'ArrowUp', 'Digit1'...
// ============================================================================
export default {
  zonaMorta: 0.2,          // analógico abaixo disto conta como parado (0 a 1)
  limiteGatilho: 0.3,      // quanto apertar LT/RT para contar como apertado (0 a 1)
  velocidadeMiraTeclado: 90, // graus por segundo que a mira gira no teclado

  // Botões do controle para cada ação (pode ter mais de um botão por ação).
  botoes: {
    atirar: [7],           // RT (até a v0.2.3 o RB também atirava; agora RB é habilidade)
    habilidadeLb: [4],     // LB (no tanque: habilidade "lb" da ficha do veículo)
    habilidadeRb: [5],     // RB (no tanque: habilidade "rb")
    especial: [3],         // Y (no tanque: especial; se capotado, Y só desvira)
    escudo: [0],           // A (no drone)
    conserto: [1],         // B (no drone)
    turbo: [2],            // X (no drone)
    desvirar: [3],         // Y (no tanque)
    pausa: [9],            // Menu
    confirmar: [0],        // A (menu de pausa, telas de fim)
    entrar: [0],           // A (tela de entrada: ocupa a vaga de jogador)
    sair: [1],             // B (tela de entrada: sai da vaga)
    telaCheia: [8],        // View
    moverEsquerda: [14],   // direcional (alternativa ao analógico)
    moverDireita: [15],
    // Menu de pausa: direcional escolhe a opção e muda o volume.
    menuCima: [12], menuBaixo: [13], menuEsquerda: [14], menuDireita: [15]
  },

  // Eixos do controle.
  eixos: { esquerdoX: 0, esquerdoY: 1, direitoX: 2, direitoY: 3 },

  // MODO SOLO (partida sem Jogador 2): com true, o Jogador 1 aciona as habilidades do
  // drone no PRÓPRIO controle, com os mesmos botões de "botoes" acima (A = escudo,
  // B = conserto, X = turbo; teclado: Z, X, C — ver teclado.jogador1). Custos,
  // recargas e energia são os do drone. O drone continua automático para seguir,
  // mirar e atirar, mas NÃO usa escudo/conserto/turbo sozinho.
  // Com false, volta ao jeito antigo: o drone automático liga o escudo sozinho.
  // Com 2 jogadores nada muda: as habilidades ficam com o Jogador 2.
  soloHabilidadesNoJogador1: true,
  rotuloSolo: 'J1',        // aparece em cada botão do painel do drone no modo solo

  // Letra mostrada na tela ao lado de cada habilidade. v0.53.0: o jogo troca estas pelas do jogador (src/game/botoes.js).
  rotulos: { escudo: 'A', conserto: 'B', turbo: 'X', desvirar: 'Y', lb: 'LB', rb: 'RB', especial: 'Y', atirar: 'RT' },
  coresRotulos: { A: '#4caf50', B: '#e53935', X: '#1e88e5', Y: '#fdd835', LB: '#cfd8dc', RB: '#cfd8dc', LT: '#cfd8dc', RT: '#cfd8dc' },

  // Teclado (para testar no PC).
  teclado: {
    jogador1: {
      moverEsquerda: ['KeyA'], moverDireita: ['KeyD'],
      subir: ['KeyW'], descer: ['KeyS'],   // só quem voa (Pelicano, v0.54.0); no controle, o analógico esquerdo
      mirarCima: ['ArrowUp'], mirarBaixo: ['ArrowDown'],
      mirarEsquerda: ['ArrowLeft'], mirarDireita: ['ArrowRight'],
      atirar: ['Space'], desvirar: ['KeyR'],
      habilidadeLb: ['KeyQ'], habilidadeRb: ['KeyE'],
      especial: ['KeyR'],  // igual ao Y: capotado, R desvira; em pé, R chama o especial
      // Modo solo: habilidades do drone no teclado do Jogador 1 (A/B/X do controle).
      escudo: ['KeyZ'], conserto: ['KeyX'], turbo: ['KeyC'],
      entrar: ['Enter'],   // tela de entrada: o teclado entra como Jogador 1
      sair: ['Backspace']  // tela de entrada: sai da vaga do Jogador 1
    },
    jogador2: {
      mirarCima: ['KeyI'], mirarBaixo: ['KeyK'],
      mirarEsquerda: ['KeyJ'], mirarDireita: ['KeyL'],
      atirar: ['KeyU'],
      escudo: ['Digit1', 'Numpad1'], conserto: ['Digit2', 'Numpad2'], turbo: ['Digit3', 'Numpad3'],
      entrar: ['KeyU'],    // tela de entrada: o teclado entra como Jogador 2
      sair: ['KeyO']       // tela de entrada: sai da vaga do Jogador 2
    },
    // Valem para os dois jogadores. Na tela de entrada, 'pausa' (Esc ou P) começa
    // a partida quando o Jogador 1 é o teclado (equivale ao botão Menu).
    gerais: {
      pausa: ['Escape', 'KeyP'], confirmar: ['Enter', 'Space'], telaCheia: ['KeyF'],
      menuCima: ['ArrowUp', 'KeyW'], menuBaixo: ['ArrowDown', 'KeyS'],
      menuEsquerda: ['ArrowLeft'], menuDireita: ['ArrowRight']
    }
  },

  // Segundos sem tocar nas teclas do Jogador 2 até o drone voltar ao automático
  // (quando não há segundo controle).
  tempoTecladoJogador2: 15
};

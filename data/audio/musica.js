// ============================================================================
// ÁUDIO — MÚSICA POR AMBIENTE (gerada por código enquanto o jogo roda)
// ----------------------------------------------------------------------------
// Faixas: "menu" toca na tela de entrada, menu principal, mapa de fases,
// opções (e na futura garagem) sem reiniciar ao trocar de tela. Cada fase tem a
// sua faixa, escolhida no campo "musica" da ficha da fase (data/fases/).
// Ao entrar numa fase, a faixa do menu desce e a da fase sobe (troca.tempo).
//
// Como uma faixa funciona:
//   - A música anda em semicolcheias (16 passos por compasso de 4 tempos).
//   - Cada compasso usa um acorde da "progressao" (graus da escala).
//   - "camadas" são partes da música (bateria, baixo, melodia...). Cada uma
//     tem um instrumento e um padrão de 16 (ou 32) caracteres:
//        'X' = nota forte   'x' = nota fraca   '.' = silêncio
//     notas = qual nota do acorde em cada toque, em ordem (0 = fundamental,
//     1 = terça, 2 = quinta, 3 = fundamental uma oitava acima, 4 = terça acima...).
//     oitava: sobe/desce a camada em oitavas. passos: duração da nota (semicolcheias).
//     acorde: true = toca o acorde inteiro (tonsAcorde notas, padrão 3).
//     volume (opcional): volume próprio da camada (0 a 1).
//   - "niveis" dizem o volume de cada camada em cada situação do jogo.
//     O jogo escolhe o nível; as camadas sobem/descem suavemente.
//
// Níveis (escolhidos pelo jogo):
//   calmo   -> menus e entre ondas        combate -> onda em andamento
//   tenso   -> última onda ou vida baixa  chefe   -> luta contra um chefão
//   pausa   -> menu de pausa              fim     -> vitória e fim de jogo
// A faixa do menu só precisa de "calmo"; as das fases, de todos.
//
// COMO CRIAR UMA FAIXA NOVA
//   1. Copie uma faixa de "faixas" abaixo com um nome novo (ex.: 'deserto2').
//   2. Troque bpm, tonica, escala e progressao (o "clima"); depois os padrões
//      das camadas e os volumes dos níveis.
//   3. Instrumentos: use os de "comum.instrumentos" ou crie novos dentro da
//      faixa (bloco "instrumentos" dela; mesmo formato).
//   4. Na ficha da fase (data/fases/fase-N.js) ponha musica: 'deserto2'.
//   O jogo confere tudo ao abrir: camada sem instrumento, nível faltando etc.
//   Limite: até 22 vozes de música juntas (volumes.js, maxVozesMusica); cada
//   camada de instrumento é uma voz, e um acorde de 3 notas usa 3. Notas além
//   do limite são puladas (não trava, mas some um pedaço).
// ============================================================================

// Instrumentos: mesmas camadas dos efeitos (data/audio/efeitos.js), mas com
// "tom" em vez de "freq": tom 1 = a nota tocada, 2 = uma oitava acima,
// 0.5 = uma oitava abaixo. forma 'sustentada' = segura a nota pelo tempo do padrão.
const instrumentos = {
  pad: { camadas: [
    { tipo: 'onda', onda: 'sawtooth', tom: 1, volume: 0.13, forma: 'sustentada', ataque: 0.5, soltar: 0.8,
      filtro: { tipo: 'lowpass', freq: 1300, q: 0.7 } }
  ] },
  baixo: { camadas: [
    { tipo: 'onda', onda: 'square', tom: 1, volume: 0.3, forma: 'sustentada', ataque: 0.005, soltar: 0.06,
      filtro: { tipo: 'lowpass', freq: 520, q: 2 } },
    { tipo: 'onda', onda: 'sine', tom: 0.5, volume: 0.4, forma: 'sustentada', ataque: 0.005, soltar: 0.06 }
  ] },
  tensao: { camadas: [
    { tipo: 'onda', onda: 'square', tom: 1, volume: 0.25, ataque: 0.003, duracao: 0.09,
      filtro: { tipo: 'bandpass', freq: 1500, q: 3 } }
  ] },
  bumbo: { camadas: [
    { tipo: 'onda', onda: 'sine', freq: 150, freqFinal: 42, tempoVarredura: 0.12, volume: 0.9, ataque: 0.002, duracao: 0.25 }
  ] },
  caixa: { camadas: [
    { tipo: 'ruido', volume: 0.45, ataque: 0.002, duracao: 0.14, filtro: { tipo: 'bandpass', freq: 1900, q: 0.8 } },
    { tipo: 'onda', onda: 'triangle', freq: 230, freqFinal: 170, volume: 0.3, ataque: 0.002, duracao: 0.07 }
  ] },
  chimbal: { camadas: [
    { tipo: 'ruido', volume: 0.22, ataque: 0.001, duracao: 0.035, filtro: { tipo: 'highpass', freq: 7500 } }
  ] },
  chocalho: { camadas: [   // chocalho/ganzá: chiado curto e macio
    { tipo: 'ruido', volume: 0.16, ataque: 0.01, duracao: 0.05, filtro: { tipo: 'bandpass', freq: 5200, q: 1.2 } }
  ] },
  violao: { camadas: [     // corda dedilhada: ataque seco, cai rápido
    { tipo: 'onda', onda: 'triangle', tom: 1, volume: 0.3, ataque: 0.002, duracao: 0.32 },
    { tipo: 'onda', onda: 'sawtooth', tom: 2, volume: 0.05, ataque: 0.002, duracao: 0.08,
      filtro: { tipo: 'lowpass', freq: 2600 } }
  ] },
  flauta: { camadas: [     // melodia doce (sopro)
    { tipo: 'onda', onda: 'sine', tom: 1, volume: 0.24, forma: 'sustentada', ataque: 0.04, soltar: 0.12 },
    { tipo: 'ruido', volume: 0.03, ataque: 0.02, duracao: 0.06, filtro: { tipo: 'bandpass', freq: 2400, q: 2 } }
  ] },
  sino: { camadas: [       // sino/celesta: brilhante, cai devagar (gelo)
    { tipo: 'onda', onda: 'sine', tom: 2, volume: 0.18, ataque: 0.002, duracao: 0.9 },
    { tipo: 'onda', onda: 'sine', tom: 5.4, volume: 0.04, ataque: 0.002, duracao: 0.3 }
  ] },
  tambor: { camadas: [     // tambor grande (épico)
    { tipo: 'onda', onda: 'sine', freq: 110, freqFinal: 48, tempoVarredura: 0.25, volume: 0.95, ataque: 0.003, duracao: 0.5 },
    { tipo: 'ruido', volume: 0.12, ataque: 0.002, duracao: 0.06, filtro: { tipo: 'lowpass', freq: 900 } }
  ] }
};

export default {
  faixaMenu: 'menu',        // faixa das telas fora da partida
  faixaInicial: 'menu',     // faixa ao liberar o som

  // Troca de faixa (menu <-> fase): segundos para uma descer e a outra subir.
  troca: { tempo: 1.6 },

  // Valores comuns a todas as faixas (cada faixa pode trocar qualquer um).
  comum: {
    passosPorCompasso: 16,
    // Regras de transição entre níveis.
    transicao: {
      tempo: 2.5,             // segundos para uma camada entrar/sair (sem cortes secos)
      esperarCompasso: true,  // começa a mudança no início do próximo compasso
      tempoMinimoNivel: 3     // segundos mínimos num nível (evita ficar trocando com a vida oscilando)
    },
    // Agendamento das notas (técnico: só mexa se a música "engasgar").
    antecedencia: 0.15,       // segundos de notas agendadas à frente
    intervaloAgendamento: 0.025,
    instrumentos,
    niveis: {}
  },

  faixas: {
    // ------------------------------------------------------------ MENU
    // Tranquila e amigável, em ré maior: dedilhado, baixo leve e flauta.
    menu: {
      bpm: 96,
      tonica: 62,                       // ré 4
      escala: [0, 2, 4, 5, 7, 9, 11],   // maior
      progressao: [0, 5, 3, 4],         // Ré, Si menor, Sol, Lá
      camadas: {
        pad:      { instrumento: 'pad',      padrao: 'X...............', acorde: true, passos: 16, oitava: -1 },
        baixo:    { instrumento: 'baixo',    padrao: 'X.......x.....x.', notas: [0, 2, 0], oitava: -2, passos: 5 },
        dedilho:  { instrumento: 'violao',   padrao: 'X.x.x.x.X.x.x.x.', notas: [0, 2, 3, 2, 1, 2, 3, 2] },
        flauta:   { instrumento: 'flauta',   padrao: 'X.....x.X.......x...x.X.....x...', notas: [3, 4, 2, 3, 1, 2, 0], oitava: 1, passos: 4 },
        chocalho: { instrumento: 'chocalho', padrao: '..x...x...x...x.' },
        bumbo:    { instrumento: 'bumbo',    padrao: 'X.......X.......', volume: 0.6 }
      },
      niveis: {
        calmo: { filtro: 5000, volumes: { pad: 0.6, baixo: 0.6, dedilho: 0.5, flauta: 0.45, chocalho: 0.5, bumbo: 0.45 } },
        pausa: { filtro: 900, imediato: true, volumes: { pad: 0.5, dedilho: 0.3 } },
        fim:   { filtro: 1500, imediato: true, volumes: { pad: 0.4 } }
      }
    },

    // ------------------------------------------------------------ FASE 1
    // Campos Ondulados: alegre e rural, sol maior, baixo "bum-tchá" de festa
    // do interior, violão no contratempo, flauta na melodia.
    campos: {
      bpm: 132,
      tonica: 55,                       // sol 3
      escala: [0, 2, 4, 5, 7, 9, 11],   // maior
      progressao: [0, 3, 0, 4],         // Sol, Dó, Sol, Ré
      camadas: {
        pad:          { instrumento: 'pad',      padrao: 'X...............', acorde: true, passos: 16 },
        baixoCalmo:   { instrumento: 'baixo',    padrao: 'X.......x.......', notas: [0, 2], oitava: -1, passos: 6 },
        baixoBumTcha: { instrumento: 'baixo',    padrao: 'X...x...X...x...', notas: [0, 2, 0, 2], oitava: -1, passos: 2 },
        baixoCorre:   { instrumento: 'baixo',    padrao: 'X.x.X.x.X.x.X.xx', notas: [0, 1, 2, 1, 0, 1, 2, 3], oitava: -1, passos: 1 },
        tcha:         { instrumento: 'violao',   padrao: '....X.......X...', acorde: true },
        tchaRapido:   { instrumento: 'violao',   padrao: '..x...x...x...x.', acorde: true },
        dedilho:      { instrumento: 'violao',   padrao: 'x...x...x...x...', notas: [0, 1, 2, 1], oitava: 1 },
        flauta:       { instrumento: 'flauta',   padrao: 'X.x.X...X.x.X...X.x.X.x.X.......', notas: [2, 3, 4, 3, 2, 1, 2, 3, 2, 1, 0], oitava: 1, passos: 2 },
        flautaChefe:  { instrumento: 'flauta',   padrao: 'X.X.X.X.XxXxX...', notas: [3, 4, 5, 4, 3, 2, 3, 4], oitava: 1, passos: 1 },
        bumbo:        { instrumento: 'bumbo',    padrao: 'X.......X.......' },
        bumboChefe:   { instrumento: 'bumbo',    padrao: 'X...X...X...X.x.' },
        caixa:        { instrumento: 'caixa',    padrao: '....X.......X...' },
        caixaChefe:   { instrumento: 'caixa',    padrao: '....X.......X.xx' },
        chocalho:     { instrumento: 'chocalho', padrao: 'x.X.x.X.x.X.x.X.' },
        tensao:       { instrumento: 'tensao',   padrao: '..x..x..x..x.xX.', notas: [3, 2, 3, 4], oitava: 1 }
      },
      niveis: {
        calmo:   { filtro: 3500, volumes: { pad: 0.5, baixoCalmo: 0.6, dedilho: 0.45, chocalho: 0.35 } },
        combate: { filtro: 10000, volumes: { pad: 0.3, baixoBumTcha: 0.8, tcha: 0.55, flauta: 0.5, bumbo: 0.85, caixa: 0.6, chocalho: 0.55 } },
        tenso:   { filtro: 12000, volumes: { pad: 0.3, baixoCorre: 0.8, tchaRapido: 0.5, flauta: 0.45, bumboChefe: 0.9, caixa: 0.7, chocalho: 0.6, tensao: 0.3 } },
        chefe:   { filtro: 14000, volumes: { baixoCorre: 0.85, tchaRapido: 0.55, flautaChefe: 0.5, bumboChefe: 1, caixaChefe: 0.8, chocalho: 0.6, tensao: 0.4 } },
        pausa:   { filtro: 800, imediato: true, volumes: { pad: 0.5, baixoCalmo: 0.4 } },
        fim:     { filtro: 1200, imediato: true, volumes: { pad: 0.35 } }
      }
    },

    // ------------------------------------------------------------ FASE 2
    // Cânion Dourado: faroeste/deserto. Lá menor harmônico (o Mi maior dá o
    // sabor espanhol), baixo "galopando", corda estalada e assobio solitário.
    canion: {
      bpm: 108,
      tonica: 57,                         // lá 3
      escala: [0, 2, 3, 5, 7, 8, 11],     // menor harmônica
      progressao: [0, 5, 3, 4],           // Lá menor, Fá, Ré menor, Mi maior
      instrumentos: {
        corda: { camadas: [               // corda metálica estalada (twang)
          { tipo: 'onda', onda: 'sawtooth', tom: 1, volume: 0.22, ataque: 0.002, duracao: 0.4,
            filtro: { tipo: 'bandpass', freq: 1400, freqFinal: 700, q: 2.5 } }
        ] },
        assobio: { camadas: [             // assobio (seno puro e agudo)
          { tipo: 'onda', onda: 'sine', tom: 2, volume: 0.2, forma: 'sustentada', ataque: 0.08, soltar: 0.25 }
        ] },
        castanhola: { camadas: [
          { tipo: 'ruido', volume: 0.22, ataque: 0.001, duracao: 0.03, filtro: { tipo: 'bandpass', freq: 3200, q: 3 } }
        ] }
      },
      camadas: {
        pad:            { instrumento: 'pad',        padrao: 'X...............', acorde: true, passos: 16, oitava: -1 },
        baixoCalmo:     { instrumento: 'baixo',      padrao: 'X.......X.......', notas: [0, 2], oitava: -1, passos: 6 },
        galope:         { instrumento: 'baixo',      padrao: 'X..xX..xX..xX..x', notas: [0, 0, 2, 0], oitava: -1, passos: 1 },
        galopeChefe:    { instrumento: 'baixo',      padrao: 'XxxXXxxXXxxXXxXx', notas: [0, 0, 2, 0], oitava: -1, passos: 1 },
        corda:          { instrumento: 'corda',      padrao: 'X..x..x.X..x..x.', notas: [0, 2, 3, 2] },
        cordaRapida:    { instrumento: 'corda',      padrao: 'XxxXxxXxXxxXxxXx', notas: [0, 1, 2, 3, 2, 1] },
        assobio:        { instrumento: 'assobio',    padrao: 'X.............x.X.......x.......', notas: [2, 3, 1, 0], oitava: 1, passos: 10 },
        assobioCombate: { instrumento: 'assobio',    padrao: 'X.....x.X...x...X.....x.X.......', notas: [3, 2, 1, 2, 3, 4, 3, 2], oitava: 1, passos: 4 },
        castanhola:     { instrumento: 'castanhola', padrao: 'x.x.X.x.x.x.X.xx' },
        tambor:         { instrumento: 'bumbo',      padrao: 'X.....x.X.......' },
        tamborChefe:    { instrumento: 'tambor',     padrao: 'X..xX...X..xX.x.' },
        caixa:          { instrumento: 'caixa',      padrao: '....X.......X...' },
        tensao:         { instrumento: 'tensao',     padrao: 'X.x.X.x.X.x.X.x.', notas: [3, 4], oitava: 1 }
      },
      niveis: {
        calmo:   { filtro: 3000, volumes: { pad: 0.5, baixoCalmo: 0.55, corda: 0.35, assobio: 0.45 } },
        combate: { filtro: 9000, volumes: { pad: 0.3, galope: 0.8, corda: 0.5, assobioCombate: 0.45, castanhola: 0.45, tambor: 0.85, caixa: 0.55 } },
        tenso:   { filtro: 12000, volumes: { pad: 0.3, galope: 0.85, cordaRapida: 0.45, assobioCombate: 0.4, castanhola: 0.55, tamborChefe: 0.9, caixa: 0.65, tensao: 0.25 } },
        chefe:   { filtro: 14000, volumes: { galopeChefe: 0.85, cordaRapida: 0.5, assobioCombate: 0.45, castanhola: 0.55, tamborChefe: 1, caixa: 0.75, tensao: 0.4 } },
        pausa:   { filtro: 800, imediato: true, volumes: { pad: 0.5, baixoCalmo: 0.4 } },
        fim:     { filtro: 1200, imediato: true, volumes: { pad: 0.35 } }
      }
    },

    // ------------------------------------------------------------ FASE 3
    // Picos Gelados: fria e épica. Ré menor, cordas largas, sinos de gelo e
    // tambores grandes que crescem até o chefe.
    picos: {
      bpm: 96,
      tonica: 50,                         // ré 3
      escala: [0, 2, 3, 5, 7, 8, 10],     // menor natural
      progressao: [0, 5, 2, 6],           // Ré menor, Si bemol, Fá, Dó
      instrumentos: {
        cordas: { camadas: [              // naipe de cordas (entrada lenta)
          { tipo: 'onda', onda: 'sawtooth', tom: 1, volume: 0.1, forma: 'sustentada', ataque: 0.9, soltar: 1.2,
            filtro: { tipo: 'lowpass', freq: 1800, q: 0.6 } }
        ] },
        metais: { camadas: [              // metais curtos e fortes (épico)
          { tipo: 'onda', onda: 'sawtooth', tom: 1, volume: 0.18, forma: 'sustentada', ataque: 0.03, soltar: 0.15,
            filtro: { tipo: 'lowpass', freq: 1500, q: 1.5 } }
        ] }
      },
      camadas: {
        cordas:      { instrumento: 'cordas',  padrao: 'X...............', acorde: true, passos: 16 },
        baixoLongo:  { instrumento: 'baixo',   padrao: 'X...............', notas: [0], oitava: -1, passos: 15 },
        baixoMarcha: { instrumento: 'baixo',   padrao: 'X..xX..xX..xX.x.', notas: [0, 0, 0, 2], oitava: -1, passos: 1 },
        sino:        { instrumento: 'sino',    padrao: 'x.....x.....x...', notas: [3, 2, 4, 1, 3, 2], oitava: 1 },
        sinoRapido:  { instrumento: 'sino',    padrao: 'x.x.x.x.x.x.x.x.', notas: [0, 1, 2, 3, 4, 3, 2, 1], oitava: 1 },
        metais:      { instrumento: 'metais',  padrao: 'X.....X.....X.X.', notas: [0, 2, 3, 2], passos: 3 },
        metaisChefe: { instrumento: 'metais',  padrao: 'X..X..X.X..X..XX', notas: [0, 2, 3, 4, 3, 2], passos: 2 },
        tambor:      { instrumento: 'tambor',  padrao: 'X.......X.......' },
        tamborEpico: { instrumento: 'tambor',  padrao: 'X.....X.X...X...' },
        tamborChefe: { instrumento: 'tambor',  padrao: 'X..XX.X.X..XX.XX' },
        caixa:       { instrumento: 'caixa',   padrao: '....X.......X...' },
        chimbal:     { instrumento: 'chimbal', padrao: 'x.x.x.x.x.x.x.x.' },
        tensao:      { instrumento: 'tensao',  padrao: '..x..x..x..x.xX.', notas: [3, 2, 3, 4], oitava: 1 }
      },
      niveis: {
        calmo:   { filtro: 2600, volumes: { cordas: 0.7, baixoLongo: 0.6, sino: 0.45 } },
        combate: { filtro: 8000, volumes: { cordas: 0.5, baixoMarcha: 0.75, sino: 0.35, metais: 0.45, tambor: 0.9, caixa: 0.5, chimbal: 0.35 } },
        tenso:   { filtro: 11000, volumes: { cordas: 0.5, baixoMarcha: 0.8, sinoRapido: 0.3, metais: 0.5, tamborEpico: 0.95, caixa: 0.6, chimbal: 0.4, tensao: 0.3 } },
        chefe:   { filtro: 14000, volumes: { cordas: 0.45, baixoMarcha: 0.85, sinoRapido: 0.3, metaisChefe: 0.55, tamborChefe: 1, caixa: 0.7, chimbal: 0.45, tensao: 0.35 } },
        pausa:   { filtro: 700, imediato: true, volumes: { cordas: 0.5, baixoLongo: 0.4 } },
        fim:     { filtro: 1100, imediato: true, volumes: { cordas: 0.4 } }
      }
    }
  }
};

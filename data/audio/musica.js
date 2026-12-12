// ============================================================================
// ÁUDIO — MÚSICA ADAPTATIVA (gerada por código enquanto o jogo roda)
// ----------------------------------------------------------------------------
// Como funciona:
//   - A música anda em semicolcheias (16 passos por compasso de 4 tempos).
//   - Cada compasso usa um acorde da "progressao" (graus da escala).
//   - "camadas" são partes da música (bateria, baixo, arpejo...). Cada uma
//     tem um instrumento e um padrão de 16 (ou 32) caracteres:
//        'X' = nota forte   'x' = nota fraca   '.' = silêncio
//   - "niveis" dizem o volume de cada camada em cada situação do jogo.
//     O jogo escolhe o nível; as camadas sobem/descem suavemente.
//
// Situações (nível escolhido pelo jogo):
//   calmo   -> tela inicial e entre ondas
//   combate -> onda em andamento
//   tenso   -> última onda ou vida baixa
//   chefe   -> luta contra um chefão (o mais intenso)
//   pausa   -> menu de pausa
//   fim     -> telas de vitória e fim de jogo (deixa espaço para a fanfarra)
// ============================================================================
export default {
  bpm: 120,                 // andamento: batidas por minuto
  passosPorCompasso: 16,
  tonica: 57,               // nota base em MIDI (57 = lá 3). 60 = dó 4; cada +1 = meio tom
  escala: [0, 2, 3, 5, 7, 8, 10], // menor natural (lá menor). Maior seria [0, 2, 4, 5, 7, 9, 11]
  progressao: [0, 5, 2, 6], // graus da escala, um por compasso: Lá menor, Fá, Dó, Sol

  // Regras de transição entre níveis.
  transicao: {
    tempo: 2.5,             // segundos para uma camada entrar/sair (sem cortes secos)
    esperarCompasso: true,  // começa a mudança no início do próximo compasso
    tempoMinimoNivel: 3     // segundos mínimos num nível (evita ficar trocando com a vida oscilando)
  },

  // Agendamento das notas (técnico: só mexa se a música "engasgar").
  antecedencia: 0.15,       // segundos de notas agendadas à frente
  intervaloAgendamento: 0.025,

  // Instrumentos: mesmas camadas dos efeitos (data/audio/efeitos.js), mas com
  // "tom" em vez de "freq": tom 1 = a nota tocada, 2 = uma oitava acima,
  // 0.5 = uma oitava abaixo. forma 'sustentada' = segura a nota pelo tempo do padrão.
  instrumentos: {
    pad: { camadas: [
      { tipo: 'onda', onda: 'sawtooth', tom: 1, volume: 0.1, forma: 'sustentada', ataque: 0.5, soltar: 0.8,
        filtro: { tipo: 'lowpass', freq: 1300, q: 0.7 } },
      { tipo: 'onda', onda: 'sawtooth', tom: 1.006, volume: 0.1, forma: 'sustentada', ataque: 0.5, soltar: 0.8,
        filtro: { tipo: 'lowpass', freq: 1300, q: 0.7 } }
    ] },
    baixo: { camadas: [
      { tipo: 'onda', onda: 'square', tom: 1, volume: 0.3, forma: 'sustentada', ataque: 0.005, soltar: 0.06,
        filtro: { tipo: 'lowpass', freq: 520, q: 2 } },
      { tipo: 'onda', onda: 'sine', tom: 0.5, volume: 0.4, forma: 'sustentada', ataque: 0.005, soltar: 0.06 }
    ] },
    arpejo: { camadas: [
      { tipo: 'onda', onda: 'triangle', tom: 1, volume: 0.35, ataque: 0.003, duracao: 0.18 },
      { tipo: 'onda', onda: 'square', tom: 2, volume: 0.06, ataque: 0.003, duracao: 0.1,
        filtro: { tipo: 'lowpass', freq: 3000 } }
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
    ] }
  },

  // Camadas da música. notas = qual nota do acorde em cada toque, em ordem
  // (0 = fundamental, 1 = terça, 2 = quinta, 3 = fundamental uma oitava acima).
  // oitava: sobe/desce a camada em oitavas. passos: duração da nota (em semicolcheias).
  camadas: {
    pad:           { instrumento: 'pad',    padrao: 'X...............', acorde: true, passos: 16 },
    baixoCalmo:    { instrumento: 'baixo',  padrao: 'X.......x.......', notas: [0], oitava: -1, passos: 7 },
    baixoCombate:  { instrumento: 'baixo',  padrao: 'X.x.X.x.X.x.X.xx', notas: [0, 0, 2, 0], oitava: -1, passos: 1 },
    arpejoCalmo:   { instrumento: 'arpejo', padrao: 'x...x...x...x...', notas: [0, 1, 2, 1], oitava: 1 },
    arpejoCombate: { instrumento: 'arpejo', padrao: 'XxxxXxxxXxxxXxxx', notas: [0, 1, 2, 3, 2, 1], oitava: 1 },
    bumbo:         { instrumento: 'bumbo',  padrao: 'X...X...X...X...' },
    bumboTenso:    { instrumento: 'bumbo',  padrao: 'X...X...X.x.X..x' },
    caixa:         { instrumento: 'caixa',  padrao: '....X.......X...' },
    chimbal:       { instrumento: 'chimbal', padrao: 'x.X.x.X.x.X.x.X.' },
    chimbal16:     { instrumento: 'chimbal', padrao: 'xxXxxxXxxxXxxxXx' },
    tensao:        { instrumento: 'tensao', padrao: '..x..x..x..x.xX.', notas: [3, 2, 3, 4], oitava: 1 },
    // Só no nível "chefe":
    bumboChefe:    { instrumento: 'bumbo',  padrao: 'X.x.X.x.X.x.XxXx' },
    caixaChefe:    { instrumento: 'caixa',  padrao: '....X.......X.xx' },
    baixoChefe:    { instrumento: 'baixo',  padrao: 'XxXxXxXxXxXxXxXx', notas: [0, 0, 0, 1], oitava: -1, passos: 1 },
    alarmeChefe:   { instrumento: 'tensao', padrao: 'X.x.X.x.X.x.X.x.', notas: [3, 4], oitava: 1 }
  },

  // Volume de cada camada (0 a 1) em cada nível; camada fora da lista = muda.
  // filtro: brilho geral em Hz (baixo = abafado, alto = aberto).
  // imediato: troca rápido, sem esperar compasso (pausa e telas finais).
  niveis: {
    calmo:   { filtro: 1800, volumes: { pad: 0.8, baixoCalmo: 0.7, arpejoCalmo: 0.45 } },
    combate: { filtro: 9000, volumes: { pad: 0.45, baixoCombate: 0.8, arpejoCombate: 0.45, bumbo: 0.9, caixa: 0.7, chimbal: 0.5 } },
    tenso:   { filtro: 12000, volumes: { pad: 0.4, baixoCombate: 0.85, arpejoCombate: 0.4, bumboTenso: 0.95, caixa: 0.75, chimbal16: 0.5, tensao: 0.35 } },
    chefe:   { filtro: 14000, volumes: { pad: 0.35, baixoChefe: 0.8, arpejoCombate: 0.35, bumboChefe: 1, caixaChefe: 0.8, chimbal16: 0.55, alarmeChefe: 0.4 } },
    pausa:   { filtro: 700, imediato: true, volumes: { pad: 0.5, baixoCalmo: 0.4 } },
    fim:     { filtro: 1000, imediato: true, volumes: { pad: 0.35 } }
  }
};

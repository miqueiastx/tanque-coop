// ============================================================================
// ÁUDIO — EFEITOS SONOROS (todos gerados por código, sem arquivos de áudio)
// ----------------------------------------------------------------------------
// Cada efeito tem um id (o nome antes dos dois-pontos). As fichas de armas,
// veículos e do drone apontam para esses ids (ex.: sons: { tiro: 'canhao_pesado' }).
//
// Um efeito é feito de CAMADAS que tocam juntas. Cada camada é:
//   tipo: 'onda'  -> um tom (onda: 'sine' suave, 'triangle' doce,
//                    'square' de videogame, 'sawtooth' rasgado)
//         'ruido' -> chiado (base de explosões, tiros, vento)
//   freq: altura em Hz (100 grave, 440 = lá, 2000 agudo)
//   freqFinal: se existir, a altura desliza até ela (tiro "piuu", explosão caindo)
//   volume: 0 a 1
//   atraso: segundos até esta camada começar (para fazer notas em sequência)
//   ataque: segundos para chegar no volume máximo (0.002 = estalo; 0.2 = macio)
//   duracao: segundos que o som leva para sumir depois do ataque
//   filtro: { tipo, freq, freqFinal, q } deixa o som mais abafado ('lowpass'),
//           mais fino ('highpass') ou só numa faixa ('bandpass'). q alto = mais ressonante.
//
// Regras do efeito inteiro:
//   volume: volume geral do efeito (0 a 1)
//   variacao: { tom: semitons, volume: fração } -> cada repetição soa um pouco
//             diferente (evita o som "metralhadora de cópias iguais")
//   intervaloMinimo: segundos mínimos entre duas repetições
//   maxSimultaneos: quantas cópias podem soar juntas
//   prioridade: 1 (pode ser cortado primeiro) a 3 (importante) quando faltam vozes
//
// Desempenho: quando o som é liberado, o jogo calcula cada efeito UMA vez e
// guarda o resultado. Depois, tocar custa o mesmo com 1 ou 6 camadas (1 voz por
// efeito). Camadas demais só deixam essa preparação inicial um pouco mais lenta.
// ============================================================================
export default {
  // ---------------------------------------------------------------- tiros
  canhao_pesado: {           // tiro do tanque do jogador: estouro grave e curto
    volume: 0.9, prioridade: 3, intervaloMinimo: 0.05, maxSimultaneos: 2,
    variacao: { tom: 1, volume: 0.08 },
    camadas: [
      { tipo: 'ruido', volume: 0.9, ataque: 0.002, duracao: 0.35, filtro: { tipo: 'lowpass', freq: 2600, freqFinal: 260, q: 0.8 } },
      { tipo: 'onda', onda: 'sine', freq: 120, freqFinal: 42, volume: 1, ataque: 0.002, duracao: 0.3 },
      { tipo: 'onda', onda: 'square', freq: 900, freqFinal: 300, volume: 0.15, ataque: 0.001, duracao: 0.04 }
    ]
  },
  canhao_inimigo: {          // tiro dos tanques inimigos: parecido, mais seco e mais baixo
    volume: 0.6, prioridade: 2, intervaloMinimo: 0.08, maxSimultaneos: 3,
    variacao: { tom: 2, volume: 0.1 },
    camadas: [
      { tipo: 'ruido', volume: 0.8, ataque: 0.002, duracao: 0.28, filtro: { tipo: 'lowpass', freq: 1800, freqFinal: 300, q: 1.2 } },
      { tipo: 'onda', onda: 'sine', freq: 150, freqFinal: 60, volume: 0.8, ataque: 0.002, duracao: 0.22 }
    ]
  },
  metralhadora_leve: {       // tiro do drone: cadência alta, então curto, baixo e variado
    // A arma atira a cada 0,12 s. intervaloMinimo 0.23 toca um tiro sim, um não:
    // descansa o ouvido e gasta metade da CPU. 0.11 tocaria todo tiro.
    volume: 0.3, prioridade: 1, intervaloMinimo: 0.23, maxSimultaneos: 2,
    variacao: { tom: 1.5, volume: 0.25 },
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 980, freqFinal: 420, volume: 0.45, ataque: 0.001, duracao: 0.05,
        filtro: { tipo: 'lowpass', freq: 3000 } },
      { tipo: 'ruido', volume: 0.6, ataque: 0.001, duracao: 0.035, filtro: { tipo: 'highpass', freq: 2500 } }
    ]
  },

  // ---------------------------------------------------------------- explosões
  impacto_bala: {            // bala do drone acertando: estalinho
    volume: 0.3, prioridade: 1, intervaloMinimo: 0.25, maxSimultaneos: 2,
    variacao: { tom: 3, volume: 0.2 },
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.001, duracao: 0.07, filtro: { tipo: 'bandpass', freq: 1400, q: 1.5 } }
    ]
  },
  explosao: {                // projétil de canhão explodindo (do jogador ou inimigo)
    volume: 0.85, prioridade: 2, intervaloMinimo: 0.03, maxSimultaneos: 5,
    variacao: { tom: 3, volume: 0.15 },
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.003, duracao: 0.75, filtro: { tipo: 'lowpass', freq: 1600, freqFinal: 140, q: 0.9 } },
      { tipo: 'onda', onda: 'sine', freq: 85, freqFinal: 32, volume: 0.9, ataque: 0.003, duracao: 0.55 }
    ]
  },
  explosao_inimigo: {        // inimigo destruído: maior, com "lata amassando" metálica
    volume: 0.95, prioridade: 3, intervaloMinimo: 0.05, maxSimultaneos: 3,
    variacao: { tom: 2, volume: 0.1 },
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.004, duracao: 1.1, filtro: { tipo: 'lowpass', freq: 2200, freqFinal: 110, q: 0.7 } },
      { tipo: 'onda', onda: 'sine', freq: 70, freqFinal: 28, volume: 1, ataque: 0.004, duracao: 0.8 },
      { tipo: 'onda', onda: 'square', freq: 240, freqFinal: 70, volume: 0.25, ataque: 0.002, duracao: 0.35,
        filtro: { tipo: 'bandpass', freq: 700, q: 4 } },
      { tipo: 'ruido', volume: 0.5, atraso: 0.12, ataque: 0.01, duracao: 0.5, filtro: { tipo: 'bandpass', freq: 3200, freqFinal: 900, q: 2 } }
    ]
  },
  explosao_jogador: {        // tanque do jogador destruído: a mais grave e longa
    volume: 1, prioridade: 3, maxSimultaneos: 1,
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.005, duracao: 1.7, filtro: { tipo: 'lowpass', freq: 1500, freqFinal: 70, q: 0.7 } },
      { tipo: 'onda', onda: 'sine', freq: 60, freqFinal: 22, volume: 1, ataque: 0.005, duracao: 1.3 },
      { tipo: 'onda', onda: 'sawtooth', freq: 180, freqFinal: 40, volume: 0.2, ataque: 0.01, duracao: 0.9,
        filtro: { tipo: 'lowpass', freq: 600 } }
    ]
  },

  // ---------------------------------------------------------------- tanque
  impacto_tanque: {          // tanque do jogador levando dano: "clang" metálico
    volume: 0.6, prioridade: 2, intervaloMinimo: 0.12, maxSimultaneos: 2,
    variacao: { tom: 1, volume: 0.1 },
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 520, volume: 0.6, ataque: 0.001, duracao: 0.28 },
      { tipo: 'onda', onda: 'triangle', freq: 787, volume: 0.4, ataque: 0.001, duracao: 0.2 },
      { tipo: 'ruido', volume: 0.7, ataque: 0.001, duracao: 0.06, filtro: { tipo: 'highpass', freq: 1500 } }
    ]
  },
  desvirar: {                // tanque desvirando: pulinho "boing" + baque
    volume: 0.7, prioridade: 2, intervaloMinimo: 0.3,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 190, freqFinal: 520, volume: 0.7, ataque: 0.005, duracao: 0.18 },
      { tipo: 'ruido', volume: 0.6, atraso: 0.15, ataque: 0.002, duracao: 0.2, filtro: { tipo: 'lowpass', freq: 500 } }
    ]
  },
  // ---- Netuno e filmes de Noronha (v0.58.0): gravações de verdade em assets/sons (as camadas são a reserva, se o arquivo não baixar)
  netuno_voo: { volume: 0.6, prioridade: 5, intervaloMinimo: 0.2, maxSimultaneos: 1, camadas: [{ tipo: 'ruido', volume: 0.4, ataque: 0.2, duracao: 3.2, filtro: { tipo: 'lowpass', freq: 700 } }] },
  netuno_vira: { volume: 0.7, prioridade: 5, intervaloMinimo: 0.2, maxSimultaneos: 1, camadas: [{ tipo: 'ruido', volume: 0.4, ataque: 0.2, duracao: 1.0, filtro: { tipo: 'lowpass', freq: 900 } }] },
  netuno_mergulho: { volume: 0.9, prioridade: 5, intervaloMinimo: 0.2, maxSimultaneos: 1, camadas: [{ tipo: 'ruido', volume: 0.4, ataque: 0.2, duracao: 1.2, filtro: { tipo: 'lowpass', freq: 1200 } }] },
  netuno_nada: { volume: 0.5, prioridade: 5, intervaloMinimo: 0.2, maxSimultaneos: 1, camadas: [{ tipo: 'ruido', volume: 0.4, ataque: 0.2, duracao: 6, filtro: { tipo: 'lowpass', freq: 300 } }] },
  vidro_racha: { volume: 0.8, prioridade: 5, intervaloMinimo: 0.2, maxSimultaneos: 1, camadas: [{ tipo: 'ruido', volume: 0.4, ataque: 0.2, duracao: 0.3, filtro: { tipo: 'lowpass', freq: 4000 } }] },
  agua_entra: { volume: 0.6, prioridade: 5, intervaloMinimo: 0.2, maxSimultaneos: 1, camadas: [{ tipo: 'ruido', volume: 0.4, ataque: 0.2, duracao: 4, filtro: { tipo: 'lowpass', freq: 1500 } }] },
  filme_onda: { volume: 0.6, prioridade: 5, intervaloMinimo: 0.2, maxSimultaneos: 1, camadas: [{ tipo: 'ruido', volume: 0.4, ataque: 0.2, duracao: 2, filtro: { tipo: 'lowpass', freq: 900 } }] },
  netuno_motor: {   // rotores no ar: contínuo, sobe um pouco com a velocidade e fica bem abaixo dos tiros
    continuo: true, volume: 0.35, suavidade: 0.2, atualizarCada: 0.1, entrar: 0.5, soltar: 0.25,
    volumeArquivo: { min: 0.3, max: 0.5 }, velocidadeArquivo: { min: 0.95, max: 1.12 },   // parado e na velocidade máxima
    camadas: [{ tipo: 'ruido', volumeMin: 0.05, volumeMax: 0.12, filtro: { tipo: 'lowpass', freqMin: 400, freqMax: 900, q: 0.8 } }]
  },
  netuno_motor_mar: {   // o mesmo na água
    continuo: true, volume: 0.35, suavidade: 0.2, atualizarCada: 0.1, entrar: 0.5, soltar: 0.25,
    volumeArquivo: { min: 0.35, max: 0.55 }, velocidadeArquivo: { min: 0.95, max: 1.12 },   // parado e na velocidade máxima
    camadas: [{ tipo: 'ruido', volumeMin: 0.05, volumeMax: 0.12, filtro: { tipo: 'lowpass', freqMin: 160, freqMax: 320, q: 0.8 } }]
  },

  motor_tanque: {            // SOM CONTÍNUO: acompanha a velocidade do tanque
    continuo: true,
    volume: 0.5,             // volume geral do motor
    suavidade: 0.12,         // segundos para o som acompanhar a velocidade
    atualizarCada: 0.1,      // segundos entre ajustes do som (menor = mais CPU)
    // Cada camada vai de ...Min (parado) a ...Max (velocidade máxima).
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freqMin: 38, freqMax: 92, volumeMin: 0.18, volumeMax: 0.32,
        filtro: { tipo: 'lowpass', freqMin: 220, freqMax: 800, q: 2 } },
      { tipo: 'onda', onda: 'square', freqMin: 19, freqMax: 46, volumeMin: 0.12, volumeMax: 0.2,
        filtro: { tipo: 'lowpass', freqMin: 160, freqMax: 420, q: 1 } },
      { tipo: 'ruido', volumeMin: 0.02, volumeMax: 0.1,
        filtro: { tipo: 'bandpass', freqMin: 300, freqMax: 1100, q: 1.2 } }
    ]
  },

  // ---------------------------------------------------------------- drone
  escudo_liga: {             // varredura subindo + brilho
    volume: 0.6, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 300, freqFinal: 950, volume: 0.6, ataque: 0.02, duracao: 0.38 },
      { tipo: 'onda', onda: 'triangle', freq: 1200, freqFinal: 1900, volume: 0.2, atraso: 0.08, ataque: 0.02, duracao: 0.35 }
    ]
  },
  escudo_desliga: {          // varredura descendo
    volume: 0.5, prioridade: 2,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 900, freqFinal: 240, volume: 0.6, ataque: 0.01, duracao: 0.35 }
    ]
  },
  conserto: {                // duas notas subindo (mi, si) + cintilado
    volume: 0.55, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 659, volume: 0.6, ataque: 0.005, duracao: 0.18 },
      { tipo: 'onda', onda: 'triangle', freq: 988, volume: 0.6, atraso: 0.09, ataque: 0.005, duracao: 0.3 },
      { tipo: 'ruido', volume: 0.15, atraso: 0.09, ataque: 0.02, duracao: 0.3, filtro: { tipo: 'highpass', freq: 6000 } }
    ]
  },
  turbo: {                   // arrancada: zumbido subindo + sopro
    volume: 0.55, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 110, freqFinal: 520, volume: 0.45, ataque: 0.02, duracao: 0.5,
        filtro: { tipo: 'lowpass', freq: 500, freqFinal: 3000, q: 3 } },
      { tipo: 'ruido', volume: 0.4, ataque: 0.05, duracao: 0.45, filtro: { tipo: 'bandpass', freq: 800, freqFinal: 3500, q: 1 } }
    ]
  },

  // ---------------------------------------------------------------- habilidades do tanque
  missil_lancamento: {       // míssil saindo do tanque: estalo + chiado subindo
    volume: 0.7, prioridade: 2, intervaloMinimo: 0.1,
    camadas: [
      { tipo: 'ruido', volume: 0.8, ataque: 0.002, duracao: 0.18, filtro: { tipo: 'bandpass', freq: 900, freqFinal: 2400, q: 1.2 } },
      { tipo: 'onda', onda: 'sine', freq: 140, freqFinal: 60, volume: 0.7, ataque: 0.002, duracao: 0.18 }
    ]
  },
  missil_voo: {              // míssil voando: chiado contínuo que some (~1 s)
    volume: 0.45, prioridade: 1, intervaloMinimo: 0.12, maxSimultaneos: 3,
    variacao: { tom: 1.5, volume: 0.1 },
    camadas: [
      { tipo: 'ruido', volume: 0.7, ataque: 0.05, duracao: 0.9, filtro: { tipo: 'bandpass', freq: 2600, freqFinal: 1500, q: 2 } }
    ]
  },
  missil_drone: {            // mísseis pequenos do drone (turbo): "fiu" curto
    volume: 0.4, prioridade: 1, intervaloMinimo: 0.08, maxSimultaneos: 3,
    variacao: { tom: 2, volume: 0.1 },
    camadas: [
      { tipo: 'ruido', volume: 0.7, ataque: 0.002, duracao: 0.22, filtro: { tipo: 'bandpass', freq: 3200, freqFinal: 1800, q: 2.5 } },
      { tipo: 'onda', onda: 'square', freq: 900, freqFinal: 500, volume: 0.1, ataque: 0.001, duracao: 0.06 }
    ]
  },
  impacto_missil: {          // míssil pequeno explodindo
    volume: 0.5, prioridade: 1, intervaloMinimo: 0.05, maxSimultaneos: 3,
    variacao: { tom: 2, volume: 0.12 },
    camadas: [
      { tipo: 'ruido', volume: 0.9, ataque: 0.002, duracao: 0.25, filtro: { tipo: 'lowpass', freq: 2200, freqFinal: 300 } },
      { tipo: 'onda', onda: 'sine', freq: 120, freqFinal: 50, volume: 0.5, ataque: 0.002, duracao: 0.18 }
    ]
  },
  nitro: {                   // nitro: rajada de ar com tom subindo
    volume: 0.7, prioridade: 2,
    camadas: [
      { tipo: 'ruido', volume: 0.9, ataque: 0.01, duracao: 0.8, filtro: { tipo: 'bandpass', freq: 700, freqFinal: 2200, q: 1.5 } },
      { tipo: 'onda', onda: 'sawtooth', freq: 90, freqFinal: 220, volume: 0.25, ataque: 0.02, duracao: 0.7, filtro: { tipo: 'lowpass', freq: 900 } }
    ]
  },
  nitro_turbina: {           // nitro (v0.5.1): estouro grave + turbina subindo + sopro
    volume: 0.8, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 110, freqFinal: 45, tempoVarredura: 0.15, volume: 0.8, ataque: 0.003, duracao: 0.22 },
      { tipo: 'ruido', volume: 0.7, ataque: 0.01, duracao: 0.9, filtro: { tipo: 'bandpass', freq: 600, freqFinal: 2600, q: 1.4 } },
      { tipo: 'onda', onda: 'sawtooth', freq: 240, freqFinal: 1300, volume: 0.16, ataque: 0.05, duracao: 1.1,
        filtro: { tipo: 'bandpass', freq: 1200, freqFinal: 3200, q: 4 } },
      { tipo: 'onda', onda: 'triangle', freq: 480, freqFinal: 2100, volume: 0.12, ataque: 0.05, duracao: 1.0 }
    ]
  },
  // Helicóptero do especial (v0.5.1). Antes o rotor era um "tuc" grave repetido,
  // 26 dB abaixo do canhão: ninguém ouvia. Agora tudo fica na faixa média (que a TV
  // reproduz) e o rotor é contínuo.
  helicoptero_chegada: {     // chegando: sopro subindo
    volume: 0.85, prioridade: 3,
    camadas: [
      { tipo: 'ruido', volume: 0.9, ataque: 0.55, duracao: 0.45, filtro: { tipo: 'bandpass', freq: 450, freqFinal: 1700, q: 1.1 } },
      { tipo: 'onda', onda: 'square', freq: 150, freqFinal: 230, volume: 0.14, ataque: 0.5, duracao: 0.45, filtro: { tipo: 'lowpass', freq: 900 } }
    ]
  },
  helicoptero_rotor_continuo: { // SOM CONTÍNUO: pás batendo (o volume pulsa 11 vezes por segundo)
    continuo: true,
    volume: 0.6,
    suavidade: 0.15,         // segundos para acompanhar a distância
    atualizarCada: 0.1,
    entrar: 0.25,            // segundos para aparecer
    soltar: 0.5,             // segundos para sumir quando o helicóptero sai
    // intensidade 0 = longe da câmera, 1 = perto (ficha do especial: rotorDistancia)
    camadas: [
      { tipo: 'ruido', volumeMin: 0.1, volumeMax: 0.85,
        filtro: { tipo: 'bandpass', freqMin: 450, freqMax: 1300, q: 0.9 },
        modulacao: { freq: 11, profundidade: 0.9 } },
      { tipo: 'onda', onda: 'sawtooth', freqMin: 52, freqMax: 66, volumeMin: 0.08, volumeMax: 0.3,
        filtro: { tipo: 'lowpass', freqMin: 260, freqMax: 800, q: 1 },
        modulacao: { freq: 11, profundidade: 0.6 } },
      { tipo: 'onda', onda: 'triangle', freqMin: 820, freqMax: 1050, volumeMin: 0.015, volumeMax: 0.05 } // turbina
    ]
  },
  helicoptero_saida: {       // indo embora: sopro descendo
    volume: 0.95, prioridade: 2,
    camadas: [
      { tipo: 'ruido', volume: 0.9, ataque: 0.05, duracao: 1.1, filtro: { tipo: 'bandpass', freq: 1500, freqFinal: 450, q: 1 } }
    ]
  },
  missil_helicoptero: {      // disparo de cada míssil do helicóptero: "fssh" curto e brilhante
    volume: 0.85, prioridade: 3, intervaloMinimo: 0.06, maxSimultaneos: 4,
    variacao: { tom: 1.5, volume: 0.1 },
    camadas: [
      { tipo: 'ruido', volume: 0.9, ataque: 0.004, duracao: 0.26, filtro: { tipo: 'bandpass', freq: 1300, freqFinal: 3200, q: 1.4 } },
      { tipo: 'onda', onda: 'sine', freq: 320, freqFinal: 120, volume: 0.45, ataque: 0.003, duracao: 0.12 }
    ]
  },
  especial_pronto: {         // especial carregado: arpejo brilhante
    volume: 0.6, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 784, volume: 0.5, ataque: 0.003, duracao: 0.12 },
      { tipo: 'onda', onda: 'triangle', freq: 988, volume: 0.5, atraso: 0.08, ataque: 0.003, duracao: 0.12 },
      { tipo: 'onda', onda: 'triangle', freq: 1175, volume: 0.5, atraso: 0.16, ataque: 0.003, duracao: 0.12 },
      { tipo: 'onda', onda: 'square', freq: 1568, volume: 0.2, atraso: 0.24, ataque: 0.003, duracao: 0.4, filtro: { tipo: 'lowpass', freq: 4000 } }
    ]
  },
  turbo_misseis: {           // turbo: drone trocando para mísseis (trava metálica + bip)
    volume: 0.5, prioridade: 2,
    camadas: [
      { tipo: 'ruido', volume: 0.6, ataque: 0.002, duracao: 0.07, filtro: { tipo: 'bandpass', freq: 2500, q: 4 } },
      { tipo: 'onda', onda: 'square', freq: 1320, volume: 0.25, atraso: 0.09, ataque: 0.002, duracao: 0.1, filtro: { tipo: 'lowpass', freq: 3500 } }
    ]
  },

  // ---------------------------------------------------------------- torres e diamantes
  torre_alerta: {            // torre acordando (tanque no alcance): dois bipes de alarme
    volume: 0.45, prioridade: 2, intervaloMinimo: 0.3,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 990, volume: 0.35, ataque: 0.002, duracao: 0.08, filtro: { tipo: 'lowpass', freq: 3000 } },
      { tipo: 'onda', onda: 'square', freq: 990, volume: 0.35, atraso: 0.14, ataque: 0.002, duracao: 0.08, filtro: { tipo: 'lowpass', freq: 3000 } }
    ]
  },
  diamante: {                   // diamantes ganhos: "plim" de duas notas
    volume: 0.45, prioridade: 2, intervaloMinimo: 0.06, maxSimultaneos: 2,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 1319, volume: 0.3, ataque: 0.002, duracao: 0.06, filtro: { tipo: 'lowpass', freq: 5000 } },
      { tipo: 'onda', onda: 'square', freq: 1976, volume: 0.3, atraso: 0.06, ataque: 0.002, duracao: 0.18, filtro: { tipo: 'lowpass', freq: 5000 } }
    ]
  },
  fase_liberada: {           // fase nova liberada na tela de resultado: arpejo subindo
    volume: 0.55, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 523, volume: 0.5, ataque: 0.003, duracao: 0.12 },
      { tipo: 'onda', onda: 'triangle', freq: 659, volume: 0.5, atraso: 0.1, ataque: 0.003, duracao: 0.12 },
      { tipo: 'onda', onda: 'triangle', freq: 784, volume: 0.5, atraso: 0.2, ataque: 0.003, duracao: 0.12 },
      { tipo: 'onda', onda: 'triangle', freq: 1047, volume: 0.5, atraso: 0.3, ataque: 0.003, duracao: 0.4 }
    ]
  },

  // ---------------------------------------------------------------- chefão
  chefe_entrada: {           // chefão aparecendo: buzina grave e longa, com chiado
    volume: 0.9, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 55, volume: 0.6, ataque: 0.15, duracao: 1.4, filtro: { tipo: 'lowpass', freq: 700, q: 2 } },
      { tipo: 'onda', onda: 'sawtooth', freq: 82, volume: 0.5, ataque: 0.15, duracao: 1.4, filtro: { tipo: 'lowpass', freq: 900, q: 2 } },
      { tipo: 'ruido', volume: 0.25, ataque: 0.3, duracao: 1.2, filtro: { tipo: 'lowpass', freq: 400 } }
    ]
  },
  chefe_rajada: {            // tiro do canhão do chefe: mais grave e pesado que o dos inimigos
    volume: 0.75, prioridade: 2, intervaloMinimo: 0.08, maxSimultaneos: 3,
    variacao: { tom: 1.5, volume: 0.12 },
    camadas: [
      { tipo: 'ruido', volume: 0.9, ataque: 0.002, duracao: 0.32, filtro: { tipo: 'lowpass', freq: 1800, freqFinal: 200, q: 1 } },
      { tipo: 'onda', onda: 'sine', freq: 95, freqFinal: 38, volume: 1, ataque: 0.002, duracao: 0.28 },
      { tipo: 'onda', onda: 'square', freq: 520, freqFinal: 180, volume: 0.12, ataque: 0.001, duracao: 0.05 }
    ]
  },
  bomba_lancamento: {        // bomba saindo do canhão: "fum" abafado
    volume: 0.8, prioridade: 2,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 70, freqFinal: 34, volume: 1, ataque: 0.004, duracao: 0.45 },
      { tipo: 'ruido', volume: 0.6, ataque: 0.004, duracao: 0.35, filtro: { tipo: 'lowpass', freq: 600, freqFinal: 120 } }
    ]
  },
  assobio_bomba: {           // bomba caindo: assobio que desce e cresce. Dura 1,6 s = antecedência do aviso
    volume: 0.5, prioridade: 3, maxSimultaneos: 2,
    variacao: { tom: 1, volume: 0 },
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 2200, freqFinal: 520, volume: 0.6, ataque: 1.3, duracao: 0.3 },
      { tipo: 'onda', onda: 'triangle', freq: 2230, freqFinal: 530, volume: 0.25, ataque: 1.3, duracao: 0.3 }
    ]
  },
  explosao_gigante: {        // bomba do chefe: estrondo longo com estalos
    volume: 1, prioridade: 3, intervaloMinimo: 0.05, maxSimultaneos: 2,
    variacao: { tom: 1.5, volume: 0.08 },
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.004, duracao: 1.8, filtro: { tipo: 'lowpass', freq: 3000, freqFinal: 80, q: 0.8 } },
      { tipo: 'onda', onda: 'sine', freq: 60, freqFinal: 24, volume: 1, ataque: 0.004, duracao: 1.5 },
      { tipo: 'ruido', volume: 0.45, atraso: 0.12, ataque: 0.01, duracao: 0.8, filtro: { tipo: 'bandpass', freq: 2200, q: 1.5 } }
    ]
  },
  chefe_estagio: {           // chefe furioso: rugido que sobe + alarme
    volume: 0.85, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 70, freqFinal: 160, volume: 0.6, ataque: 0.1, duracao: 1.0, filtro: { tipo: 'lowpass', freq: 900, q: 3 } },
      { tipo: 'ruido', volume: 0.35, ataque: 0.1, duracao: 0.9, filtro: { tipo: 'lowpass', freq: 500 } },
      { tipo: 'onda', onda: 'square', freq: 660, volume: 0.18, atraso: 0.2, ataque: 0.005, duracao: 0.18, filtro: { tipo: 'lowpass', freq: 3000 } },
      { tipo: 'onda', onda: 'square', freq: 495, volume: 0.18, atraso: 0.45, ataque: 0.005, duracao: 0.18, filtro: { tipo: 'lowpass', freq: 3000 } },
      { tipo: 'onda', onda: 'square', freq: 660, volume: 0.18, atraso: 0.7, ataque: 0.005, duracao: 0.18, filtro: { tipo: 'lowpass', freq: 3000 } }
    ]
  },
  chefe_invocar: {           // chefe chamando reforços: estalo metálico
    volume: 0.6, prioridade: 2, intervaloMinimo: 0.2,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 320, freqFinal: 140, volume: 0.35, ataque: 0.002, duracao: 0.14, filtro: { tipo: 'lowpass', freq: 2000 } },
      { tipo: 'ruido', volume: 0.4, ataque: 0.002, duracao: 0.12, filtro: { tipo: 'bandpass', freq: 1500, q: 4 } }
    ]
  },
  chefe_derrotado: {         // chefe destruído: estrondo enorme e tom descendo
    volume: 1, prioridade: 3,
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.005, duracao: 2.6, filtro: { tipo: 'lowpass', freq: 3500, freqFinal: 60, q: 0.8 } },
      { tipo: 'onda', onda: 'sine', freq: 55, freqFinal: 22, volume: 1, ataque: 0.005, duracao: 2.2 },
      { tipo: 'onda', onda: 'sawtooth', freq: 220, freqFinal: 30, volume: 0.25, ataque: 0.05, duracao: 2.4, filtro: { tipo: 'lowpass', freq: 800 } },
      { tipo: 'ruido', volume: 0.5, atraso: 0.3, ataque: 0.01, duracao: 1.2, filtro: { tipo: 'bandpass', freq: 1800, q: 1.2 } }
    ]
  },

  // ---------------------------------------------------------------- interface
  entrou_lobby: {            // controle novo na tela inicial: blip-blip
    volume: 0.5, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 523, volume: 0.4, ataque: 0.002, duracao: 0.08, filtro: { tipo: 'lowpass', freq: 2500 } },
      { tipo: 'onda', onda: 'square', freq: 784, volume: 0.4, atraso: 0.08, ataque: 0.002, duracao: 0.14, filtro: { tipo: 'lowpass', freq: 2500 } }
    ]
  },
  sair_lobby: {              // jogador saiu da vaga na tela de entrada: blip-blip descendo
    volume: 0.5, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 784, volume: 0.4, ataque: 0.002, duracao: 0.08, filtro: { tipo: 'lowpass', freq: 2500 } },
      { tipo: 'onda', onda: 'square', freq: 392, volume: 0.4, atraso: 0.08, ataque: 0.002, duracao: 0.16, filtro: { tipo: 'lowpass', freq: 2500 } }
    ]
  },
  comecar: {                 // começar a partida: dó-mi-sol-dó subindo
    volume: 0.6, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 523, volume: 0.35, ataque: 0.003, duracao: 0.1, filtro: { tipo: 'lowpass', freq: 3000 } },
      { tipo: 'onda', onda: 'square', freq: 659, volume: 0.35, atraso: 0.08, ataque: 0.003, duracao: 0.1, filtro: { tipo: 'lowpass', freq: 3000 } },
      { tipo: 'onda', onda: 'square', freq: 784, volume: 0.35, atraso: 0.16, ataque: 0.003, duracao: 0.1, filtro: { tipo: 'lowpass', freq: 3000 } },
      { tipo: 'onda', onda: 'triangle', freq: 1047, volume: 0.6, atraso: 0.24, ataque: 0.003, duracao: 0.45 }
    ]
  },
  onda_completa: {           // fim de onda: arpejo maior curto
    volume: 0.6, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 587, volume: 0.6, ataque: 0.003, duracao: 0.15 },
      { tipo: 'onda', onda: 'triangle', freq: 740, volume: 0.6, atraso: 0.1, ataque: 0.003, duracao: 0.15 },
      { tipo: 'onda', onda: 'triangle', freq: 880, volume: 0.6, atraso: 0.2, ataque: 0.003, duracao: 0.15 },
      { tipo: 'onda', onda: 'square', freq: 1175, volume: 0.3, atraso: 0.3, ataque: 0.003, duracao: 0.5, filtro: { tipo: 'lowpass', freq: 3500 } }
    ]
  },
  vitoria: {                 // vitória: fanfarra com acorde final longo
    volume: 0.7, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 523, volume: 0.3, ataque: 0.003, duracao: 0.14, filtro: { tipo: 'lowpass', freq: 3000 } },
      { tipo: 'onda', onda: 'square', freq: 659, volume: 0.3, atraso: 0.14, ataque: 0.003, duracao: 0.14, filtro: { tipo: 'lowpass', freq: 3000 } },
      { tipo: 'onda', onda: 'square', freq: 784, volume: 0.3, atraso: 0.28, ataque: 0.003, duracao: 0.14, filtro: { tipo: 'lowpass', freq: 3000 } },
      { tipo: 'onda', onda: 'triangle', freq: 523, volume: 0.45, atraso: 0.42, ataque: 0.01, duracao: 1.4 },
      { tipo: 'onda', onda: 'triangle', freq: 659, volume: 0.4, atraso: 0.42, ataque: 0.01, duracao: 1.4 },
      { tipo: 'onda', onda: 'triangle', freq: 1047, volume: 0.45, atraso: 0.42, ataque: 0.01, duracao: 1.4 }
    ]
  },
  fim_de_jogo: {             // fim de jogo: quatro notas descendo, mais lentas
    volume: 0.65, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 440, volume: 0.6, ataque: 0.005, duracao: 0.3 },
      { tipo: 'onda', onda: 'triangle', freq: 392, volume: 0.6, atraso: 0.25, ataque: 0.005, duracao: 0.3 },
      { tipo: 'onda', onda: 'triangle', freq: 349, volume: 0.6, atraso: 0.5, ataque: 0.005, duracao: 0.3 },
      { tipo: 'onda', onda: 'sawtooth', freq: 330, freqFinal: 300, volume: 0.35, atraso: 0.75, ataque: 0.01, duracao: 1.1,
        filtro: { tipo: 'lowpass', freq: 900 } }
    ]
  },
  menu_navegar: {            // mover no menu: tique curto
    volume: 0.4, prioridade: 3, intervaloMinimo: 0.04,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 880, volume: 0.4, ataque: 0.001, duracao: 0.04, filtro: { tipo: 'lowpass', freq: 2500 } }
    ]
  },
  menu_voltar: {             // voltar no menu (B): blip descendo
    volume: 0.45, prioridade: 3, intervaloMinimo: 0.08,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 700, freqFinal: 420, volume: 0.36, ataque: 0.002, duracao: 0.1, filtro: { tipo: 'lowpass', freq: 2600 } }
    ]
  },
  contar: {                  // diamantes somando no resultado: tique agudo
    volume: 0.3, prioridade: 2, intervaloMinimo: 0.05,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 1568, volume: 0.4, ataque: 0.001, duracao: 0.05 }
    ]
  },
  estrela_1: {               // 1ª estrela do resultado: batida + sino (cada uma mais aguda)
    volume: 0.6, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 220, freqFinal: 90, volume: 0.6, ataque: 0.002, duracao: 0.12 },
      { tipo: 'onda', onda: 'triangle', freq: 784, volume: 0.5, ataque: 0.002, duracao: 0.16 },
      { tipo: 'onda', onda: 'triangle', freq: 1175, volume: 0.45, atraso: 0.07, ataque: 0.002, duracao: 0.4 }
    ]
  },
  estrela_2: {               // 2ª estrela do resultado: batida + sino (cada uma mais aguda)
    volume: 0.6, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 220, freqFinal: 90, volume: 0.6, ataque: 0.002, duracao: 0.12 },
      { tipo: 'onda', onda: 'triangle', freq: 988, volume: 0.5, ataque: 0.002, duracao: 0.16 },
      { tipo: 'onda', onda: 'triangle', freq: 1480, volume: 0.45, atraso: 0.07, ataque: 0.002, duracao: 0.4 }
    ]
  },
  estrela_3: {               // 3ª estrela do resultado: batida + sino (cada uma mais aguda)
    volume: 0.6, prioridade: 3,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 220, freqFinal: 90, volume: 0.6, ataque: 0.002, duracao: 0.12 },
      { tipo: 'onda', onda: 'triangle', freq: 1175, volume: 0.5, ataque: 0.002, duracao: 0.16 },
      { tipo: 'onda', onda: 'triangle', freq: 1760, volume: 0.45, atraso: 0.07, ataque: 0.002, duracao: 0.4 }
    ]
  },
  menu_confirmar: {          // confirmar no menu: blip subindo
    volume: 0.5, prioridade: 3, intervaloMinimo: 0.08,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 660, freqFinal: 990, volume: 0.4, ataque: 0.002, duracao: 0.1, filtro: { tipo: 'lowpass', freq: 3000 } }
    ]
  },

  // ---------------------------------------------------------------- tanques novos (v0.6.0)
  canhao_jabuti: {           // canhão pesado do Jabuti: estouro mais grave e longo que o do Tatu
    volume: 0.95, prioridade: 3, intervaloMinimo: 0.08, maxSimultaneos: 2,
    variacao: { tom: 1, volume: 0.06 },
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.002, duracao: 0.5, filtro: { tipo: 'lowpass', freq: 1900, freqFinal: 160, q: 0.9 } },
      { tipo: 'onda', onda: 'sine', freq: 95, freqFinal: 32, volume: 1, ataque: 0.002, duracao: 0.45 },
      { tipo: 'onda', onda: 'square', freq: 600, freqFinal: 180, volume: 0.15, ataque: 0.001, duracao: 0.06 }
    ]
  },
  metralhadora_dupla: {      // metralhadora dupla da Lebre: estalo curto (toca um tiro sim, um não)
    volume: 0.32, prioridade: 1, intervaloMinimo: 0.15, maxSimultaneos: 2,
    variacao: { tom: 1.5, volume: 0.2 },
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 760, freqFinal: 300, volume: 0.45, ataque: 0.001, duracao: 0.06, filtro: { tipo: 'lowpass', freq: 2600 } },
      { tipo: 'ruido', volume: 0.7, ataque: 0.001, duracao: 0.05, filtro: { tipo: 'bandpass', freq: 1800, q: 0.8 } }
    ]
  },
  mina_soltar: {             // mina sendo lançada: "clonc" metálico
    volume: 0.6, prioridade: 2, intervaloMinimo: 0.1,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 320, freqFinal: 180, volume: 0.7, ataque: 0.001, duracao: 0.14 },
      { tipo: 'ruido', volume: 0.4, ataque: 0.001, duracao: 0.06, filtro: { tipo: 'bandpass', freq: 2400, q: 3 } }
    ]
  },
  mina_armada: {             // mina armada: bipe agudo duplo
    volume: 0.35, prioridade: 1, intervaloMinimo: 0.1,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 1760, volume: 0.35, ataque: 0.001, duracao: 0.05, filtro: { tipo: 'lowpass', freq: 4000 } },
      { tipo: 'onda', onda: 'square', freq: 1760, volume: 0.35, atraso: 0.09, ataque: 0.001, duracao: 0.05, filtro: { tipo: 'lowpass', freq: 4000 } }
    ]
  },
  // ---------------------------------------------------------------- cenário quebrando (v0.10.1)
  quebra_madeira: {          // cerca, placa, barril, tronco: estalo seco + lascas
    volume: 0.5, prioridade: 1, intervaloMinimo: 0.08, maxSimultaneos: 3,
    variacao: { tom: 3, volume: 0.2 },
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.001, duracao: 0.09, filtro: { tipo: 'bandpass', freq: 1100, q: 1.4 } },
      { tipo: 'ruido', volume: 0.7, atraso: 0.06, ataque: 0.001, duracao: 0.14, filtro: { tipo: 'bandpass', freq: 700, q: 1.6 } },
      { tipo: 'onda', onda: 'triangle', freq: 240, freqFinal: 110, volume: 0.5, ataque: 0.001, duracao: 0.08 }
    ]
  },
  queda_arvore: {            // copa batendo no chão, folhas, neve e palha
    volume: 0.4, prioridade: 1, intervaloMinimo: 0.1, maxSimultaneos: 2,
    variacao: { tom: 3, volume: 0.2 },
    camadas: [
      { tipo: 'ruido', volume: 0.8, ataque: 0.02, duracao: 0.4, filtro: { tipo: 'lowpass', freq: 2400, freqFinal: 500, q: 0.7 } },
      { tipo: 'onda', onda: 'sine', freq: 90, freqFinal: 45, volume: 0.6, ataque: 0.004, duracao: 0.16 }
    ]
  },
  desmorona: {               // casa desabando: pedras e madeira rolando
    volume: 0.7, prioridade: 2, intervaloMinimo: 0.2, maxSimultaneos: 2,
    variacao: { tom: 2, volume: 0.1 },
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.01, duracao: 0.9, filtro: { tipo: 'lowpass', freq: 900, freqFinal: 160, q: 0.9 } },
      { tipo: 'ruido', volume: 0.5, atraso: 0.18, ataque: 0.004, duracao: 0.3, filtro: { tipo: 'bandpass', freq: 650, q: 1.2 } },
      { tipo: 'ruido', volume: 0.4, atraso: 0.4, ataque: 0.004, duracao: 0.3, filtro: { tipo: 'bandpass', freq: 420, q: 1.2 } }
    ]
  },
  estilhaco: {               // cristal de gelo partindo
    volume: 0.4, prioridade: 1, intervaloMinimo: 0.1, maxSimultaneos: 2,
    variacao: { tom: 3, volume: 0.2 },
    camadas: [
      { tipo: 'ruido', volume: 0.7, ataque: 0.001, duracao: 0.18, filtro: { tipo: 'highpass', freq: 3800, q: 0.8 } },
      { tipo: 'onda', onda: 'triangle', freq: 2300, freqFinal: 1700, volume: 0.4, ataque: 0.001, duracao: 0.2 },
      { tipo: 'onda', onda: 'triangle', freq: 3100, freqFinal: 2500, volume: 0.3, atraso: 0.05, ataque: 0.001, duracao: 0.18 }
    ]
  },
  mina_explosao: {           // mina explodindo: baque seco com terra
    volume: 0.9, prioridade: 3, intervaloMinimo: 0.06, maxSimultaneos: 3,
    variacao: { tom: 1.5, volume: 0.1 },
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.002, duracao: 0.6, filtro: { tipo: 'lowpass', freq: 1500, freqFinal: 120, q: 1 } },
      { tipo: 'onda', onda: 'sine', freq: 85, freqFinal: 30, volume: 1, ataque: 0.002, duracao: 0.5 }
    ]
  },
  // Formiga-bomba (v0.27.0): por enquanto, parentes dos sons da mina.
  // arquivoDe = enquanto não houver arquivo escolhido para este, toca o arquivo do outro efeito.
  formiga_acende: {          // bomba acesa: um bipe agudo a cada piscada
    volume: 0.5, prioridade: 2, intervaloMinimo: 0.05, maxSimultaneos: 3,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 1760, volume: 0.4, ataque: 0.001, duracao: 0.05, filtro: { tipo: 'lowpass', freq: 4000 } }
    ]
  },
  formiga_explode: {         // bomba explodindo: a explosão da mina
    volume: 0.9, prioridade: 3, intervaloMinimo: 0.06, maxSimultaneos: 3, arquivoDe: 'mina_explosao',
    variacao: { tom: 1.5, volume: 0.1 },
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.002, duracao: 0.6, filtro: { tipo: 'lowpass', freq: 1500, freqFinal: 120, q: 1 } },
      { tipo: 'onda', onda: 'sine', freq: 85, freqFinal: 30, volume: 1, ataque: 0.002, duracao: 0.5 }
    ]
  },
  // Mosquito-robô (v0.29.0): PROVISÓRIOS sintetizados e discretos, até a escolha (docs/EVENTOS-SOM.md).
  mosquito_chega: {          // chegando: zumbido curto que passa
    volume: 0.3, prioridade: 2, intervaloMinimo: 0.4, maxSimultaneos: 1,
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 210, freqFinal: 165, volume: 0.5, ataque: 0.12, duracao: 0.7, filtro: { tipo: 'bandpass', freq: 900, q: 1.2 } },
      { tipo: 'onda', onda: 'triangle', freq: 423, freqFinal: 332, volume: 0.35, ataque: 0.12, duracao: 0.7 }
    ]
  },
  mosquito_aviso: {          // aviso: o zumbido sobe durante 1,2 s
    volume: 0.42, prioridade: 3, intervaloMinimo: 0.2, maxSimultaneos: 2,
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 200, freqFinal: 620, volume: 0.5, ataque: 0.25, duracao: 1.2, filtro: { tipo: 'bandpass', freq: 900, freqFinal: 2000, q: 1 } },
      { tipo: 'onda', onda: 'triangle', freq: 403, freqFinal: 1245, volume: 0.35, ataque: 0.35, duracao: 1.2 }
    ]
  },
  mosquito_dardo: {          // dardo saindo: "fiu" curto
    volume: 0.4, prioridade: 2, intervaloMinimo: 0.1, maxSimultaneos: 2,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 1500, freqFinal: 420, volume: 0.6, ataque: 0.002, duracao: 0.16 },
      { tipo: 'ruido', volume: 0.3, ataque: 0.002, duracao: 0.1, filtro: { tipo: 'highpass', freq: 2500, q: 0.8 } }
    ]
  },
  // ---- Polvo (v0.32.0): PROVISÓRIOS, sintetizados
  polvo_aviso: {             // tentáculo recuando: gemido de metal que sobe durante o aviso, com dois toques graves
    volume: 0.6, prioridade: 4, intervaloMinimo: 0.3, maxSimultaneos: 2,
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 70, freqFinal: 190, volume: 0.5, ataque: 0.15, duracao: 1.35, filtro: { tipo: 'bandpass', freq: 300, freqFinal: 900, q: 2 } },
      { tipo: 'onda', onda: 'triangle', freq: 330, freqFinal: 330, volume: 0.45, ataque: 0.01, duracao: 0.22 },
      { tipo: 'onda', onda: 'triangle', freq: 415, freqFinal: 415, volume: 0.45, ataque: 0.01, duracao: 0.22, atraso: 0.4 }
    ]
  },
  polvo_pancada: {           // tentáculo batendo no asfalto: baque grave e chapa
    volume: 0.85, prioridade: 5, intervaloMinimo: 0.3, maxSimultaneos: 2,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 95, freqFinal: 32, volume: 0.95, ataque: 0.003, duracao: 0.55 },
      { tipo: 'ruido', volume: 0.6, ataque: 0.002, duracao: 0.35, filtro: { tipo: 'lowpass', freq: 1100, freqFinal: 200, q: 0.7 } },
      { tipo: 'onda', onda: 'square', freq: 210, freqFinal: 150, volume: 0.16, ataque: 0.002, duracao: 0.3, atraso: 0.03, filtro: { tipo: 'bandpass', freq: 900, q: 3 } }
    ]
  },
  polvo_blindado: {          // tiro na cabeça fechada: "tinc" de metal, sem efeito
    volume: 0.45, prioridade: 3, intervaloMinimo: 0.11, maxSimultaneos: 2, variacao: 0.05,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 1850, freqFinal: 1700, volume: 0.6, ataque: 0.001, duracao: 0.24 },
      { tipo: 'onda', onda: 'sine', freq: 2790, freqFinal: 2700, volume: 0.35, ataque: 0.001, duracao: 0.16 },
      { tipo: 'ruido', volume: 0.3, ataque: 0.001, duracao: 0.05, filtro: { tipo: 'highpass', freq: 3000, q: 0.7 } }
    ]
  },
  polvo_olho: {              // olho abrindo: pálpebras de metal e três notas subindo (é a hora de atirar)
    volume: 0.7, prioridade: 5, intervaloMinimo: 0.5, maxSimultaneos: 1,
    camadas: [
      { tipo: 'ruido', volume: 0.35, ataque: 0.02, duracao: 0.25, filtro: { tipo: 'bandpass', freq: 700, freqFinal: 2200, q: 1.5 } },
      { tipo: 'onda', onda: 'triangle', freq: 523, freqFinal: 523, volume: 0.5, ataque: 0.005, duracao: 0.18, atraso: 0.12 },
      { tipo: 'onda', onda: 'triangle', freq: 659, freqFinal: 659, volume: 0.5, ataque: 0.005, duracao: 0.18, atraso: 0.24 },
      { tipo: 'onda', onda: 'triangle', freq: 1046, freqFinal: 1046, volume: 0.55, ataque: 0.005, duracao: 0.4, atraso: 0.36 }
    ]
  },
  polvo_agua: {              // tentáculo caindo na água
    volume: 0.6, prioridade: 3, intervaloMinimo: 0.2, maxSimultaneos: 2,
    camadas: [
      { tipo: 'ruido', volume: 0.8, ataque: 0.01, duracao: 0.9, filtro: { tipo: 'lowpass', freq: 2600, freqFinal: 350, q: 0.6 } },
      { tipo: 'onda', onda: 'sine', freq: 170, freqFinal: 60, volume: 0.5, ataque: 0.005, duracao: 0.35 }
    ]
  },
  // ---- Arara (v0.36.0): PROVISÓRIOS, sintetizados
  tubarao_ronco: {           // aviso do Tubarão: ronco grave de motor debaixo d'água, com duas notas; nada agudo (o público é criança pequena)
    volume: 0.6, prioridade: 5, intervaloMinimo: 0.6, maxSimultaneos: 1,
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 58, freqFinal: 118, volume: 0.5, ataque: 0.35, duracao: 1.1, filtro: { tipo: 'lowpass', freq: 380, freqFinal: 620, q: 1.2 } },
      { tipo: 'onda', onda: 'triangle', freq: 147, freqFinal: 139, volume: 0.5, ataque: 0.03, duracao: 0.4 },
      { tipo: 'onda', onda: 'triangle', freq: 156, freqFinal: 147, volume: 0.5, ataque: 0.03, duracao: 0.5, atraso: 0.45 }
    ]
  },
  tubarao_mordida: {         // mordida: duas chapas fechando, seco e grave
    volume: 0.8, prioridade: 5, intervaloMinimo: 0.3, maxSimultaneos: 1,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 120, freqFinal: 40, volume: 0.9, ataque: 0.003, duracao: 0.35 },
      { tipo: 'onda', onda: 'square', freq: 260, freqFinal: 170, volume: 0.22, ataque: 0.002, duracao: 0.16, filtro: { tipo: 'bandpass', freq: 800, q: 2.5 } },
      { tipo: 'ruido', volume: 0.45, ataque: 0.002, duracao: 0.22, filtro: { tipo: 'lowpass', freq: 1000, freqFinal: 220, q: 0.8 } }
    ]
  },
  tubarao_passa: {           // investida: água sendo empurrada, cresce e passa
    volume: 0.7, prioridade: 5, intervaloMinimo: 0.8, maxSimultaneos: 1,
    camadas: [
      { tipo: 'ruido', volume: 0.9, ataque: 0.5, duracao: 0.9, filtro: { tipo: 'bandpass', freq: 700, freqFinal: 200, q: 0.8 } },
      { tipo: 'onda', onda: 'sine', freq: 84, freqFinal: 44, volume: 0.6, ataque: 0.45, duracao: 0.8 }
    ]
  },
  tubarao_torpedo: {         // torpedo saindo da boca: "tum" oco e bolhas
    volume: 0.6, prioridade: 4, intervaloMinimo: 0.2, maxSimultaneos: 2,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 190, freqFinal: 70, volume: 0.8, ataque: 0.004, duracao: 0.28 },
      { tipo: 'ruido', volume: 0.35, ataque: 0.05, duracao: 0.45, filtro: { tipo: 'bandpass', freq: 520, freqFinal: 900, q: 3 } }
    ]
  },
  arara_asa: {               // batida de asa grande e abafada, cerca de 0,4 s
    volume: 0.42, prioridade: 2, intervaloMinimo: 0.3, maxSimultaneos: 2, variacao: { tom: 1.5, volume: 0.15 },
    camadas: [
      { tipo: 'ruido', volume: 0.9, ataque: 0.09, duracao: 0.3, filtro: { tipo: 'lowpass', freq: 620, freqFinal: 160, q: 0.7 } },
      { tipo: 'onda', onda: 'sine', freq: 92, freqFinal: 48, volume: 0.6, ataque: 0.05, duracao: 0.28 }
    ]
  },
  arara_grito: {             // grito de arara em metal, cerca de 1 s: rouco e médio, nada acima de 2 kHz (não pode ser estridente)
    volume: 0.5, prioridade: 5, intervaloMinimo: 0.8, maxSimultaneos: 1, variacao: { tom: 0.8, volume: 0.05 },
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 430, freqFinal: 610, volume: 0.45, ataque: 0.03, duracao: 0.3, filtro: { tipo: 'bandpass', freq: 1050, freqFinal: 1400, q: 1.6 } },
      { tipo: 'onda', onda: 'sawtooth', freq: 640, freqFinal: 330, volume: 0.55, atraso: 0.27, ataque: 0.04, duracao: 0.72, filtro: { tipo: 'bandpass', freq: 1450, freqFinal: 720, q: 1.4 } },
      { tipo: 'onda', onda: 'square', freq: 331, freqFinal: 172, volume: 0.22, atraso: 0.27, ataque: 0.04, duracao: 0.7, filtro: { tipo: 'lowpass', freq: 1500, freqFinal: 700 } },
      { tipo: 'ruido', volume: 0.42, atraso: 0.02, ataque: 0.06, duracao: 0.9, filtro: { tipo: 'bandpass', freq: 1300, freqFinal: 800, q: 1.8 } }
    ]
  },
  arara_rasante: {           // jato passando, cerca de 2 s: cresce, passa e vai embora mais grave
    volume: 0.62, prioridade: 5, intervaloMinimo: 1, maxSimultaneos: 1,
    camadas: [
      { tipo: 'ruido', volume: 0.85, ataque: 0.95, duracao: 1.05, filtro: { tipo: 'bandpass', freq: 1500, freqFinal: 330, q: 0.8 } },
      { tipo: 'onda', onda: 'sawtooth', freq: 210, freqFinal: 82, volume: 0.32, ataque: 0.95, duracao: 1.05, filtro: { tipo: 'lowpass', freq: 900, freqFinal: 260 } },
      { tipo: 'onda', onda: 'sine', freq: 78, freqFinal: 42, volume: 0.5, ataque: 0.85, duracao: 0.9 }
    ]
  },
  arara_turbina: {           // turbina quebrando: estouro, chapa solta e o motor morrendo
    volume: 0.8, prioridade: 5, intervaloMinimo: 0.5, maxSimultaneos: 1,
    camadas: [
      { tipo: 'ruido', volume: 0.8, ataque: 0.002, duracao: 0.45, filtro: { tipo: 'lowpass', freq: 2200, freqFinal: 260, q: 0.8 } },
      { tipo: 'onda', onda: 'square', freq: 290, freqFinal: 210, volume: 0.2, atraso: 0.05, ataque: 0.002, duracao: 0.35, filtro: { tipo: 'bandpass', freq: 1100, q: 3 } },
      { tipo: 'onda', onda: 'sawtooth', freq: 420, freqFinal: 46, volume: 0.42, atraso: 0.08, ataque: 0.03, duracao: 1.15, filtro: { tipo: 'lowpass', freq: 1300, freqFinal: 240 } }
    ]
  },
  arara_bomba: {             // bomba solta: assobio curto que desce
    volume: 0.36, prioridade: 3, intervaloMinimo: 0.12, maxSimultaneos: 2,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 1250, freqFinal: 420, volume: 0.6, ataque: 0.02, duracao: 0.6 },
      { tipo: 'onda', onda: 'triangle', freq: 1262, freqFinal: 428, volume: 0.2, ataque: 0.02, duracao: 0.55 }
    ]
  },
  // ---- Filmes da fase 4 (v0.33.0): PROVISÓRIOS, sintetizados
  buzina_carro: {            // carro cumprimentando: "bi-bí", dois toques com duas notas juntas
    volume: 0.34, prioridade: 2, intervaloMinimo: 0.2, maxSimultaneos: 3, variacao: { tom: 2, volume: 0.15 },
    camadas: [0, 0.17].flatMap((atraso, i) => [420, 528].map((freq) => (
      { tipo: 'onda', onda: 'square', freq, freqFinal: freq, volume: 0.3, ataque: 0.012, duracao: i ? 0.34 : 0.12, atraso, filtro: { tipo: 'lowpass', freq: 1700, q: 0.8 } })))
  },
  buzina_onibus: {           // ônibus: "fooom", um toque grave e comprido
    volume: 0.42, prioridade: 2, intervaloMinimo: 0.3, maxSimultaneos: 2, variacao: { tom: 1, volume: 0.1 },
    camadas: [165, 208, 247].map((freq) => (
      { tipo: 'onda', onda: 'sawtooth', freq, freqFinal: freq * 0.985, volume: 0.32, ataque: 0.04, duracao: 0.75, filtro: { tipo: 'lowpass', freq: 1000, q: 0.8 } }))
  },
  fogos: {                   // fogos de artifício: estouro macio e chuvinha de estalos
    volume: 0.4, prioridade: 2, intervaloMinimo: 0.12, maxSimultaneos: 3, variacao: { tom: 3, volume: 0.2 },
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 150, freqFinal: 48, volume: 0.8, ataque: 0.003, duracao: 0.3 },
      { tipo: 'ruido', volume: 0.5, ataque: 0.002, duracao: 0.28, filtro: { tipo: 'lowpass', freq: 2200, freqFinal: 400, q: 0.7 } },
      { tipo: 'ruido', volume: 0.22, atraso: 0.14, ataque: 0.05, duracao: 0.6, filtro: { tipo: 'highpass', freq: 4200, q: 0.7 } }
    ]
  },
  fundo_do_mar: {            // SOM CONTÍNUO: intensidade 0 = ondas na baía; 1 = no fundo, abafado e grave
    continuo: true,
    volume: 0.5, suavidade: 0.25, atualizarCada: 0.1, entrar: 0.4, soltar: 0.12,
    camadas: [
      { tipo: 'ruido', volumeMin: 0.16, volumeMax: 0.5, filtro: { tipo: 'lowpass', freqMin: 900, freqMax: 170, q: 0.8 }, modulacao: { freq: 0.23, profundidade: 0.7 } },
      { tipo: 'onda', onda: 'sine', freqMin: 58, freqMax: 46, volumeMin: 0.0, volumeMax: 0.34, modulacao: { freq: 0.4, profundidade: 0.4 } }
    ]
  },
  // ---- Filmes das fases 1 a 3 (v0.34.0): PROVISÓRIOS, sintetizados
  sinal_mau: {               // o Vórtex manda o sinal: grave, desafinado e ameaçador (~1,5 s)
    volume: 0.55, prioridade: 3, intervaloMinimo: 0.4, maxSimultaneos: 2,
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 98, freqFinal: 62, volume: 0.42, ataque: 0.08, duracao: 1.5, filtro: { tipo: 'lowpass', freq: 900, freqFinal: 260, q: 2 } },
      { tipo: 'onda', onda: 'sawtooth', freq: 139, freqFinal: 86, volume: 0.32, ataque: 0.08, duracao: 1.45, filtro: { tipo: 'lowpass', freq: 800, freqFinal: 240, q: 2 } },
      { tipo: 'onda', onda: 'square', freq: 466, freqFinal: 330, volume: 0.1, ataque: 0.02, duracao: 0.5, filtro: { tipo: 'lowpass', freq: 1500 } },
      { tipo: 'onda', onda: 'sine', freq: 49, freqFinal: 34, volume: 0.6, ataque: 0.05, duracao: 1.5 }
    ]
  },
  onda_azul: {               // a onda da Aurora: notas subindo, brilhante e alegre (~1 s)
    volume: 0.45, prioridade: 3, intervaloMinimo: 0.3, maxSimultaneos: 2,
    camadas: [
      ...[523, 659, 784, 1047, 1319].map((freq, i) => ({ tipo: 'onda', onda: 'triangle', freq, freqFinal: freq * 1.01, volume: 0.34, ataque: 0.012, duracao: 0.36, atraso: i * 0.11 })),
      { tipo: 'onda', onda: 'sine', freq: 1568, freqFinal: 2093, volume: 0.14, ataque: 0.05, duracao: 0.5, atraso: 0.5 },
      { tipo: 'ruido', volume: 0.12, ataque: 0.25, duracao: 0.95, filtro: { tipo: 'bandpass', freq: 1800, freqFinal: 6500, q: 1.2 } }
    ]
  },
  drone_atingido: {          // drone perdendo energia: choque curto e tom descendo
    volume: 0.5, prioridade: 3, intervaloMinimo: 0.15, maxSimultaneos: 2,
    camadas: [
      { tipo: 'ruido', volume: 0.45, ataque: 0.001, duracao: 0.14, filtro: { tipo: 'bandpass', freq: 3200, q: 2 } },
      { tipo: 'onda', onda: 'square', freq: 520, freqFinal: 130, volume: 0.4, ataque: 0.004, duracao: 0.32, filtro: { tipo: 'lowpass', freq: 1800 } }
    ]
  },
  investida: {               // investida do Jabuti: ronco de motor subindo + sopro
    volume: 0.75, prioridade: 3, intervaloMinimo: 0.2,
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 70, freqFinal: 160, volume: 0.6, ataque: 0.02, duracao: 0.45, filtro: { tipo: 'lowpass', freq: 600 } },
      { tipo: 'ruido', volume: 0.6, ataque: 0.05, duracao: 0.4, filtro: { tipo: 'bandpass', freq: 700, freqFinal: 1600, q: 0.8 } }
    ]
  },
  investida_impacto: {       // investida batendo num inimigo: pancada metálica
    volume: 0.85, prioridade: 3, intervaloMinimo: 0.08,
    camadas: [
      { tipo: 'ruido', volume: 0.9, ataque: 0.001, duracao: 0.25, filtro: { tipo: 'lowpass', freq: 3000, freqFinal: 400 } },
      { tipo: 'onda', onda: 'triangle', freq: 210, freqFinal: 120, volume: 0.8, ataque: 0.001, duracao: 0.3 },
      { tipo: 'onda', onda: 'square', freq: 1300, freqFinal: 900, volume: 0.12, ataque: 0.001, duracao: 0.12 }
    ]
  },
  // ------------------------------------------------- ativos novos (v0.11.2)
  chiclete_lancar: {         // Chicletão saindo do cano: "plop" de bolha
    volume: 0.7, prioridade: 2, intervaloMinimo: 0.2,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 260, freqFinal: 620, volume: 0.9, ataque: 0.005, duracao: 0.14 },
      { tipo: 'ruido', volume: 0.25, ataque: 0.003, duracao: 0.08, filtro: { tipo: 'lowpass', freq: 900 } }
    ]
  },
  chiclete_ploft: {          // bola de chiclete grudando: "ploft" molhado
    volume: 0.8, prioridade: 2, intervaloMinimo: 0.15,
    camadas: [
      { tipo: 'ruido', volume: 0.8, ataque: 0.004, duracao: 0.22, filtro: { tipo: 'lowpass', freq: 1200, freqFinal: 250, q: 2 } },
      { tipo: 'onda', onda: 'sine', freq: 420, freqFinal: 140, volume: 0.7, ataque: 0.003, duracao: 0.2 }
    ]
  },
  mola_boing: {              // Mola Maluca: "boooing" de desenho animado
    volume: 0.75, prioridade: 3, intervaloMinimo: 0.3,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 180, freqFinal: 520, volume: 0.9, ataque: 0.005, duracao: 0.45 },
      { tipo: 'onda', onda: 'sine', freq: 360, freqFinal: 1040, volume: 0.25, ataque: 0.005, duracao: 0.35 }
    ]
  },
  mola_queda: {              // tanque caindo da mola: pancada grave no chão
    volume: 0.9, prioridade: 3, intervaloMinimo: 0.2,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 110, freqFinal: 38, volume: 1, ataque: 0.002, duracao: 0.4 },
      { tipo: 'ruido', volume: 0.7, ataque: 0.002, duracao: 0.3, filtro: { tipo: 'lowpass', freq: 1400, freqFinal: 200 } }
    ]
  },
  guardachuva_abre: {        // guarda-chuva de lata abrindo: "fuuump" + plim metálico
    volume: 0.75, prioridade: 3, intervaloMinimo: 0.3,
    camadas: [
      { tipo: 'ruido', volume: 0.6, ataque: 0.02, duracao: 0.2, filtro: { tipo: 'bandpass', freq: 500, freqFinal: 1500, q: 1 } },
      { tipo: 'onda', onda: 'triangle', freq: 1320, volume: 0.35, atraso: 0.12, ataque: 0.001, duracao: 0.35 },
      { tipo: 'onda', onda: 'triangle', freq: 1760, volume: 0.2, atraso: 0.12, ataque: 0.001, duracao: 0.3 }
    ]
  },
  estalinho: {               // estalinho estourando: estalo seco
    volume: 0.55, prioridade: 1, intervaloMinimo: 0.04, maxSimultaneos: 3,
    variacao: { tom: 4, volume: 0.2 },
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.001, duracao: 0.06, filtro: { tipo: 'highpass', freq: 1800 } },
      { tipo: 'onda', onda: 'square', freq: 2400, freqFinal: 1200, volume: 0.15, ataque: 0.001, duracao: 0.03 }
    ]
  },
  estalinhos_jogar: {        // drone soltando a cestinha de estalinhos: chocalho
    volume: 0.55, prioridade: 2, intervaloMinimo: 0.3,
    camadas: [
      { tipo: 'ruido', volume: 0.6, ataque: 0.01, duracao: 0.25, filtro: { tipo: 'bandpass', freq: 3200, q: 2 } },
      { tipo: 'onda', onda: 'square', freq: 880, volume: 0.1, ataque: 0.002, duracao: 0.06 }
    ]
  },
  bexiga_jogar: {            // drone soltando a bexiga: "fiu"
    volume: 0.5, prioridade: 2, intervaloMinimo: 0.3,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 900, freqFinal: 400, volume: 0.6, ataque: 0.01, duracao: 0.25 }
    ]
  },
  bexiga_splash: {           // bexiga estourando: "pof" + respingo
    volume: 0.8, prioridade: 2, intervaloMinimo: 0.15,
    camadas: [
      { tipo: 'ruido', volume: 0.9, ataque: 0.001, duracao: 0.08, filtro: { tipo: 'bandpass', freq: 1800, q: 1 } },
      { tipo: 'ruido', volume: 0.5, ataque: 0.02, duracao: 0.3, filtro: { tipo: 'lowpass', freq: 900, freqFinal: 300 } }
    ]
  },
  foguetes_leque: {          // leque de foguetes da Lebre: chiado rasgado subindo
    volume: 0.6, prioridade: 2, intervaloMinimo: 0.05, maxSimultaneos: 3,
    variacao: { tom: 2, volume: 0.15 },
    camadas: [
      { tipo: 'ruido', volume: 0.8, ataque: 0.004, duracao: 0.22, filtro: { tipo: 'bandpass', freq: 1500, freqFinal: 4200, q: 1.2 } },
      { tipo: 'onda', onda: 'square', freq: 500, freqFinal: 900, volume: 0.12, ataque: 0.002, duracao: 0.08 }
    ]
  },
  bombardeiro_chegada: {     // bombardeiro chegando: hélices graves pulsando
    volume: 0.7, prioridade: 2, intervaloMinimo: 1,
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 55, freqFinal: 62, volume: 0.6, ataque: 0.4, duracao: 1.6, filtro: { tipo: 'lowpass', freq: 380 } },
      { tipo: 'ruido', volume: 0.4, ataque: 0.5, duracao: 1.4, filtro: { tipo: 'bandpass', freq: 300, q: 1.5 } }
    ]
  },
  bomba_aviao: {             // bomba do bombardeiro caindo: assobio curto descendo
    volume: 0.35, prioridade: 1, intervaloMinimo: 0.12, maxSimultaneos: 2,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 1500, freqFinal: 600, volume: 0.5, ataque: 0.05, duracao: 0.6 }
    ]
  },
  jatos_passagem: {          // dois caças em voo rasante: rugido de turbina que passa
    volume: 0.8, prioridade: 2, intervaloMinimo: 1,
    camadas: [
      { tipo: 'ruido', volume: 1, ataque: 0.5, duracao: 1.3, filtro: { tipo: 'bandpass', freq: 900, freqFinal: 350, q: 0.7 } },
      { tipo: 'onda', onda: 'sawtooth', freq: 420, freqFinal: 160, volume: 0.25, ataque: 0.5, duracao: 1.2, filtro: { tipo: 'lowpass', freq: 1200 } }
    ]
  },
  tiro_jato: {               // canhão dos caças: estalos rápidos
    volume: 0.3, prioridade: 1, intervaloMinimo: 0.12, maxSimultaneos: 2,
    variacao: { tom: 2, volume: 0.2 },
    camadas: [
      { tipo: 'ruido', volume: 0.8, ataque: 0.001, duracao: 0.04, filtro: { tipo: 'highpass', freq: 1800 } },
      { tipo: 'onda', onda: 'square', freq: 520, freqFinal: 260, volume: 0.25, ataque: 0.001, duracao: 0.04 }
    ]
  },

  // ---------------------------------------------------------------- garagem (v0.6.0)
  garagem_compra: {          // tanque comprado: catraca + "plim-plim" de caixa registradora
    volume: 0.7, prioridade: 3, intervaloMinimo: 0.3,
    camadas: [
      { tipo: 'ruido', volume: 0.5, ataque: 0.001, duracao: 0.05, filtro: { tipo: 'bandpass', freq: 3000, q: 4 } },
      { tipo: 'ruido', volume: 0.5, atraso: 0.06, ataque: 0.001, duracao: 0.05, filtro: { tipo: 'bandpass', freq: 3000, q: 4 } },
      { tipo: 'onda', onda: 'triangle', freq: 1319, volume: 0.6, atraso: 0.14, ataque: 0.002, duracao: 0.35 },
      { tipo: 'onda', onda: 'triangle', freq: 1760, volume: 0.6, atraso: 0.24, ataque: 0.002, duracao: 0.5 },
      { tipo: 'onda', onda: 'sine', freq: 2637, volume: 0.25, atraso: 0.24, ataque: 0.002, duracao: 0.6 }
    ]
  },
  garagem_melhoria: {        // melhoria: três apertos de chave inglesa + nota subindo
    volume: 0.65, prioridade: 3, intervaloMinimo: 0.2,
    camadas: [
      { tipo: 'ruido', volume: 0.6, ataque: 0.001, duracao: 0.04, filtro: { tipo: 'bandpass', freq: 2200, q: 5 } },
      { tipo: 'ruido', volume: 0.6, atraso: 0.09, ataque: 0.001, duracao: 0.04, filtro: { tipo: 'bandpass', freq: 2400, q: 5 } },
      { tipo: 'ruido', volume: 0.6, atraso: 0.18, ataque: 0.001, duracao: 0.04, filtro: { tipo: 'bandpass', freq: 2600, q: 5 } },
      { tipo: 'ruido', volume: 0.25, atraso: 0.25, ataque: 0.01, duracao: 0.35, filtro: { tipo: 'highpass', freq: 4000 } },
      { tipo: 'onda', onda: 'square', freq: 660, freqFinal: 1320, volume: 0.3, atraso: 0.28, ataque: 0.002, duracao: 0.18, filtro: { tipo: 'lowpass', freq: 3000 } }
    ]
  },
  garagem_negado: {          // sem diamantes suficientes: dois "bom" graves
    volume: 0.5, prioridade: 3, intervaloMinimo: 0.2,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 220, volume: 0.4, ataque: 0.002, duracao: 0.1, filtro: { tipo: 'lowpass', freq: 1200 } },
      { tipo: 'onda', onda: 'square', freq: 165, volume: 0.4, atraso: 0.12, ataque: 0.002, duracao: 0.16, filtro: { tipo: 'lowpass', freq: 1200 } }
    ]
  },
  garagem_troca: {           // plataforma girando ao trocar de tanque: sopro + clique
    volume: 0.45, prioridade: 2, intervaloMinimo: 0.08,
    camadas: [
      { tipo: 'ruido', volume: 0.5, ataque: 0.03, duracao: 0.25, filtro: { tipo: 'bandpass', freq: 600, freqFinal: 1400, q: 1 } },
      { tipo: 'onda', onda: 'square', freq: 990, volume: 0.25, atraso: 0.22, ataque: 0.001, duracao: 0.03, filtro: { tipo: 'lowpass', freq: 2500 } }
    ]
  },

  // --------------------------------------------------- drones Coruja e Abelha (v0.12.0)
  luneta_tiro: {             // canhão-luneta da Coruja: "tum" de brinquedo, com brilho
    volume: 0.5, prioridade: 2, intervaloMinimo: 0.2, maxSimultaneos: 2,
    variacao: { tom: 1.5, volume: 0.1 },
    camadas: [
      { tipo: 'ruido', volume: 0.5, ataque: 0.001, duracao: 0.09, filtro: { tipo: 'lowpass', freq: 1400 } },
      { tipo: 'onda', onda: 'triangle', freq: 520, freqFinal: 260, volume: 0.5, ataque: 0.002, duracao: 0.14 },
      { tipo: 'onda', onda: 'sine', freq: 1560, volume: 0.15, atraso: 0.02, ataque: 0.002, duracao: 0.12 }
    ]
  },
  olhar_carregar: {          // Olhar de Coruja carregando: zumbido subindo
    volume: 0.5, prioridade: 2, intervaloMinimo: 0.3,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 300, freqFinal: 1200, volume: 0.45, ataque: 0.05, duracao: 0.45 },
      { tipo: 'onda', onda: 'sine', freq: 600, freqFinal: 2400, volume: 0.15, ataque: 0.05, duracao: 0.45 }
    ]
  },
  olhar_disparo: {           // Olhar de Coruja: "fuuum" do raio saindo
    volume: 0.7, prioridade: 3, intervaloMinimo: 0.3,
    camadas: [
      { tipo: 'ruido', volume: 0.6, ataque: 0.002, duracao: 0.3, filtro: { tipo: 'bandpass', freq: 1500, freqFinal: 500, q: 1 } },
      { tipo: 'onda', onda: 'sawtooth', freq: 880, freqFinal: 220, volume: 0.3, ataque: 0.002, duracao: 0.35, filtro: { tipo: 'lowpass', freq: 2400 } }
    ]
  },
  abelha_tiro: {             // bico da Abelha: gotinha
    volume: 0.3, prioridade: 1, intervaloMinimo: 0.08, maxSimultaneos: 2,
    variacao: { tom: 3, volume: 0.2 },
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 1300, freqFinal: 700, volume: 0.5, ataque: 0.001, duracao: 0.05 }
    ]
  },
  abelha_picada: {           // mini-abelha picando: "zz-tic"
    volume: 0.4, prioridade: 1, intervaloMinimo: 0.08, maxSimultaneos: 2,
    variacao: { tom: 3, volume: 0.2 },
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 240, volume: 0.25, ataque: 0.005, duracao: 0.08, filtro: { tipo: 'bandpass', freq: 900, q: 3 } },
      { tipo: 'ruido', volume: 0.4, atraso: 0.06, ataque: 0.001, duracao: 0.03, filtro: { tipo: 'highpass', freq: 2500 } }
    ]
  },
  enxame: {                  // Enxame saindo: zumbido de várias abelhinhas
    volume: 0.55, prioridade: 2, intervaloMinimo: 0.4,
    camadas: [
      { tipo: 'onda', onda: 'sawtooth', freq: 220, freqFinal: 260, volume: 0.25, ataque: 0.05, duracao: 0.6, filtro: { tipo: 'bandpass', freq: 800, q: 2 } },
      { tipo: 'onda', onda: 'sawtooth', freq: 233, freqFinal: 275, volume: 0.2, ataque: 0.08, duracao: 0.6, filtro: { tipo: 'bandpass', freq: 1100, q: 2 } },
      { tipo: 'onda', onda: 'triangle', freq: 880, freqFinal: 1320, volume: 0.15, atraso: 0.1, ataque: 0.02, duracao: 0.3 }
    ]
  },

  // ------------------------------------------------------------ drone Vaga-lume (v0.37.0; provisórios)
  vaga_raio: {               // raio saltador: estalo elétrico curto e macio (repete a cada 0,45 s)
    volume: 0.34, prioridade: 1, intervaloMinimo: 0.2, maxSimultaneos: 2,
    variacao: { tom: 2.5, volume: 0.2 },
    camadas: [
      { tipo: 'ruido', volume: 0.45, ataque: 0.001, duracao: 0.045, filtro: { tipo: 'bandpass', freq: 3200, freqFinal: 1800, q: 1.2 } },
      { tipo: 'onda', onda: 'triangle', freq: 1500, freqFinal: 620, volume: 0.4, ataque: 0.001, duracao: 0.09 },
      { tipo: 'ruido', volume: 0.22, atraso: 0.05, ataque: 0.001, duracao: 0.03, filtro: { tipo: 'bandpass', freq: 2400, q: 2 } }
    ]
  },
  vaga_apagao: {             // Apagão: energia caindo, "viuuum"
    volume: 0.65, prioridade: 3, intervaloMinimo: 0.3,
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 760, freqFinal: 70, volume: 0.55, ataque: 0.01, duracao: 0.8 },
      { tipo: 'onda', onda: 'sine', freq: 380, freqFinal: 45, volume: 0.4, ataque: 0.02, duracao: 0.9 },
      { tipo: 'ruido', volume: 0.25, ataque: 0.02, duracao: 0.35, filtro: { tipo: 'lowpass', freq: 1500, freqFinal: 200, q: 1 } }
    ]
  },
  vaga_acorda: {             // robô religando: dois bipes baixinhos subindo
    volume: 0.22, prioridade: 1, intervaloMinimo: 0.15, maxSimultaneos: 2,
    variacao: { tom: 1.5, volume: 0.15 },
    camadas: [
      { tipo: 'onda', onda: 'triangle', freq: 330, freqFinal: 440, volume: 0.5, ataque: 0.005, duracao: 0.08 },
      { tipo: 'onda', onda: 'triangle', freq: 495, freqFinal: 660, volume: 0.5, atraso: 0.1, ataque: 0.005, duracao: 0.1 }
    ]
  },

  // ---------------------------------------------------------- v0.13.0: Robô Titã
  soco_foguete: {            // punho saindo: estalo de trava + chiado de foguete subindo
    volume: 0.75, prioridade: 2, intervaloMinimo: 0.2,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 320, freqFinal: 160, volume: 0.3, ataque: 0.001, duracao: 0.05 },
      { tipo: 'ruido', volume: 0.7, ataque: 0.02, duracao: 0.45, filtro: { tipo: 'bandpass', freq: 900, freqFinal: 2400, q: 1.2 } }
    ]
  },
  soco_impacto: {            // punho acertando: pancada grave de metal
    volume: 0.9, prioridade: 3, intervaloMinimo: 0.1,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 150, freqFinal: 50, volume: 1, ataque: 0.002, duracao: 0.3 },
      { tipo: 'ruido', volume: 0.6, ataque: 0.002, duracao: 0.2, filtro: { tipo: 'lowpass', freq: 1800, freqFinal: 300, q: 0.8 } },
      { tipo: 'onda', onda: 'triangle', freq: 620, freqFinal: 480, volume: 0.25, ataque: 0.001, duracao: 0.25 }
    ]
  },
  pulo_jato: {               // propulsores acendendo: ronco que sobe
    volume: 0.8, prioridade: 2, intervaloMinimo: 0.3,
    camadas: [
      { tipo: 'ruido', volume: 0.8, ataque: 0.05, duracao: 0.8, filtro: { tipo: 'lowpass', freq: 500, freqFinal: 1600, q: 0.9 } },
      { tipo: 'onda', onda: 'sawtooth', freq: 70, freqFinal: 110, volume: 0.25, ataque: 0.05, duracao: 0.7, filtro: { tipo: 'lowpass', freq: 400 } }
    ]
  },
  pulo_queda: {              // aterrissagem do Titã: baque pesado
    volume: 0.85, prioridade: 2, intervaloMinimo: 0.2,
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 90, freqFinal: 35, volume: 1, ataque: 0.002, duracao: 0.35 },
      { tipo: 'ruido', volume: 0.5, ataque: 0.002, duracao: 0.3, filtro: { tipo: 'lowpass', freq: 900, freqFinal: 200 } }
    ]
  },
  passos_tita: {             // v0.28.0: um pé do Titã no chão: baque grave curto + toque de metal. PROVISÓRIO (sintetizado)
    // Toca umas 6 vezes por segundo na corrida: curto, baixo e nunca igual (tom e volume variam).
    volume: 0.27, prioridade: 1, intervaloMinimo: 0.09, maxSimultaneos: 2,
    variacao: { tom: 2, volume: 0.2 },
    camadas: [
      { tipo: 'onda', onda: 'sine', freq: 105, freqFinal: 44, volume: 1, ataque: 0.002, duracao: 0.12 },
      { tipo: 'ruido', volume: 0.35, ataque: 0.001, duracao: 0.05, filtro: { tipo: 'lowpass', freq: 1100, freqFinal: 300 } },
      { tipo: 'onda', onda: 'triangle', freq: 610, freqFinal: 540, volume: 0.13, atraso: 0.006, ataque: 0.001, duracao: 0.08 }
    ]
  },
  chuva_misseis: {           // especial: alarme de dois tons + salva saindo
    volume: 0.8, prioridade: 3, intervaloMinimo: 0.5,
    camadas: [
      { tipo: 'onda', onda: 'square', freq: 880, volume: 0.2, ataque: 0.005, duracao: 0.12, filtro: { tipo: 'lowpass', freq: 2500 } },
      { tipo: 'onda', onda: 'square', freq: 660, volume: 0.2, atraso: 0.14, ataque: 0.005, duracao: 0.12, filtro: { tipo: 'lowpass', freq: 2500 } },
      { tipo: 'ruido', volume: 0.7, atraso: 0.28, ataque: 0.03, duracao: 0.7, filtro: { tipo: 'bandpass', freq: 1200, freqFinal: 3000, q: 1 } }
    ]
  }
};

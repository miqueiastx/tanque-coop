// ============================================================================
// FICHA DE MODO — "Ondas"
// ----------------------------------------------------------------------------
// Inimigos chegam pela direita em ondas. O jogo acaba quando o tanque é
// destruído. Cada onda lista quais inimigos (id da ficha em data/veiculos/)
// e quantos de cada, OU um chefão: { chefe: 'colosso' } (id em data/chefes/).
// Na onda do chefe só vem o chefe (ele pode chamar ajudantes).
// ============================================================================
export default {
  id: 'ondas',
  nome: 'Ondas',

  pausaInicial: 2,         // segundos antes da primeira onda
  pausaEntreOndas: 4,      // descanso entre uma onda e a próxima
  intervaloSurgimento: 2.5,// segundos entre um inimigo e o próximo da mesma onda
  maxSimultaneos: 4,       // máximo de inimigos vivos ao mesmo tempo
  distanciaSurgimento: 30, // metros à frente do tanque onde os inimigos aparecem
  variacaoSurgimento: 8,   // variação aleatória extra dessa distância
  // Quem avança depressa não espera (v0.49.3; src/game/ondas.js, pressa). lutaNoFim = metros do fim da pista em que o chefão já deveria
  // estar chegando; folga e cheia = quanto da pista o tanque precisa estar adiantado das ondas para começar e para valer tudo.
  // Valendo tudo: segundos entre um inimigo e outro, entre as ondas, e com a pista vazia. vivos = com mais inimigos que isto na pista,
  // o próximo vem no passo de sempre (senão a onda 6 se amontoava em cima de quem mata devagar).
  ritmo: { lutaNoFim: 130, folga: 0.03, cheia: 0.12, intervalo: 1.4, pausa: 2.2, vazio: 0.25, vivos: 1 },
  bonusPorOnda: 250,       // pontos ganhos ao terminar cada onda (multiplicado pelo número da onda)

  // Lista de ondas, na ordem.
  //   multiplicadorVida / multiplicadorDano: deixam os inimigos daquela onda mais fortes
  //   multiplicadorVida / multiplicadorDano também valem para o chefe
  ondas: [
    { inimigos: [{ tipo: 'besouro', quantidade: 2 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }, { tipo: 'rinoceronte', quantidade: 1 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'rinoceronte', quantidade: 2 }] },
    { chefe: 'colosso' }
  ],

  // Depois da última onda da lista:
  //   false -> VITÓRIA! (fim da partida)
  //   true  -> "modo sem fim": as ondas continuam para sempre, cada vez mais fortes.
  //            Repete a última onda SEM chefe da lista; o chefe da lista volta a
  //            cada "chefeACada" ondas extras (0 = o chefe não volta).
  modoSemFim: false,
  chefeACada: 3,
  // No modo sem fim: quanto os inimigos ficam mais fortes a cada repetição (0.15 = +15%).
  crescimentoPorRepeticao: { vida: 0.15, dano: 0.1 }
};

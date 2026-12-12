// ============================================================================
// FICHA DE MODO — "Ondas"
// ----------------------------------------------------------------------------
// Inimigos chegam pela direita em ondas. O jogo acaba quando o tanque é
// destruído. Cada onda lista quais inimigos (id da ficha em data/veiculos/)
// e quantos de cada.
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
  bonusPorOnda: 250,       // pontos ganhos ao terminar cada onda (multiplicado pelo número da onda)

  // Lista de ondas, na ordem.
  //   multiplicadorVida / multiplicadorDano: deixam os inimigos daquela onda mais fortes
  ondas: [
    { inimigos: [{ tipo: 'besouro', quantidade: 2 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }, { tipo: 'rinoceronte', quantidade: 1 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'rinoceronte', quantidade: 2 }] },
    { inimigos: [{ tipo: 'rinoceronte', quantidade: 3 }, { tipo: 'besouro', quantidade: 3 }], multiplicadorVida: 1.2 }
  ],

  // Depois da última onda da lista:
  //   false -> VITÓRIA! (fim da partida)
  //   true  -> "modo sem fim": repete a última onda para sempre, cada vez mais forte
  modoSemFim: false,
  // No modo sem fim: quanto os inimigos ficam mais fortes a cada repetição (0.15 = +15%).
  crescimentoPorRepeticao: { vida: 0.15, dano: 0.1 }
};

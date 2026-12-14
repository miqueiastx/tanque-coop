// ============================================================================
// FICHA DE FASE — Fase 3: "Picos Gelados" (neve) — a mais difícil
// Campos explicados em data/fases/fase-1.js.
// Inimigos mais fortes desde a primeira onda, mais torres pesadas, até 5
// inimigos ao mesmo tempo e o Mamute (dois estágios de fúria) no fim.
// ============================================================================
export default {
  id: 'fase-3',
  nome: 'Picos Gelados',
  descricao: 'Neve, gelo escorregadio e o Mamute.',
  mapa: 'picos-gelados',
  musica: 'picos',           // faixa de data/audio/musica.js (fria e épica)
  modo: 'ondas',
  ajustesModo: { maxSimultaneos: 5 },   // até 5 inimigos vivos ao mesmo tempo (no modo base: 4)

  ondas: [
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'rinoceronte', quantidade: 1 }], multiplicadorVida: 1.2, multiplicadorDano: 1.1 },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'rinoceronte', quantidade: 2 }], multiplicadorVida: 1.2, multiplicadorDano: 1.1 },
    { inimigos: [{ tipo: 'besouro', quantidade: 5 }, { tipo: 'rinoceronte', quantidade: 2 }], multiplicadorVida: 1.25, multiplicadorDano: 1.15 },
    { inimigos: [{ tipo: 'besouro', quantidade: 5 }, { tipo: 'rinoceronte', quantidade: 3 }], multiplicadorVida: 1.3, multiplicadorDano: 1.15 },
    { inimigos: [{ tipo: 'besouro', quantidade: 6 }, { tipo: 'rinoceronte', quantidade: 3 }], multiplicadorVida: 1.3, multiplicadorDano: 1.2 },
    { inimigos: [{ tipo: 'besouro', quantidade: 6 }, { tipo: 'rinoceronte', quantidade: 4 }], multiplicadorVida: 1.35, multiplicadorDano: 1.2 },
    { chefe: 'mamute' }
  ],

  // Todas antes de ~420 m: o chefe costuma aparecer depois disso, e torre na arena do chefe pesa demais.
  torres: [
    { tipo: 'torre-canhao', x: 60 },
    { tipo: 'torre-metralhadora', x: 110 },
    { tipo: 'torre-canhao', x: 165 },
    { tipo: 'torre-metralhadora', x: 215 },
    { tipo: 'torre-canhao', x: 270 },
    { tipo: 'torre-metralhadora', x: 320 },
    { tipo: 'torre-canhao', x: 365 },
    { tipo: 'torre-canhao', x: 410 }
  ],

  // Poder recomendado (v0.7.0): mostrado no mapa em verde (seu Poder alcança),
  // amarelo (perto) ou vermelho (abaixo). Derrota com Poder abaixo = dica da garagem.
  poderRecomendado: 135,
  recompensa: { diamantes: 150 }
};

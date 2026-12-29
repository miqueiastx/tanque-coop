// ============================================================================
// FICHA DE FASE — Fase 4: "Terceira Ponte" (v0.30.0; chefe e história na v0.32.0)
// Campos explicados em data/fases/fase-1.js.
// Céu aberto: mais Mosquitos. Seis ondas e o Polvo (data/chefes/polvo.js).
// Bônus: data/bonus/defenda-ponte.js (v0.51.0).
// ============================================================================
export default {
  id: 'fase-4',
  nome: 'Terceira Ponte',
  descricao: 'Uma ponte enorme, Mosquitos e o Polvo.',
  mapa: 'terceira-ponte',
  musica: 'canion',          // reaproveitada por enquanto (docs/EVENTOS-SOM.md)
  modo: 'ondas',
  cenaAntes: 'abertura-ponte',    // cena da história antes da fase, só na primeira vez
  cenaVitoria: 'vitoria-polvo',   // na primeira vitória (antes da tela de resultado)
  ajustesModo: { maxSimultaneos: 6, limiteTotal: true, ritmo: { lutaNoFim: 130, folga: 0.03, cheia: 0.12, intervalo: 1.9, pausa: 3.2, vazio: 0.8, vivos: 0 } },   // 6 inimigos vivos no máximo, contando os que voam (v0.36.0; como a fase 5)

  ondas: [
    // 1: só Besouros, para conhecer a pista
    { inimigos: [{ tipo: 'besouro', quantidade: 5 }], multiplicadorVida: 1.98, multiplicadorDano: 2 },
    // 2: o trio de Formigas
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }], multiplicadorVida: 2.04, multiplicadorDano: 2.1 },
    // 3: dois Mosquitos
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'mosquito', quantidade: 2 }], multiplicadorVida: 2.1, multiplicadorDano: 2.25 },
    // 4: Rinocerontes com um Mosquito por cima (v0.32.0: eram 5, com vida 1,8; o Jabuti gastava um tiro a mais em cada um)
    { inimigos: [{ tipo: 'rinoceronte', quantidade: 4 }, { tipo: 'besouro', quantidade: 1 }, { tipo: 'mosquito', quantidade: 1 }], multiplicadorVida: 1.94, multiplicadorDano: 2.25 },
    // 5: perigo no chão e no céu
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }, { tipo: 'formiga', quantidade: 6, grupo: 3 }, { tipo: 'mosquito', quantidade: 3 }], multiplicadorVida: 2.28, multiplicadorDano: 2.45 },
    // 6: tudo junto (v0.32.0: eram 5 Rinocerontes, com vida 2)
    { inimigos: [{ tipo: 'besouro', quantidade: 7 }, { tipo: 'rinoceronte', quantidade: 3 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }, { tipo: 'mosquito', quantidade: 3 }], multiplicadorVida: 1.98, multiplicadorDano: 2.6 },
    { chefe: 'polvo', multiplicadorVida: 1.2 }
  ],

  // poucas, só metralhadoras, longe umas das outras
  torres: [
    { tipo: 'torre-metralhadora', x: 120 },
    { tipo: 'torre-metralhadora', x: 229 },
    { tipo: 'torre-metralhadora', x: 379 },
    { tipo: 'torre-metralhadora', x: 503 },
    { tipo: 'torre-metralhadora', x: 628 }
  ],

  poderRecomendado: 145,
  // um pouco acima da fase 3 (1400 e 6,5)
  recompensa: { diamantes: 1700, inimigos: 7 }
};

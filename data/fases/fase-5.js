// ============================================================================
// FICHA DE FASE — Fase 5: "Orla do Rio" (v0.35.0). Campos explicados em data/fases/fase-1.js.
// Seis ondas e a Arara-robô (data/chefes/arara.js, v0.36.0). Bônus: data/bonus/defenda-rio.js (v0.51.0).
// ============================================================================
export default {
  id: 'fase-5',
  nome: 'Orla do Rio',
  descricao: 'Calçadão à noite, com perigo vindo do céu, e a Arara-robô.',
  mapa: 'orla-do-rio',
  musica: 'canion',
  modo: 'ondas',
  cenaAntes: 'abertura-rio',      // só na primeira vez (v0.36.0)
  cenaVitoria: 'vitoria-arara',   // na primeira vitória
  // no máximo 5 inimigos vivos, contando os Mosquitos e o trio de Formigas (limiteTotal, v0.35.0); torres à parte
  ajustesModo: { maxSimultaneos: 5, limiteTotal: true, ritmo: { lutaNoFim: 130, folga: 0.03, cheia: 0.12, intervalo: 1.9, pausa: 3.2, vazio: 0.8, vivos: 0 } },
  ondas: [
    { inimigos: [{ tipo: 'besouro', quantidade: 5 }], multiplicadorVida: 2.16, multiplicadorDano: 1.98 },
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }, { tipo: 'mosquito', quantidade: 2 }], multiplicadorVida: 2.22, multiplicadorDano: 2.07 },
    { inimigos: [{ tipo: 'formiga', quantidade: 6, grupo: 3 }, { tipo: 'mosquito', quantidade: 2 }], multiplicadorVida: 2.28, multiplicadorDano: 2.16 },
    { inimigos: [{ tipo: 'rinoceronte', quantidade: 4 }, { tipo: 'mosquito', quantidade: 2 }], multiplicadorVida: 2.16, multiplicadorDano: 2.21 },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }, { tipo: 'mosquito', quantidade: 4 }], multiplicadorVida: 2.34, multiplicadorDano: 2.34 },
    { inimigos: [{ tipo: 'besouro', quantidade: 6 }, { tipo: 'rinoceronte', quantidade: 3 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }, { tipo: 'mosquito', quantidade: 3 }], multiplicadorVida: 2.22, multiplicadorDano: 2.38 },
    { chefe: 'arara', multiplicadorVida: 1.2 }
  ],
  torres: [
    { tipo: 'torre-metralhadora', x: 136 },
    { tipo: 'torre-metralhadora', x: 244 },
    { tipo: 'torre-metralhadora', x: 376 },
    { tipo: 'torre-metralhadora', x: 500 },
    { tipo: 'torre-metralhadora', x: 644 }
  ],
  poderRecomendado: 165,
  recompensa: { diamantes: 2000, inimigos: 8 }
};

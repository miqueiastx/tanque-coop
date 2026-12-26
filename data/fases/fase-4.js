// ============================================================================
// FICHA DE FASE — Fase 4: "Terceira Ponte" (EM CONSTRUÇÃO, v0.30.0)
// Campos explicados em data/fases/fase-1.js. Só aqui:
//   escondida: true  a fase não entra no mapa de fases nem em ordemFases (data/index.js) e nada dela
//                    vai para o progresso salvo: sem diamantes, sem estrelas, não libera nada. Abre pelo
//                    modo laboratório ("Fase 4 (em construção)") ou por ?fase=4 no endereço. As imagens
//                    só são baixadas quando ela abre.
// Céu aberto: mais Mosquitos. Sem chefão por enquanto: vence ao limpar a sexta onda.
// ============================================================================
export default {
  id: 'fase-4',
  escondida: true,
  nome: 'Terceira Ponte',
  descricao: 'Uma ponte enorme sobre o mar. Olho no céu!',
  mapa: 'terceira-ponte',
  musica: 'canion',          // reaproveitada por enquanto (docs/EVENTOS-SOM.md)
  modo: 'ondas',
  ajustesModo: { maxSimultaneos: 5 },   // igual à fase 3

  ondas: [
    // 1: só Besouros, para conhecer a pista
    { inimigos: [{ tipo: 'besouro', quantidade: 5 }], multiplicadorVida: 1.65, multiplicadorDano: 2 },
    // 2: o trio de Formigas
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }], multiplicadorVida: 1.7, multiplicadorDano: 2.1 },
    // 3: dois Mosquitos
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'mosquito', quantidade: 2 }], multiplicadorVida: 1.75, multiplicadorDano: 2.25 },
    // 4: Rinocerontes com um Mosquito por cima
    { inimigos: [{ tipo: 'rinoceronte', quantidade: 5 }, { tipo: 'mosquito', quantidade: 1 }], multiplicadorVida: 1.8, multiplicadorDano: 2.25 },
    // 5: perigo no chão e no céu
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }, { tipo: 'formiga', quantidade: 6, grupo: 3 }, { tipo: 'mosquito', quantidade: 3 }], multiplicadorVida: 1.9, multiplicadorDano: 2.45 },
    // 6: tudo junto
    { inimigos: [{ tipo: 'besouro', quantidade: 5 }, { tipo: 'rinoceronte', quantidade: 5 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }, { tipo: 'mosquito', quantidade: 3 }], multiplicadorVida: 2, multiplicadorDano: 2.6 }
  ],

  // poucas, só metralhadoras, longe umas das outras
  torres: [
    { tipo: 'torre-metralhadora', x: 115 },
    { tipo: 'torre-metralhadora', x: 235 },
    { tipo: 'torre-metralhadora', x: 385 },
    { tipo: 'torre-metralhadora', x: 505 },
    { tipo: 'torre-metralhadora', x: 625 }
  ],

  poderRecomendado: 150,
  // Vale quando a fase deixar de ser escondida (um pouco acima da fase 3: 1400 e 6,5).
  recompensa: { diamantes: 1700, inimigos: 7 }
};

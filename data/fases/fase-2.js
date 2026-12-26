// ============================================================================
// FICHA DE FASE — Fase 2: "Cânion Dourado" (deserto)
// Campos explicados em data/fases/fase-1.js.
// Mais inimigos, mais torres (com mais torres pesadas) e a Fortaleza no fim.
// ============================================================================
export default {
  id: 'fase-2',
  nome: 'Cânion Dourado',
  descricao: 'Areia, cânions e uma fortaleza que não se move.',
  mapa: 'canion-dourado',
  musica: 'canion',          // faixa de data/audio/musica.js (faroeste)
  modo: 'ondas',
  cenaVitoria: 'vitoria-fortaleza',  // cena da história na primeira vitória (antes da tela de resultado)

  ondas: [
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }, { tipo: 'rinoceronte', quantidade: 1 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }, { tipo: 'rinoceronte', quantidade: 2 }, { tipo: 'mosquito', quantidade: 1 }], multiplicadorVida: 1.1 },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'rinoceronte', quantidade: 2 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }], multiplicadorVida: 1.1 },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'rinoceronte', quantidade: 3 }, { tipo: 'mosquito', quantidade: 1 }], multiplicadorVida: 1.15 },
    { inimigos: [{ tipo: 'besouro', quantidade: 5 }, { tipo: 'rinoceronte', quantidade: 3 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }], multiplicadorVida: 1.15, multiplicadorDano: 1.1 },
    { chefe: 'fortaleza' }
  ],

  torres: [
    { tipo: 'torre-metralhadora', x: 70 },
    { tipo: 'torre-canhao', x: 140 },
    { tipo: 'torre-metralhadora', x: 205 },
    { tipo: 'torre-canhao', x: 270 },
    { tipo: 'torre-metralhadora', x: 335 },
    { tipo: 'torre-canhao', x: 400 }
  ],

  // Poder recomendado (v0.7.0): mostrado no mapa em verde (seu Poder alcança),
  // amarelo (perto) ou vermelho (abaixo). Derrota com Poder abaixo = dica da garagem.
  poderRecomendado: 105,
  // Bônus de vitória: cheio na 1ª vitória; repetida paga 50% (data/ajustes.js).
  recompensa: {
    diamantes: 800,     // 1ª vitória (v0.14.0: era 250); repetida paga ajustes.progresso.bonusRepetido
    inimigos: 4.5        // v0.14.0: multiplica os diamantes de cada inimigo, torre, chefe e objeto do cenário nesta fase
  }
};

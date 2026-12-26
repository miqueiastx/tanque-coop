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
  cenaVitoria: 'vitoria-mamute',  // cena da história na primeira vitória (antes da tela de resultado)
  ajustesModo: { maxSimultaneos: 5 },   // até 5 inimigos vivos ao mesmo tempo (no modo base: 4)

  // v0.7.0 (progressão): a fase 3 ficou bem mais dura para valer a pena ir à garagem.
  // Medido com bots: sem melhorias perde quase sempre; com ~9 níveis no tanque + ~5 no
  // drone (Poder ~135) vence a maioria. Era vida 1,2-1,35 / dano 1,1-1,2 e Mamute sem extra.
  ondas: [
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'rinoceronte', quantidade: 1 }], multiplicadorVida: 1.3, multiplicadorDano: 1.34 },
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }, { tipo: 'rinoceronte', quantidade: 2 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }], multiplicadorVida: 1.3, multiplicadorDano: 1.34 },
    { inimigos: [{ tipo: 'besouro', quantidade: 5 }, { tipo: 'rinoceronte', quantidade: 2 }, { tipo: 'mosquito', quantidade: 1 }], multiplicadorVida: 1.35, multiplicadorDano: 1.4 },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'rinoceronte', quantidade: 3 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }], multiplicadorVida: 1.4, multiplicadorDano: 1.4 },
    { inimigos: [{ tipo: 'besouro', quantidade: 5 }, { tipo: 'rinoceronte', quantidade: 3 }, { tipo: 'formiga', quantidade: 3, grupo: 3 }, { tipo: 'mosquito', quantidade: 1 }], multiplicadorVida: 1.4, multiplicadorDano: 1.46 },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'rinoceronte', quantidade: 4 }, { tipo: 'formiga', quantidade: 6, grupo: 3 }, { tipo: 'mosquito', quantidade: 2 }], multiplicadorVida: 1.45, multiplicadorDano: 1.46 },
    { chefe: 'mamute', multiplicadorVida: 1.1, multiplicadorDano: 1.12 }   // Mamute 10% mais vida e 12% mais dano
  ],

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
  // Bônus de vitória: cheio na 1ª vitória; repetida paga 50% (data/ajustes.js).
  recompensa: {
    diamantes: 1400,     // 1ª vitória (v0.14.0: era 300); repetida paga ajustes.progresso.bonusRepetido
    inimigos: 6.5      // v0.14.0: multiplica os diamantes de cada inimigo, torre, chefe e objeto do cenário nesta fase
  }
};

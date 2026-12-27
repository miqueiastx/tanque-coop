// ============================================================================
// FICHA DE FASE — Fase 1: "Campos Ondulados"
// ----------------------------------------------------------------------------
// Uma fase junta: um mapa (data/mapas/), um modo base com os tempos das ondas
// (data/modos/), a lista de ondas, as torres na estrada e a recompensa.
// As fases liberam em sequência (concluir uma libera a próxima); a ordem é a
// da lista "fases" em data/index.js.
// ============================================================================
export default {
  id: 'fase-1',
  nome: 'Campos Ondulados',
  descricao: 'Morros verdes e o primeiro chefão.',   // aparece no card da seleção de fase
  mapa: 'campos-ondulados',  // ficha de data/mapas/
  musica: 'campos',          // faixa de data/audio/musica.js (alegre e rural)
  modo: 'ondas',             // tempos das ondas (pausas, distância de surgimento...) vêm desta ficha de data/modos/
  cenaAntes: 'abertura',      // cena da história antes da fase, só na primeira vez (data/historia/)
  cenaVitoria: 'vitoria-colosso',  // cena da história na primeira vitória (antes da tela de resultado)
  // (opcional) ajustesModo: { maxSimultaneos: 5 } troca só alguns números do modo nesta fase. Com limiteTotal: true,
  //   o máximo conta todo mundo (sem ele, quem voa não conta e o grupo de Formigas pode passar um pouco).

  // Ondas, na ordem (mesmo formato de data/modos/ondas.js). A última costuma ser o chefe:
  // vencer a última onda conclui a fase.
  ondas: [
    { inimigos: [{ tipo: 'besouro', quantidade: 2 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 3 }, { tipo: 'rinoceronte', quantidade: 1 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'rinoceronte', quantidade: 1 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 4 }, { tipo: 'rinoceronte', quantidade: 2 }] },
    { inimigos: [{ tipo: 'besouro', quantidade: 5 }, { tipo: 'rinoceronte', quantidade: 2 }] },
    { chefe: 'colosso' }
  ],

  // Torres na estrada: tipo (ficha de data/torres/) e x (metros a partir do começo do mapa).
  // O tanque nasce em posicaoInicial do mapa e vai avançando enquanto luta.
  torres: [
    { tipo: 'torre-metralhadora', x: 75 },
    { tipo: 'torre-metralhadora', x: 175 },
    { tipo: 'torre-canhao', x: 270 },
    { tipo: 'torre-metralhadora', x: 380 }
  ],

  // Diamantes extras ao concluir a fase (além dos diamantes de cada inimigo e torre).
  // Poder recomendado (v0.7.0): mostrado no mapa em verde (seu Poder alcança),
  // amarelo (perto) ou vermelho (abaixo). Derrota com Poder abaixo = dica da garagem.
  poderRecomendado: 95,
  // Bônus de vitória: cheio na 1ª vitória; repetida paga 50% (data/ajustes.js).
  recompensa: {
    diamantes: 400,     // 1ª vitória (v0.14.0: era 150); repetida paga ajustes.progresso.bonusRepetido
    inimigos: 3        // v0.14.0: multiplica os diamantes de cada inimigo, torre, chefe e objeto do cenário nesta fase
  }
};

// ============================================================================
// FICHA DE FASE — Fase 6: "Fernando de Noronha" (v0.55.0), debaixo d'água. Campos explicados em data/fases/fase-1.js. Só aqui:
//   veiculo   a fase é jogada com este veículo, seja qual for o escolhido na garagem (a escolha guardada não muda)
//   exige     além de vencer a fase anterior, é preciso ter este veículo com esta melhoria (o cadeado do mapa diz o que falta)
//   descanso  numa onda: saída a metade, espera a pista limpar e mais tantos segundos antes do resto (v0.56.1)
// Ondas 3 a 5 (v0.58.1): perto do fim do mapa quase nada chega ao jogador, então o que aperta é a vida dos bichos. Trios, e não grupos
// maiores: as Formigas-hélice juntas explodem em cadeia, e a onda fica mais fácil.
// Inimigos do mar: data/veiculos/mina-mar.js e formiga-mar.js (src/game/nadadores.js).
// ============================================================================
export default {
  id: 'fase-6',
  nome: 'Fernando de Noronha',
  descricao: 'Debaixo d\'água, com o Netuno em modo mergulho.',
  mapa: 'noronha',
  musica: 'canion',
  cenaAntes: 'abertura-noronha',    // filme na primeira vez (v0.58.0)
  cenaVitoria: 'vitoria-tubarao',
  modo: 'ondas',
  veiculo: 'netuno',
  exige: { veiculo: 'netuno', melhoria: 'mergulho' },
  ajustesModo: { maxSimultaneos: 6, limiteTotal: true, ritmo: { lutaNoFim: 110, folga: 0.03, cheia: 0.12, intervalo: 1.9, pausa: 3.2, vazio: 0.8, vivos: 0 } },
  ondas: [
    { inimigos: [{ tipo: 'mina-mar', quantidade: 6 }], multiplicadorVida: 2.9, multiplicadorDano: 2.4 },
    { inimigos: [{ tipo: 'formiga-mar', quantidade: 9, grupo: 3 }], multiplicadorVida: 3, multiplicadorDano: 3 },
    { inimigos: [{ tipo: 'mina-mar', quantidade: 10 }, { tipo: 'formiga-mar', quantidade: 15, grupo: 3 }], multiplicadorVida: 4, multiplicadorDano: 8.5 },
    { inimigos: [{ tipo: 'formiga-mar', quantidade: 9, grupo: 3 }], descanso: 2.5, multiplicadorVida: 4, multiplicadorDano: 7 },
    { inimigos: [{ tipo: 'mina-mar', quantidade: 10 }, { tipo: 'formiga-mar', quantidade: 21, grupo: 3 }], multiplicadorVida: 9.5, multiplicadorDano: 12 },
    { inimigos: [{ tipo: 'mina-mar', quantidade: 8 }, { tipo: 'formiga-mar', quantidade: 12, grupo: 4 }], multiplicadorVida: 3.5, multiplicadorDano: 3.9 },
    { chefe: 'tubarao', multiplicadorVida: 1.3 }
  ],
  torres: [
    { tipo: 'torre-metralhadora', x: 112 },
    { tipo: 'torre-canhao', x: 196 },
    { tipo: 'torre-metralhadora', x: 292 },
    { tipo: 'torre-canhao', x: 388 },
    { tipo: 'torre-metralhadora', x: 476 },
    { tipo: 'torre-canhao', x: 556 }
  ],
  poderRecomendado: 175,
  recompensa: { diamantes: 2400, inimigos: 8 }
};

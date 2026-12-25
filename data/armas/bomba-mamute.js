// ============================================================================
// FICHA DE ARMA — bomba de gelo do Mamute (ataque bomba_gigante)
// Campos explicados em data/armas/canhao-tatu.js e data/armas/bomba-colosso.js.
// ============================================================================
export default {
  id: 'bomba-mamute',
  nome: 'Bomba de Gelo',
  sons: { tiro: 'bomba_lancamento', explosao: 'explosao_gigante' },

  velocidade: 42,
  gravidadeMult: 1,
  intervaloTiro: 1,
  dispersao: 0,
  tempoVida: 10,

  dano: 48,
  raioExplosao: 4.6,
  cratera: { raio: 3.3, profundidade: 0.8 },   // buraco no chão (metros)
  impulso: 45,

  projetil: { forma: 'bomba', raio: 0.55, cor: '#20344a', corRastro: '#8fd3ff' },

  explosao: { corFigura: '#a5d6f0', particulas: 70, cores: ['#ffffff', '#cfeeff', '#8fd3ff', '#4f6b8a'], tamanho: 0.6, tremor: 1, vibracao: 1 },
  disparo: { particulas: 14, estrela: 1.2, cor: '#cfeeff', vibracao: 0 }
};

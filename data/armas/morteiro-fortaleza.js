// ============================================================================
// FICHA DE ARMA — morteiro da Fortaleza (ataque bomba_gigante, várias por vez)
// Campos explicados em data/armas/canhao-tatu.js e data/armas/bomba-colosso.js.
// ============================================================================
export default {
  id: 'morteiro-fortaleza',
  nome: 'Morteiro da Fortaleza',
  sons: { tiro: 'bomba_lancamento', explosao: 'explosao_gigante' },

  velocidade: 40,
  gravidadeMult: 1,
  intervaloTiro: 1,
  dispersao: 0,
  tempoVida: 10,

  dano: 40,                // mais fraca que a bomba do Colosso, mas vem em dupla/trio
  raioExplosao: 4,
  cratera: { raio: 2.6, profundidade: 0.6 },   // buraco no chão (metros)
  impulso: 35,

  projetil: { raio: 0.45, cor: '#2d2418', corRastro: '#ffb347' },

  explosao: { particulas: 50, cores: ['#fff1a8', '#ffb347', '#d9822b', '#6b5a43'], tamanho: 0.5, tremor: 0.8, vibracao: 0.9 },
  disparo: { particulas: 12, cor: '#ffcf70', vibracao: 0 }
};

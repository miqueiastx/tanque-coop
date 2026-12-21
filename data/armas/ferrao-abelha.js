// ============================================================================
// FICHA DE ARMA — bico de cura da Abelha (drone do Jogador 2, v0.12.0)
// Campos explicados em data/armas/canhao-tatu.js. Tiro FRACO (a Abelha é a
// curandeira): gotinhas verdes rápidas, de perto.
// ============================================================================
export default {
  id: 'ferrao-abelha',
  nome: 'Bico de mel',
  sons: { tiro: 'abelha_tiro', explosao: 'impacto_bala' },

  velocidade: 36,
  gravidadeMult: 0.3,
  intervaloTiro: 0.14,
  dispersao: 4,
  recuo: 0,
  tempoVida: 1.1,          // ~40 m

  dano: 4.2,               // o Beija-flor: 6 a cada 0,12 s
  raioExplosao: 0.5,
  impulso: 0.4,

  projetil: { forma: 'bala', raio: 0.09, cor: '#d9ffc4', corRastro: '#5fe36a' },
  explosao: { particulas: 2, cores: ['#d9ffc4', '#5fe36a'], tamanho: 0.12, tremor: 0, vibracao: 0 },
  disparo: { particulas: 1, cor: '#9cff8a', vibracao: 0 }
};

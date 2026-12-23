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
  // v0.18.2: clarao = luz na boca do cano (raio em m, tempo em s); faiscas e gotas saem dali
  disparo: { particulas: 0, cor: '#9cff8a', vibracao: 0,
    clarao: { cor: '#5fe36a', miolo: '#eaffdf', raio: 0.3, tempo: 0.05 }, faiscas: { quantidade: 1, cor: '#9cff8a' },
    gotas: { quantidade: 2, cor: '#7df07a', tamanho: 0.08 } }
};

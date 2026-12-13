// ============================================================================
// FICHA DE ARMA — metralhadora do drone Beija-flor
// Campos explicados em data/armas/canhao-tatu.js.
// ============================================================================
export default {
  id: 'metralhadora-beija-flor',
  nome: 'Metralhadora',
  // Sons (ids de data/audio/efeitos.js). Apague uma linha para deixar silencioso.
  sons: { tiro: 'metralhadora_leve', explosao: 'impacto_bala' },

  velocidade: 42,
  gravidadeMult: 0.25,     // as balas quase não caem
  intervaloTiro: 0.12,
  dispersao: 3,
  recuo: 0,                // drone não é corpo físico; recuo não se aplica
  tempoVida: 2,

  dano: 6,
  raioExplosao: 0.5,
  impulso: 0.6,

  projetil: { forma: 'bala', raio: 0.08, cor: '#fff3b0', corRastro: '#ffd166' },

  explosao: { particulas: 3, cores: ['#fff3b0', '#ffb347'], tamanho: 0.12, tremor: 0, vibracao: 0 },
  disparo: { particulas: 1, cor: '#fff3b0', vibracao: 0 }
};

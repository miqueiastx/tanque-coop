// ============================================================================
// FICHA DE ARMA — metralhadora das torres leves
// Campos explicados em data/armas/canhao-tatu.js.
// ============================================================================
export default {
  id: 'metralhadora-torre',
  nome: 'Metralhadora da Torre',
  sons: { tiro: 'metralhadora_leve', explosao: 'impacto_bala' },

  velocidade: 34,
  gravidadeMult: 0.3,
  intervaloTiro: 0.16,     // entre os tiros de uma rajada (a pausa vem da ficha da torre)
  dispersao: 3,
  recuo: 0,
  tempoVida: 2.5,

  dano: 4,
  raioExplosao: 0.6,
  impulso: 0.5,

  projetil: { forma: 'bala', raio: 0.09, cor: '#ffe1a8', corRastro: '#ff9f5a' },

  explosao: { particulas: 3, cores: ['#ffe1a8', '#ff9f5a'], tamanho: 0.12, tremor: 0, vibracao: 0.2 },
  disparo: { particulas: 2, cor: '#ffcf7a', vibracao: 0 }
};

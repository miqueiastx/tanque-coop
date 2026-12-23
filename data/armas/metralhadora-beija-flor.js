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
  // v0.18.2: clarao = luz na boca do cano (raio em m, tempo em s); faiscas e gotas saem dali
  disparo: { particulas: 0, cor: '#fff3b0', vibracao: 0,
    clarao: { cor: '#ffc04a', miolo: '#fffbe0', raio: 0.3, tempo: 0.045 }, faiscas: { quantidade: 2, cor: '#ffd166' } }
};

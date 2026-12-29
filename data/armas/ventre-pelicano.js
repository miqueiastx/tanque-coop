// ============================================================================
// FICHA DE ARMA — canhão de baixo do Pelicano (Jogador 2, o copiloto). Campos explicados em data/armas/canhao-tatu.js.
// ============================================================================
export default {
  id: 'ventre-pelicano',
  nome: 'Canhão de Baixo',
  sons: { tiro: 'metralhadora_dupla', explosao: 'impacto_bala' },

  velocidade: 44,
  gravidadeMult: 0.2,
  intervaloTiro: 0.16,
  dispersao: 2.5,
  recuo: 0,
  tempoVida: 2,

  dano: 6.5,
  raioExplosao: 0.6,
  impulso: 0.8,

  projetil: { forma: 'bala', raio: 0.09, cor: '#fff3b0', corRastro: '#ffd166' },
  explosao: { particulas: 3, cores: ['#fff3b0', '#ffb347'], tamanho: 0.13, tremor: 0, vibracao: 0 },
  disparo: { particulas: 0, cor: '#fff3b0', vibracao: 0,
    clarao: { cor: '#ffc04a', miolo: '#fffbe0', raio: 0.32, tempo: 0.045 }, faiscas: { quantidade: 2, cor: '#ffd166' } }
};

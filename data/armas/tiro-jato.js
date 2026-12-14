// ============================================================================
// FICHA DE ARMA — canhão dos caças (especial da Lebre, apoio 'rajada')
// ============================================================================
export default {
  id: 'tiro-jato',
  nome: 'Tiro dos Caças',
  sons: { tiro: 'tiro_jato', explosao: 'impacto_bala' },

  velocidade: 55,
  gravidadeMult: 0,
  intervaloTiro: 0,        // o ritmo é o do voo (misseis / duração)
  dispersao: 0,
  tempoVida: 1.6,

  dano: 22,
  raioExplosao: 1.4,
  impulso: 4,

  projetil: { forma: 'bala', raio: 0.14, cor: '#fff3b0', corRastro: '#ffb347' },
  explosao: { particulas: 6, cores: ['#fff3b0', '#ffb347', '#ff5e3a'], tamanho: 0.2, tremor: 0.08, vibracao: 0 },
  disparo: { particulas: 0, cor: '#fff3b0', vibracao: 0 }
};

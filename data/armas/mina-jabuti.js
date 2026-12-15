// ============================================================================
// FICHA DE ARMA — mina do Jabuti (habilidade LB, tipo 'mina')
// A mina não voa: só os campos de explosão importam. Os outros ficam por
// obrigação do formato de arma.
// ============================================================================
export default {
  id: 'mina-jabuti',
  nome: 'Mina',
  sons: { explosao: 'mina_explosao' },

  velocidade: 0, gravidadeMult: 0, intervaloTiro: 0, dispersao: 0, tempoVida: 0,

  dano: 95,                // derruba um Besouro (80) de uma vez
  raioExplosao: 3.2,
  cratera: { raio: 2.2, profundidade: 0.45 },   // buraco no chão (metros)
  impulso: 34,             // joga o inimigo para cima

  projetil: { raio: 0.3, cor: '#6b6a4a', corRastro: '#ffe9a8' },
  explosao: { particulas: 34, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#7a6a50', '#4a3f30'], tamanho: 0.42, tremor: 0.5, vibracao: 0.6 },
  disparo: { particulas: 0, cor: '#ffd27a', vibracao: 0 }
};

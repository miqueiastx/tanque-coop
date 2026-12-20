// ============================================================================
// FICHA DE ARMA — estalinho (Chuva de Estalinhos, ativo do drone, v0.11.2)
// Bolinha de papel que estoura com estalo e faísca. Cai do drone numa curva
// calculada (src/game/efeitos-ativos.js). Dano de CADA estalinho; a habilidade
// diz quantos caem.
// ============================================================================
export default {
  id: 'estalinho',
  nome: 'Estalinho',
  sons: { explosao: 'estalinho' },

  velocidade: 0,           // a velocidade de saída é calculada para cair no alvo
  gravidadeMult: 1,
  intervaloTiro: 0,
  dispersao: 0,
  tempoVida: 3,

  dano: 12,                // 6 estalinhos = 72
  raioExplosao: 1.3,
  impulso: 1,

  projetil: { raio: 0.2, forma: 'bola', cor: '#fff3e0', detalhe: 'papel', corDetalhe: '#e23b3b', corRastro: '#ffe7a8' },
  explosao: { particulas: 4, cores: ['#fff3b0', '#ffd23f', '#e23b3b'], tamanho: 0.14, tremor: 0, vibracao: 0 },
  disparo: { particulas: 0, cor: '#fff3b0', vibracao: 0 }
};

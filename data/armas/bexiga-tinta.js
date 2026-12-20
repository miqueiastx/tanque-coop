// ============================================================================
// FICHA DE ARMA — bexiga de tinta (Bexiga de Tinta, ativo do drone, v0.11.2)
// O drone joga a bexiga no inimigo mais perto (o chefe primeiro). Ela estoura
// e pinta quem estiver no raio: o pintado leva mais dano de todos por alguns
// segundos. O efeito vem da habilidade (data/equipamentos/drone-ativos.js).
// ============================================================================
export default {
  id: 'bexiga-tinta',
  nome: 'Bexiga de Tinta',
  sons: { explosao: 'bexiga_splash' },

  velocidade: 0,           // a velocidade de saída é calculada para cair no alvo
  gravidadeMult: 1,
  intervaloTiro: 0,
  dispersao: 0,
  tempoVida: 3,

  dano: 0,                 // só pinta
  raioExplosao: 1.6,
  impulso: 0,

  projetil: { raio: 0.3, forma: 'bola', cor: '#8f5bff', detalhe: 'no', corDetalhe: '#6a3fd1', corRastro: '#d9c7ff' },
  explosao: { estilo: 'respingo', particulas: 0, cores: ['#8f5bff', '#ff5fa2', '#3fd1ff'], tamanho: 0.18, tremor: 0, vibracao: 0 },
  disparo: { particulas: 0, cor: '#d9c7ff', vibracao: 0 }
};

// ============================================================================
// FICHA DE ARMA — bola de chiclete (Chicletão, ativo do tanque, v0.11.2)
// Sai do cano, faz curva e explode em "ploft" rosa: não machuca (dano 0), mas
// gruda quem estiver no raio. O efeito (lentidão, tempo, cor) vem da habilidade
// (data/equipamentos/tanque-ativos.js, chiclete.habilidade.efeitoAlvo).
// ============================================================================
export default {
  id: 'chiclete',
  nome: 'Chiclete',
  sons: { tiro: 'chiclete_lancar', explosao: 'chiclete_ploft' },

  // mesmo arco do canhão (30 m/s, gravidade normal): a linha de mira vale para o chiclete
  velocidade: 30,
  gravidadeMult: 1,
  intervaloTiro: 0,
  dispersao: 0,
  tempoVida: 3,

  dano: 0,                 // só gruda
  raioExplosao: 3,         // metros: quem estiver aqui dentro fica grudado
  impulso: 0,

  projetil: { raio: 0.32, forma: 'bola', cor: '#ff7ab8', corRastro: '#ffc1dc' },
  explosao: { estilo: 'respingo', particulas: 0, cores: ['#ff7ab8', '#ffc1dc'], tamanho: 0.2, tremor: 0.1, vibracao: 0.1 },
  disparo: { particulas: 3, cor: '#ffc1dc', vibracao: 0.15 }
};

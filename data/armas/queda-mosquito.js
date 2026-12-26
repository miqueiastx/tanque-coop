// ============================================================================
// FICHA DE ARMA — queda do Mosquito-robô (data/veiculos/mosquito.js, bloco "voador.queda")
// Não voa: só os campos de explosão importam (os outros são obrigação do formato de arma).
// Ela é do time do jogador: machuca só os INIMIGOS que estão embaixo. O dano é o do centro e cai até zero na borda.
// ============================================================================
export default {
  id: 'queda-mosquito',
  nome: 'Queda do Mosquito',
  sons: { explosao: 'explosao_inimigo' },

  velocidade: 0, gravidadeMult: 0, intervaloTiro: 0, dispersao: 0, tempoVida: 0,

  dano: 30,
  raioExplosao: 2.5,
  impulso: 0,            // não empurra ninguém (nem o tanque)

  projetil: { raio: 0.3, cor: '#8c3b34', corRastro: '#ffb347' },
  explosao: { particulas: 20, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5e5e5e'], tamanho: 0.32, tremor: 0.2, vibracao: 0.2 },
  disparo: { particulas: 0, cor: '#ffb07a', vibracao: 0 }
};

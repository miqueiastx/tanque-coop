// ============================================================================
// FICHA DE ARMA — explosão da Mina flutuante e da Formiga-hélice (v0.55.0). Campos explicados em data/armas/bomba-formiga.js.
// ============================================================================
export default {
  id: 'bomba-mar',
  nome: 'Bomba do Mar',
  sons: { explosao: 'formiga_explode' },

  velocidade: 0, gravidadeMult: 0, intervaloTiro: 0, dispersao: 0, tempoVida: 0,

  dano: 62,              // no jogador, quando ela explode sozinha (x multiplicadorDano da onda)
  maximoTanque: 0.16,    // uma explosão nunca tira mais que esta fração da vida cheia
  danoInimigos: 46,      // nos outros inimigos, quando ela é destruída
  raioExplosao: 3.2,
  impulso: 8,

  projetil: { raio: 0.3, cor: '#3a3d3a', corRastro: '#ff8a65' },
  explosao: { particulas: 22, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5e5e5e'], tamanho: 0.34, tremor: 0.3, vibracao: 0.5 },
  disparo: { particulas: 0, cor: '#ffb07a', vibracao: 0 }
};

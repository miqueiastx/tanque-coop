// ============================================================================
// FICHA DE ARMA — bomba da Formiga (data/veiculos/formiga.js, bloco "bomba")
// Não voa: só os campos de explosão importam (os outros são obrigação do formato de arma).
// Os danos são os do centro e caem até zero na borda do raio (na base não caem: vale o número inteiro).
// ============================================================================
export default {
  id: 'bomba-formiga',
  nome: 'Bomba da Formiga',
  sons: { explosao: 'formiga_explode' },

  velocidade: 0, gravidadeMult: 0, intervaloTiro: 0, dispersao: 0, tempoVida: 0,

  dano: 70,              // no tanque, quando ela explode sozinha (x multiplicadorDano da onda)
  maximoTanque: 0.15,    // uma explosão nunca tira mais que esta fração da vida cheia do tanque (trio: no máximo 45%)
  danoBase: 40,          // na base (fase bônus), quando ela explode sozinha
  danoInimigos: 40,      // nos outros inimigos, quando ela é destruída
  raioExplosao: 3,
  cratera: { raio: 0.9, profundidade: 0.1 },    // só um arranhão no chão (metros)
  impulso: 9,                                   // empurrão leve

  projetil: { raio: 0.3, cor: '#3a3d3a', corRastro: '#ff8a65' },
  explosao: { particulas: 26, cores: ['#fff1a8', '#ffb347', '#ff5e3a', '#5e5e5e'], tamanho: 0.36, tremor: 0.35, vibracao: 0.6 },
  disparo: { particulas: 0, cor: '#ffb07a', vibracao: 0 }
};

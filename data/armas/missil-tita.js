// ============================================================================
// FICHA DE ARMA — mísseis do ombro do Robô Titã (arma principal, v0.13.0)
// Campos explicados em data/armas/canhao-tatu.js e missil-tatu.js.
// Míssil TELEGUIADO que erra de propósito às vezes (bloco "guiado" abaixo):
//   cone, alcance, curvaMaxima: como na mira do drone (procura o inimigo mais perto
//              da mira dentro do cone e curva até curvaMaxima graus/s)
//   acerto:    chance (0 a 1) de o míssil perseguir o alvo. 0,6 = 6 de cada 10;
//              os outros saem sem alvo, com um desvio extra de até "erro" graus.
//              Nada de acerto garantido: errar faz parte do Titã.
// ============================================================================
export default {
  id: 'missil-tita',
  nome: 'Míssil do Titã',
  sons: { tiro: 'missil_lancamento', explosao: 'explosao' },

  velocidade: 22,
  gravidadeMult: 0,        // voa reto (sem curva da gravidade)
  intervaloTiro: 0.8,      // o canhão do Tatu: 0,75
  dispersao: 3,
  recuo: 0,
  tempoVida: 2.6,          // ~57 m

  dano: 56,                // o canhão do Tatu: 40 (mas este erra 4 de cada 10)
  raioExplosao: 2.3,
  cratera: { raio: 1.1, profundidade: 0.2 },
  impulso: 7,

  guiado: { cone: 28, alcance: 42, curvaMaxima: 150, acerto: 0.6, erro: 9 },

  projetil: { raio: 0.15, forma: 'missil', comprimento: 0.85, cor: '#dfe3c8', corPonta: '#e04a3a',
    corRastro: '#f4f4f4', corChama: '#ffb347', rastro: 0.16 },
  explosao: { particulas: 16, cores: ['#ffe066', '#ff9f43', '#ff5e3a', '#6b6b6b'], tamanho: 0.3, tremor: 0.25, vibracao: 0.25 },
  disparo: { particulas: 6, cor: '#ffe9a8', vibracao: 0.3 }
};

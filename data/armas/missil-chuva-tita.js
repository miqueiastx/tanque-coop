// ============================================================================
// FICHA DE ARMA — mísseis da "Chuva de Mísseis" (especial Y do Robô Titã, v0.13.0)
// Caem do alto sobre a área à frente do Titã (habilidade 'chuva_misseis', veja
// data/veiculos/tita.js). Campos em data/armas/canhao-tatu.js.
//   fracaoChefe: no CHEFE, cada míssil faz só esta fração do dano (como as outras
//                habilidades, que valem menos no chefe). 0,5 = metade.
// ============================================================================
export default {
  id: 'missil-chuva-tita',
  nome: 'Míssil da chuva',
  sons: { tiro: 'missil_voo', explosao: 'explosao' },

  velocidade: 26,
  gravidadeMult: 0.3,
  intervaloTiro: 0,        // não usado (o ritmo é o da habilidade)
  dispersao: 0,
  tempoVida: 3,

  dano: 55,
  raioExplosao: 2.4,
  fracaoChefe: 0.5,
  cratera: { raio: 1.3, profundidade: 0.25 },
  impulso: 9,

  projetil: { raio: 0.16, forma: 'missil', comprimento: 1.0, cor: '#dfe3c8', corPonta: '#f2b33a',
    corRastro: '#f4f4f4', corChama: '#ffb347', rastro: 0.2 },
  explosao: { particulas: 14, cores: ['#ffe066', '#ff9f43', '#ff5e3a', '#6b6b6b'], tamanho: 0.32, tremor: 0.3, vibracao: 0.3 },
  disparo: { particulas: 0, cor: '#ffe9a8', vibracao: 0 }
};

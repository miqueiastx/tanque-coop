// ============================================================================
// AJUDA AO JOGADOR 2 (v0.56.0) — completa o que quem segura o segundo controle não faz, e some quando ele faz.
// ----------------------------------------------------------------------------
// Vale para todos os drones e para o copiloto do Pelicano, só com dois jogadores. Liga e desliga em Opções > Jogo.
// A regra está em src/game/ajuda-j2.js. Tempos em segundos.
// ============================================================================
export default {
  mira: {
    semAcertar: 3,      // há tantos segundos sem o drone acertar ninguém (com inimigo ao alcance), ele passa a mirar sozinho
    maoLivre: 2,        // mexeu no analógico ou apertou o tiro: volta para a mão na hora, e a ajuda espera este tempo
    cadencia: 0.5,      // fração da cadência do drone automático
    forca: 2            // vezes o dano do tiro dado pela ajuda
  },
  poderes: {
    quais: ['conserto', 'escudo'],   // nesta ordem; os outros poderes são sempre do Jogador 2
    vida: 0.4,          // com o tanque abaixo desta fração da vida...
    pulsa: 2.5,         // ...o botão pulsa grande por este tempo; ninguém apertou, o drone usa sozinho
    descanso: 1,        // depois de um poder, espera isto antes de pedir outro
    tamanho: 1.75,      // tamanho do botão pulsando (1 = o normal)
    balanco: 0.14, ritmo: 7, cor: '#ffd23f',
    som: 'estrela_2',   // apertou a tempo
    faiscas: 16
  },
  danoRecebido: 0.8     // com a ajuda ligada, o tanque leva esta parte do dano (de 0.8 a 1)
};

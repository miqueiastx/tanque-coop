// ============================================================================
// FICHA DA BASE ESPERANÇA — a estrutura que o jogador defende nas fases bônus
// "Defenda a Base" (data/bonus/defenda-*.js). Fica parada no chão, no lado
// esquerdo; os tiros e explosões dos inimigos a danificam (os dos jogadores não).
// Desenho por código (src/engine/base-defesa.js), no estilo do jogo.
// ============================================================================
export default {
  id: 'base-esperanca',
  nome: 'Base Esperança',
  vida: 1400,              // a base cai quando chega a 0 (a partida acaba; o jogador leva os diamantes)
  largura: 7,              // metros (a caixa que os tiros acertam)
  altura: 4.2,
  enterrar: 0.4,           // quanto o pé fica abaixo do chão
  cores: {
    parede: '#d9b98a', paredeClara: '#ecd3a6', paredeEscura: '#b48f5f',
    telhado: '#3f7fc4', telhadoClaro: '#6fa6e0', telhadoEscuro: '#2a5a8e',
    porta: '#7a4b2a', janela: '#ffe08a', bandeira: '#ffd91f', mastro: '#8e8070'
  }
};

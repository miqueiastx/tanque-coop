// ============================================================================
// QUALIDADE E DESEMPENHO (v0.8.2) — medidor na tela e perfis de qualidade.
// ----------------------------------------------------------------------------
// MEDIDOR: Opções > "Mostrar desempenho" (ou segure LB e depois View por
// 2 segundos; no teclado, F8). Mostra FPS, tempo de quadro (média e pior dos
// últimos 2 s), trabalho do jogo por quadro, partículas, projéteis, veículos,
// vozes de áudio e o que está acontecendo. Também guarda o PIOR quadro do
// último minuto e o que acontecia nele (para fotografar a TV).
// ============================================================================
export default {
  medidor: {
    janela: 2,            // segundos da média e do "pior" na primeira linha
    registro: 60,         // segundos do registro do pior quadro
    x: 24, y: 250,        // canto de cima/esquerda da caixa (tela 1920x1080)
    tamanho: 30,          // tamanho do texto (legível na TV)
    largura: 640,
    fundo: 'rgba(0,0,0,0.62)',
    cor: '#ffffff',
    corBom: '#7cff7c',    // tempo de quadro até "bom" ms
    corMedio: '#ffd54f',  // até "medio" ms
    corRuim: '#ff6e6e',   // acima
    bom: 17.5, medio: 34,
    // Atalho para ligar/desligar: segurar estes botões juntos por "segundos"
    // (4 = LB, 8 = View; aperte LB primeiro, para o View não trocar a tela cheia).
    atalho: { botoes: [4, 8], segundos: 2, tecla: 'F8' }
  },

  // Opções novas e seus valores padrão.
  padroes: {
    desempenho: false     // medidor desligado
  }
};

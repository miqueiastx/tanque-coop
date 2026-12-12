// ============================================================================
// MAPA DE FASES — a tela "Escolha a fase": uma ilustração de campo com um
// caminho tracejado ligando marcadores redondos numerados.
// ----------------------------------------------------------------------------
// Coordenadas em pixels da tela 1920x1080 (x cresce para a direita, y para
// baixo). O mapa pode ser mais largo que a tela: ele rola acompanhando a fase
// escolhida. Para uma fase nova: acrescente a fase em data/index.js (ordemFases)
// e o marcador dela aqui (e aumente "largura" se passar da borda).
// O direcional segue o caminho: aperte para o lado em que está o próximo marcador.
// ============================================================================
export default {
  largura: 1920,          // largura total do mapa (>= 1920; mais larga = rola)
  cenario: 'campos',      // imagens usadas na ilustração (data/cenarios)

  // Um marcador por fase (id da fase -> centro do marcador).
  marcadores: {
    'fase-1': { x: 360, y: 650 },
    'fase-2': { x: 960, y: 490 },
    'fase-3': { x: 1560, y: 650 }
  },
  raioMarcador: 64,

  // Ilustração (desenhada uma vez só, fora da tela)
  fundo: {
    montanhas: { escala: 0.8, topo: -150 },    // camada distante (imagem)
    campos: { escala: 0.8, topo: 250 },        // camada do meio (imagem)
    // Morros desenhados por código, de trás para a frente: altura do topo (y),
    // tamanho das ondas e cor.
    morros: [
      { y: 470, onda: 90, amplitude: 22, cor: '#9fc84a' },
      { y: 560, onda: 140, amplitude: 30, cor: '#88ab3d' },
      { y: 690, onda: 200, amplitude: 36, cor: '#7da13b' },
      { y: 860, onda: 260, amplitude: 30, cor: '#6f9339' }
    ]
  },

  // Decoração: objetos da folha (data/cenarios) com o pé em (x, y).
  decoracao: [
    { objeto: 'arvore', x: 120, y: 560, escala: 0.55 },
    { objeto: 'cipreste', x: 215, y: 545, escala: 0.5 },
    { objeto: 'casa', x: 600, y: 520, escala: 0.55 },
    { objeto: 'feno', x: 700, y: 760, escala: 0.4 },
    { objeto: 'cerca', x: 1250, y: 560, escala: 0.45 },
    { objeto: 'arvore', x: 1340, y: 555, escala: 0.5 },
    { objeto: 'cipreste', x: 1810, y: 560, escala: 0.55 },
    { objeto: 'pedra-grande', x: 1230, y: 820, escala: 0.45 },
    { objeto: 'arbusto', x: 1860, y: 860, escala: 0.5 },
    { objeto: 'placa', x: 230, y: 830, escala: 0.45 },
    { objeto: 'arbusto', x: 820, y: 900, escala: 0.45 },
    { objeto: 'pedra-pequena', x: 1680, y: 920, escala: 0.45 }
  ],

  // Caminho tracejado entre os marcadores
  caminho: {
    largura: 28, traco: 24, espaco: 50, curva: 90,   // curva: quanto o caminho faz "barriga" (px)
    cor: '#f3dca0', corBloqueado: '#cdbf9f'
  },

  // Cores dos marcadores por estado
  cores: {
    bloqueada: '#b9ad97',
    liberada: '#f6c453',
    concluida: '#6fb23f',
    chefe: '#e0533a'
  }
};

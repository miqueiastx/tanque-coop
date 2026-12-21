// ============================================================================
// MAPA DE FASES — a tela "Escolha a fase": uma ilustração que atravessa
// regiões (campos, deserto, neve) com um caminho tracejado ligando marcadores
// redondos numerados.
// ----------------------------------------------------------------------------
// Coordenadas em pixels da tela 1920x1080 (x cresce para a direita, y para
// baixo). O mapa pode ser mais largo que a tela: ele rola acompanhando a fase
// escolhida. Para uma fase nova: acrescente a fase em data/index.js (ordemFases)
// e o marcador dela aqui (e aumente "largura" se passar da borda).
// O direcional segue o caminho: aperte para o lado em que está o próximo marcador.
// ============================================================================
export default {
  largura: 1920,          // largura total do mapa (>= 1920; mais larga = rola)

  // Um marcador por fase (id da fase -> centro do marcador).
  marcadores: {
    'fase-1': { x: 360, y: 515 },     // v0.14.0: mais alto (o painel da fase cresceu: estrelas e fase bônus)
    'fase-2': { x: 960, y: 375 },
    'fase-3': { x: 1560, y: 515 }
  },
  raioMarcador: 64,

  // REGIÕES: o caminho atravessa paisagens diferentes, da esquerda para a direita.
  // Cada região vai até "ate" (px) e usa as imagens de um cenário (data/cenarios):
  //   ceu      = cor do céu atrás das imagens
  //   fundo    = camada distante; meio = camada do meio
  //              { imagem, escala, topo (px), deslocamento (px: qual pedaço da
  //              imagem aparece), veu (opcional: { cor, alfa }, como nos mapas) }
  //   morros   = cor de cada morro de "morros" (mesma ordem), nesta região
  // Para uma fase nova num cenário novo: aumente "largura", acrescente o marcador
  // e uma região no fim (a última vai até a borda).
  transicao: 260,         // px de mistura suave entre duas regiões vizinhas
  regioes: [
    {
      cenario: 'campos', ate: 660, ceu: '#61c1f1',
      fundo: { imagem: 'montanhas', escala: 0.8, topo: -150 },
      meio: { imagem: 'campos', escala: 0.8, topo: 250, deslocamento: 330 },
      morros: ['#9fc84a', '#88ab3d', '#7da13b', '#6f9339']
    },
    {
      cenario: 'canion', ate: 1260, ceu: '#f5b472',
      fundo: { imagem: 'fundo', escala: 0.8, topo: -170, deslocamento: 150 },
      meio: { imagem: 'meio', escala: 0.8, topo: 235, deslocamento: -330 },
      morros: ['#efc07a', '#e2aa65', '#d49453', '#c48046']
    },
    {
      cenario: 'neve', ate: 1920, ceu: '#b4d5e4',
      fundo: { imagem: 'fundo', escala: 0.8, topo: -170, deslocamento: -300, veu: { cor: '#33507e', alfa: 0.25 } },
      meio: { imagem: 'meio', escala: 0.8, topo: 240, deslocamento: 0, veu: { cor: '#3a5a88', alfa: 0.12 } },
      morros: ['#eef4fb', '#dbe7f3', '#c9d9ea', '#b4c7dd']
    }
  ],

  // Morros desenhados por código, de trás para a frente: altura do topo (y) e
  // tamanho das ondas (a cor vem de cada região).
  morros: [
    { y: 470, onda: 90, amplitude: 22 },
    { y: 560, onda: 140, amplitude: 30 },
    { y: 690, onda: 200, amplitude: 36 },
    { y: 860, onda: 260, amplitude: 30 }
  ],
  contornoMorros: 5,      // espessura do contorno dos morros (px)

  // Decoração: objetos das folhas (data/cenarios) com o pé em (x, y). O cenário
  // é o da região onde o objeto está (ou "cenario" para escolher outro).
  // espelhar: true = virado para o outro lado.
  decoracao: [
    // campos
    { objeto: 'arvore', x: 120, y: 560, escala: 0.55 },
    { objeto: 'cipreste', x: 215, y: 545, escala: 0.5 },
    { objeto: 'casa', x: 560, y: 535, escala: 0.5 },
    { objeto: 'feno', x: 610, y: 780, escala: 0.4 },
    { objeto: 'placa', x: 230, y: 830, escala: 0.45 },
    { objeto: 'arbusto', x: 470, y: 905, escala: 0.45 },
    // deserto
    { objeto: 'saguaro', x: 760, y: 560, escala: 0.5 },
    { objeto: 'caixa-dagua', x: 1205, y: 470, escala: 0.34 },
    { objeto: 'casa-adobe', x: 1060, y: 800, escala: 0.42 },
    { objeto: 'cacto-redondo', x: 1180, y: 790, escala: 0.4 },
    { objeto: 'pedra-grande', x: 800, y: 820, escala: 0.4 },
    { objeto: 'moita-seca', x: 880, y: 760, escala: 0.4 },
    // neve
    { objeto: 'pinheiro-grande', x: 1330, y: 470, escala: 0.4 },
    { objeto: 'pinheiro-pequeno', x: 1395, y: 475, escala: 0.36 },
    { objeto: 'cabana', x: 1790, y: 565, escala: 0.42 },
    { objeto: 'pinheiro-grande', x: 1880, y: 590, escala: 0.4, espelhar: true },
    { objeto: 'boneco-neve', x: 1720, y: 900, escala: 0.45 },
    { objeto: 'pedra-grande', x: 1340, y: 830, escala: 0.45 },
    { objeto: 'cristal-gelo', x: 1830, y: 930, escala: 0.4 }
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

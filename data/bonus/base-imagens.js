// ============================================================================
// GERADO por ferramentas/processar_base.py — NÃO edite à mão (rode o script:
//   python ferramentas/processar_cenario.py base).
// Onde cada vista da base ficou no atlas: atlas = [x, y, largura, altura];
// origem = canto de cima à esquerda da vista na imagem original (os pontos da
// ficha data/bonus/base-esperanca.js, bloco "imagem", estão nessas coordenadas).
// ============================================================================
export default {
  'base-esperanca': {
    arquivo: 'assets/bonus/base-esperanca.webp',
    largura: 620,
    altura: 1048,
    vistas: {
      intacta: {
        atlas: [3, 3, 600, 519],
        origem: [46, 124]
      },
      danificada: {
        atlas: [3, 528, 614, 514],
        origem: [690, 137]
      }
    }
  }
};

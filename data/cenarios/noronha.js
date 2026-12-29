// ============================================================================
// Imagens do cenário "noronha" (Fernando de Noronha, debaixo d'água, v0.55.0): tamanho em pixels e o "pé" de cada
// objeto (peX/peY de 0 a 1 dentro da imagem: o ponto que encosta na areia).
// ESCRITO À MÃO, como o do Rio: as imagens chegaram prontas e não há originais em imagens/.
// ferramentas/processar_cenario.py se recusa a mexer neste cenário.
// Tamanho natural: 78 px por metro (naufrágio e arco: 52). A tartaruga não fica no chão: nada no fundo (mapa, bloco "agua").
// ============================================================================
export default {
  id: 'noronha',
  camadas: {
    fundo: { arquivo: 'assets/cenarios/noronha/fundo.webp', largura: 1174, altura: 756 },
    meio: { arquivo: 'assets/cenarios/noronha/meio.webp', largura: 2160, altura: 500 }
  },
  objetos: {
    'coral-ramo': { arquivo: 'assets/cenarios/noronha/objetos/coral-ramo.webp', largura: 239, altura: 135, peX: 0.471, peY: 0.899 },
    'coral-ramo-roxo': { arquivo: 'assets/cenarios/noronha/objetos/coral-ramo-roxo.webp', largura: 262, altura: 141, peX: 0.433, peY: 0.911 },
    'coral-cerebro': { arquivo: 'assets/cenarios/noronha/objetos/coral-cerebro.webp', largura: 204, altura: 136, peX: 0.4, peY: 0.747 },
    'coral-tubos': { arquivo: 'assets/cenarios/noronha/objetos/coral-tubos.webp', largura: 213, altura: 149, peX: 0.509, peY: 0.905 },
    'coral-mesa': { arquivo: 'assets/cenarios/noronha/objetos/coral-mesa.webp', largura: 267, altura: 112, peX: 0.489, peY: 0.863 },
    'anemona': { arquivo: 'assets/cenarios/noronha/objetos/anemona.webp', largura: 125, altura: 107, peX: 0.516, peY: 0.866 },
    'algas': { arquivo: 'assets/cenarios/noronha/objetos/algas.webp', largura: 137, altura: 235, peX: 0.518, peY: 0.951 },
    'algas-altas': { arquivo: 'assets/cenarios/noronha/objetos/algas-altas.webp', largura: 142, altura: 256, peX: 0.521, peY: 0.955 },
    'ancora': { arquivo: 'assets/cenarios/noronha/objetos/ancora.webp', largura: 315, altura: 259, peX: 0.644, peY: 0.883 },
    'naufragio': { arquivo: 'assets/cenarios/noronha/objetos/naufragio.webp', largura: 624, altura: 324, peX: 0.488, peY: 0.871 },
    'pedras': { arquivo: 'assets/cenarios/noronha/objetos/pedras.webp', largura: 373, altura: 186, peX: 0.487, peY: 0.746 },
    'pedras-2': { arquivo: 'assets/cenarios/noronha/objetos/pedras-2.webp', largura: 389, altura: 183, peX: 0.464, peY: 0.742 },
    'arco': { arquivo: 'assets/cenarios/noronha/objetos/arco.webp', largura: 457, altura: 345, peX: 0.504, peY: 0.807 },
    'tartaruga': { arquivo: 'assets/cenarios/noronha/objetos/tartaruga.webp', largura: 286, altura: 106, peX: 0.507, peY: 0.418 }
  }
};

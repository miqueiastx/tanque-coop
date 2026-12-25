// ============================================================================
// GERADO por ferramentas/processar_cenario.py — NÃO edite à mão (rode o script).
// Imagens do cenário "campos": tamanho em pixels e o "pé" de cada objeto
// (peX/peY de 0 a 1 dentro da imagem: o ponto que encosta no chão).
// Onde e em que tamanho cada objeto aparece fica na ficha do mapa.
// ============================================================================
export default {
  id: 'campos',
  camadas: {
    montanhas: {
      arquivo: 'assets/cenarios/campos/fundo-montanhas.webp',
      largura: 1344,
      altura: 756
    },
    campos: {
      arquivo: 'assets/cenarios/campos/meio-campos.webp',
      largura: 904,
      altura: 384
    },
    'campos-sem-moinho': {
      arquivo: 'assets/cenarios/campos/meio-campos-sem-moinho.webp',
      largura: 904,
      altura: 384
    },
    'campos-alternado': {
      arquivo: 'assets/cenarios/campos/meio-campos-alternado.webp',
      largura: 1468,
      altura: 384
    }
  },
  objetos: {
    casa: {
      arquivo: 'assets/cenarios/campos/objetos/casa.webp',
      largura: 321,
      altura: 257,
      peX: 0.439,
      peY: 1.0
    },
    'casa-destruida': {
      arquivo: 'assets/cenarios/campos/objetos/casa-destruida.webp',
      largura: 328,
      altura: 244,
      peX: 0.601,
      peY: 1.0
    },
    arvore: {
      arquivo: 'assets/cenarios/campos/objetos/arvore.webp',
      largura: 235,
      altura: 273,
      peX: 0.496,
      peY: 1.0
    },
    cipreste: {
      arquivo: 'assets/cenarios/campos/objetos/cipreste.webp',
      largura: 103,
      altura: 294,
      peX: 0.495,
      peY: 1.0
    },
    arbusto: {
      arquivo: 'assets/cenarios/campos/objetos/arbusto.webp',
      largura: 186,
      altura: 127,
      peX: 0.487,
      peY: 1.0
    },
    cerca: {
      arquivo: 'assets/cenarios/campos/objetos/cerca.webp',
      largura: 202,
      altura: 108,
      peX: 0.366,
      peY: 1.0
    },
    'pedra-grande': {
      arquivo: 'assets/cenarios/campos/objetos/pedra-grande.webp',
      largura: 142,
      altura: 132,
      peX: 0.513,
      peY: 1.0
    },
    'pedra-pequena': {
      arquivo: 'assets/cenarios/campos/objetos/pedra-pequena.webp',
      largura: 98,
      altura: 79,
      peX: 0.445,
      peY: 1.0
    },
    feno: {
      arquivo: 'assets/cenarios/campos/objetos/feno.webp',
      largura: 175,
      altura: 128,
      peX: 0.307,
      peY: 1.0
    },
    placa: {
      arquivo: 'assets/cenarios/campos/objetos/placa.webp',
      largura: 142,
      altura: 180,
      peX: 0.449,
      peY: 1.0
    }
  }
};

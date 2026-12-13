// ============================================================================
// GERADO por ferramentas/processar_cenario.py — NÃO edite à mão (rode o script).
// Imagens do cenário "canion": tamanho em pixels e o "pé" de cada objeto
// (peX/peY de 0 a 1 dentro da imagem: o ponto que encosta no chão).
// Onde e em que tamanho cada objeto aparece fica na ficha do mapa.
// Reservados para a etapa de destruição (ainda sem uso): casa-adobe-destruida.
// ============================================================================
export default {
  id: 'canion',
  camadas: {
    fundo: {
      arquivo: 'assets/cenarios/canion/fundo.webp',
      largura: 1144,
      altura: 756
    },
    meio: {
      arquivo: 'assets/cenarios/canion/meio.webp',
      largura: 1104,
      altura: 397
    },
    'meio-alternado': {
      arquivo: 'assets/cenarios/canion/meio-alternado.webp',
      largura: 1444,
      altura: 397
    }
  },
  objetos: {
    'casa-adobe': {
      arquivo: 'assets/cenarios/canion/objetos/casa-adobe.webp',
      largura: 329,
      altura: 222,
      peX: 0.613,
      peY: 1.0
    },
    'casa-adobe-destruida': {
      arquivo: 'assets/cenarios/canion/objetos/casa-adobe-destruida.webp',
      largura: 379,
      altura: 233,
      peX: 0.487,
      peY: 1.0
    },
    'caixa-dagua': {
      arquivo: 'assets/cenarios/canion/objetos/caixa-dagua.webp',
      largura: 171,
      altura: 300,
      peX: 0.611,
      peY: 1.0
    },
    saguaro: {
      arquivo: 'assets/cenarios/canion/objetos/saguaro.webp',
      largura: 124,
      altura: 240,
      peX: 0.509,
      peY: 1.0
    },
    'cacto-redondo': {
      arquivo: 'assets/cenarios/canion/objetos/cacto-redondo.webp',
      largura: 94,
      altura: 101,
      peX: 0.494,
      peY: 1.0
    },
    'moita-seca': {
      arquivo: 'assets/cenarios/canion/objetos/moita-seca.webp',
      largura: 125,
      altura: 113,
      peX: 0.595,
      peY: 1.0
    },
    'roda-carroca': {
      arquivo: 'assets/cenarios/canion/objetos/roda-carroca.webp',
      largura: 159,
      altura: 161,
      peX: 0.495,
      peY: 1.0
    },
    'pedra-grande': {
      arquivo: 'assets/cenarios/canion/objetos/pedra-grande.webp',
      largura: 174,
      altura: 143,
      peX: 0.543,
      peY: 1.0
    },
    'pedra-pequena': {
      arquivo: 'assets/cenarios/canion/objetos/pedra-pequena.webp',
      largura: 117,
      altura: 92,
      peX: 0.441,
      peY: 1.0
    },
    barril: {
      arquivo: 'assets/cenarios/canion/objetos/barril.webp',
      largura: 108,
      altura: 148,
      peX: 0.5,
      peY: 1.0
    },
    placa: {
      arquivo: 'assets/cenarios/canion/objetos/placa.webp',
      largura: 132,
      altura: 196,
      peX: 0.405,
      peY: 1.0
    }
  }
};

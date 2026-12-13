// ============================================================================
// GERADO por ferramentas/processar_cenario.py — NÃO edite à mão (rode o script).
// Imagens do cenário "neve": tamanho em pixels e o "pé" de cada objeto
// (peX/peY de 0 a 1 dentro da imagem: o ponto que encosta no chão).
// Onde e em que tamanho cada objeto aparece fica na ficha do mapa.
// Reservados para a etapa de destruição (ainda sem uso): cabana-destruida.
// ============================================================================
export default {
  id: 'neve',
  camadas: {
    fundo: {
      arquivo: 'assets/cenarios/neve/fundo.webp',
      largura: 1144,
      altura: 756
    },
    meio: {
      arquivo: 'assets/cenarios/neve/meio.webp',
      largura: 1144,
      altura: 428
    },
    'meio-alternado': {
      arquivo: 'assets/cenarios/neve/meio-alternado.webp',
      largura: 1378,
      altura: 428
    }
  },
  objetos: {
    cabana: {
      arquivo: 'assets/cenarios/neve/objetos/cabana.webp',
      largura: 356,
      altura: 256,
      peX: 0.49,
      peY: 1.0
    },
    'cabana-destruida': {
      arquivo: 'assets/cenarios/neve/objetos/cabana-destruida.webp',
      largura: 356,
      altura: 244,
      peX: 0.627,
      peY: 1.0
    },
    'pinheiro-grande': {
      arquivo: 'assets/cenarios/neve/objetos/pinheiro-grande.webp',
      largura: 222,
      altura: 305,
      peX: 0.502,
      peY: 1.0
    },
    'pinheiro-pequeno': {
      arquivo: 'assets/cenarios/neve/objetos/pinheiro-pequeno.webp',
      largura: 164,
      altura: 226,
      peX: 0.527,
      peY: 1.0
    },
    'boneco-neve': {
      arquivo: 'assets/cenarios/neve/objetos/boneco-neve.webp',
      largura: 140,
      altura: 151,
      peX: 0.497,
      peY: 1.0
    },
    'cristal-gelo': {
      arquivo: 'assets/cenarios/neve/objetos/cristal-gelo.webp',
      largura: 139,
      altura: 151,
      peX: 0.513,
      peY: 1.0
    },
    'pedra-grande': {
      arquivo: 'assets/cenarios/neve/objetos/pedra-grande.webp',
      largura: 202,
      altura: 125,
      peX: 0.572,
      peY: 1.0
    },
    'pedra-pequena': {
      arquivo: 'assets/cenarios/neve/objetos/pedra-pequena.webp',
      largura: 153,
      altura: 90,
      peX: 0.614,
      peY: 1.0
    },
    treno: {
      arquivo: 'assets/cenarios/neve/objetos/treno.webp',
      largura: 276,
      altura: 88,
      peX: 0.374,
      peY: 1.0
    },
    cerca: {
      arquivo: 'assets/cenarios/neve/objetos/cerca.webp',
      largura: 343,
      altura: 115,
      peX: 0.477,
      peY: 1.0
    }
  }
};

// ============================================================================
// GERADO por ferramentas/processar_cenario.py — NÃO edite à mão (rode o script).
// Imagens do cenário "ponte": tamanho em pixels e o "pé" de cada objeto
// (peX/peY de 0 a 1 dentro da imagem: o ponto que encosta no chão).
// Onde e em que tamanho cada objeto aparece fica na ficha do mapa.
// Versões destruídas (usadas por data/destruicao.js): carro-destruido, van-destruida, onibus-destruido.
// ============================================================================
export default {
  id: 'ponte',
  camadas: {
    fundo: {
      arquivo: 'assets/cenarios/ponte/fundo.webp',
      largura: 1104,
      altura: 756
    },
    costa: {
      arquivo: 'assets/cenarios/ponte/costa.webp',
      largura: 1060,
      altura: 595
    },
    convento: {
      arquivo: 'assets/cenarios/ponte/convento.webp',
      largura: 660,
      altura: 285
    }
  },
  objetos: {
    carro: {
      arquivo: 'assets/cenarios/ponte/objetos/carro.webp',
      largura: 223,
      altura: 102,
      peX: 0.513,
      peY: 1.0
    },
    van: {
      arquivo: 'assets/cenarios/ponte/objetos/van.webp',
      largura: 237,
      altura: 121,
      peX: 0.549,
      peY: 1.0
    },
    onibus: {
      arquivo: 'assets/cenarios/ponte/objetos/onibus.webp',
      largura: 282,
      altura: 127,
      peX: 0.483,
      peY: 1.0
    },
    barreira: {
      arquivo: 'assets/cenarios/ponte/objetos/barreira.webp',
      largura: 190,
      altura: 120,
      peX: 0.24,
      peY: 1.0
    },
    poste: {
      arquivo: 'assets/cenarios/ponte/objetos/poste.webp',
      largura: 116,
      altura: 240,
      peX: 0.145,
      peY: 1.0
    },
    cones: {
      arquivo: 'assets/cenarios/ponte/objetos/cones.webp',
      largura: 217,
      altura: 168,
      peX: 0.501,
      peY: 1.0
    },
    placa: {
      arquivo: 'assets/cenarios/ponte/objetos/placa.webp',
      largura: 205,
      altura: 225,
      peX: 0.505,
      peY: 1.0
    },
    barril: {
      arquivo: 'assets/cenarios/ponte/objetos/barril.webp',
      largura: 122,
      altura: 197,
      peX: 0.502,
      peY: 1.0
    },
    pneus: {
      arquivo: 'assets/cenarios/ponte/objetos/pneus.webp',
      largura: 239,
      altura: 150,
      peX: 0.412,
      peY: 1.0
    },
    caixa: {
      arquivo: 'assets/cenarios/ponte/objetos/caixa.webp',
      largura: 195,
      altura: 160,
      peX: 0.443,
      peY: 1.0
    },
    pilar: {
      arquivo: 'assets/cenarios/ponte/objetos/pilar.webp',
      largura: 348,
      altura: 691,
      peX: 0.499,
      peY: 1.0
    },
    'carro-destruido': {
      arquivo: 'assets/cenarios/ponte/objetos/carro-destruido.webp',
      largura: 223,
      altura: 102,
      peX: 0.513,
      peY: 1.0
    },
    'van-destruida': {
      arquivo: 'assets/cenarios/ponte/objetos/van-destruida.webp',
      largura: 237,
      altura: 121,
      peX: 0.549,
      peY: 1.0
    },
    'onibus-destruido': {
      arquivo: 'assets/cenarios/ponte/objetos/onibus-destruido.webp',
      largura: 282,
      altura: 127,
      peX: 0.483,
      peY: 1.0
    }
  }
};

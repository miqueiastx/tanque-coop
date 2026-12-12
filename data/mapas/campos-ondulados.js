// ============================================================================
// FICHA DE MAPA — "Campos Ondulados"
// ----------------------------------------------------------------------------
// O terreno é gerado por conta própria a partir destes números. A mesma
// "semente" sempre gera os mesmos morros; troque a semente para outro relevo.
// ============================================================================
export default {
  id: 'campos-ondulados',
  nome: 'Campos Ondulados',

  gravidade: 12,           // força da gravidade (a Terra seria 9,8; mais = tudo cai mais rápido)
  atritoChao: 0.9,         // aderência do chão

  terreno: {
    semente: 7,            // qualquer número inteiro
    comprimento: 1500,     // tamanho do mapa em metros (inimigos sempre surgem à frente; perto do fim, antes da parede)
    resolucao: 1,          // distância entre pontos do chão (menor = mais detalhe, mais pesado)
    alturaBase: 0,         // altura média do chão
    inicioPlano: 25,       // metros planos no começo, onde o tanque nasce
    transicao: 30,         // metros para o plano virar morro aos poucos
    paredeBorda: 12,       // metros de subida íngreme nas duas pontas do mapa (para ninguém cair)
    // Camadas de morros somadas. Morros grandes e lentos + morrinhos rápidos.
    //   amplitude = altura dos morros; comprimentoOnda = largura de cada morro
    camadas: [
      { amplitude: 7, comprimentoOnda: 60 },
      { amplitude: 2.5, comprimentoOnda: 18 },
      { amplitude: 0.6, comprimentoOnda: 5 }
    ]
  },

  posicaoInicial: 14,      // onde o tanque do jogador nasce (metros a partir da esquerda)

  cores: {
    ceuTopo: '#6ec6ff',
    ceuBase: '#d8f1ff',
    morrosFundo: '#9fd3b5', // morros distantes (só decoração)
    chao: '#8a5a35',
    chaoBorda: '#6cc24a',   // faixa de grama em cima do chão
    larguraBorda: 0.35
  },

  // Morros distantes do fundo (só visual, não têm física).
  fundo: { amplitude: 6, comprimentoOnda: 45, altura: 4, paralaxe: 0.4 }
};

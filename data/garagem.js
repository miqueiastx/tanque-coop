// ============================================================================
// GARAGEM — tela de compra de tanques e melhorias (menu principal > Garagem).
// ----------------------------------------------------------------------------
// O que cada tanque custa, os atributos das barras e as melhorias ficam no
// bloco "garagem" de cada ficha (data/veiculos/*.js e data/suportes/*.js).
// Aqui ficam: a ordem das páginas, o fundo, onde fica a plataforma na imagem,
// os preços padrão das melhorias e a aparência da tela.
// ============================================================================
export default {
  // Páginas, na ordem do direcional ◀ ▶. O drone é a última página.
  tanques: ['tatu', 'jabuti', 'lebre'],
  drone: 'beija-flor',

  // Fundo: imagem processada por ferramentas/processar_cenario.py (data/cenarios/garagem.js).
  fundo: { cenario: 'garagem', camada: 'hangar', corReserva: '#6f7a68' },
  // Plataforma giratória na imagem (frações da tela: 0 = esquerda/topo, 1 = direita/base).
  //   x, y = centro da superfície da plataforma; largura = largura da elipse.
  plataforma: { x: 0.5, y: 0.83, largura: 0.5, altura: 0.11 },
  // Veículo em cima da plataforma: pixels por metro (zoom), com limite de largura
  // (o veículo maior encolhe para caber), balanço e giro leve.
  veiculo: {
    pixelsPorMetro: 150,
    larguraMaxima: 760,     // px: nenhum veículo passa disto
    balanco: 4,             // px de sobe-e-desce
    velocidadeBalanco: 1.6, // ciclos por segundo (x 2π)
    giroCano: 12,           // graus que o cano sobe e desce devagar
    tempoTroca: 0.45        // segundos da "virada" ao trocar de página (a plataforma gira)
  },
  // Drone na página dele: escala = zoom em relação ao dos tanques; altura = px acima da plataforma.
  droneGrande: { escala: 1.7, altura: 270 },

  // Barras de atributo (vida, ataque, velocidade): valores das fichas de 0 a "escala".
  escalaAtributos: 10,

  // Preço padrão de cada nível das melhorias (1 → 5), em diamantes.
  // Uma melhoria pode ter "custos" próprios na ficha para trocar estes.
  // Referência de ganho: uma fase dá de ~220 a ~490 diamantes.
  custosPadrao: [50, 100, 175, 275, 400],

  // Sons (ids de data/audio/efeitos.js)
  sons: { comprar: 'garagem_compra', melhorar: 'garagem_melhoria', negado: 'garagem_negado', trocar: 'garagem_troca' },

  // Festa da compra/melhoria: faíscas de solda e chave inglesa girando.
  festa: {
    duracao: 1.4,           // segundos
    faiscas: 70,            // quantas faíscas
    coresFaisca: ['#fff3b0', '#ffd23f', '#ff9f43', '#ffffff'],
    tempoDiamantes: 0.9     // segundos do contador de diamantes descendo
  }
};

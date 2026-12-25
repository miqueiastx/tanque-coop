// ============================================================================
// FICHA DE MAPA — "Cânion Dourado" (fase 2: deserto)
// Campos explicados em data/mapas/campos-ondulados.js.
// Mais acidentado: morros mais altos e vales mais fundos (cuidado: rampas
// muito íngremes — amplitude grande com comprimentoOnda curto — o tanque não sobe).
// ============================================================================
export default {
  id: 'canion-dourado',
  nome: 'Cânion Dourado',

  gravidade: 12,
  atritoChao: 0.85,        // areia: um pouco menos de aderência

  terreno: {
    semente: 31,
    comprimento: 1500,
    resolucao: 1,
    alturaBase: 0,
    inicioPlano: 25,
    transicao: 25,
    paredeBorda: 12,
    camadas: [
      { amplitude: 10, comprimentoOnda: 80 },   // morros mais altos que nos Campos (rampa máx. ~29°)...
      { amplitude: 2, comprimentoOnda: 20 },    // ...mas que o tanque ainda sobe
      { amplitude: 0.5, comprimentoOnda: 5 }
    ]
  },

  posicaoInicial: 14,

  cores: {
    ceuTopo: '#f7a64b',
    ceuBase: '#ffe2a6',
    morrosFundo: '#c9733f',  // paredões do cânion ao longe
  },

  // Chão estilizado (campos explicados em data/mapas/campos-ondulados.js): areia por cima, rocha embaixo.
  chao: {
    poeira: '#cf955f',     // poeira das rodas, quedas e pousos (data/efeitos.js)
    profundidade: 4.2,
    // cores tiradas das imagens do cenário: areia clara por cima, terra alaranjada e rocha embaixo
    grama: { cor: '#ebb56f', corClara: '#f7cf8f', corEscura: '#b97a45', espessura: 0.45, brilho: 0.14, gomo: 1.1, gomoFundo: 0.12 },
    camadas: [
      { profundidade: 0, cor: '#d4884e' },
      { profundidade: 1.5, cor: '#bd6a3c' },
      { profundidade: 2.9, cor: '#94492a' }
    ],
    pedrinhas: { espaco: 1.8, chance: 0.4, raio: [0.12, 0.3], cor: '#e7a56c' },
    tufos: { espaco: 4, chance: 0.25, altura: 0.38, largura: 0.28, cor: '#a8a050' },
    // Cratera (data/destruicao.js): terra revirada no fundo (espessura em metros), chamuscado,
    // rachaduras e as cores dos grãos que espirram.
    cratera: { terra: '#8a4426', queimado: '#2a1710', rachadura: '#4a2415', espessura: 0.4,
      respingo: ['#d4884e', '#bd6a3c', '#ebb56f', '#94492a'] }
  },

  // Morros e sol desenhados por código: só aparecem se o bloco "paisagem" for retirado.
  fundo: { amplitude: 9, comprimentoOnda: 30, altura: 7, paralaxe: 0.35 },
  sol: { x: 1500, y: 190, raio: 90, cor: '#fff3c4', brilho: 'rgba(255, 220, 140, 0.35)' },

  // PAISAGEM COM IMAGENS (data/cenarios/canion.js). Campos explicados em
  // data/mapas/campos-ondulados.js; "veu" (opcional) em data/mapas/picos-gelados.js.
  paisagem: {
    cenario: 'canion',
    ceu: '#f5b472',
    camadas: [
      // céu dourado + mesas ao longe. 1144 x 1,7 = 1945 px: mais larga que a tela,
      // então as mesas e os arcos pequenos nunca aparecem duas vezes juntos.
      { imagem: 'fundo', escala: 1.7, topo: -330, paralaxe: 0.05, paralaxeAltura: 0.03, preencherAbaixo: '#bd6541' },
      // 'meio-alternado' = imagem inteira (com o arco grande) + trecho sem arco:
      // um arco a cada 1444 x 1,4 = 2022 px, nunca dois na mesma tela.
      { imagem: 'meio-alternado', escala: 1.4, topo: 430, paralaxe: 0.2, paralaxeAltura: 0.13, preencherAbaixo: '#db9e5f' }
    ],
    // Objetos (regras em data/mapas/campos-ondulados.js). "casa-adobe-destruida"
    // entra sozinha quando a casa desaba (data/destruicao.js).
    objetos: {
      afundar: 0.3,
      ppmReferencia: 42,
      frente: { topoAcimaDoChao: -0.05, alturaMaxima: 1.1 },
      lista: [
        { objeto: 'placa', x: 22, escala: 0.6, camada: 'atras' },
        { objeto: 'saguaro', x: 5, escala: 0.95, camada: 'atras' },
        { objeto: 'barril', x: 33, escala: 0.5, camada: 'atras' },
        { objeto: 'casa-adobe', x: 56, escala: 0.9, camada: 'atras' },
        { objeto: 'caixa-dagua', x: 67, escala: 0.85, camada: 'atras' },
        { objeto: 'pedra-pequena', x: 44, escala: 0.55, camada: 'frente' }
      ],
      espalhar: {
        semente: 37, inicio: 80, fim: 1480, distancia: [9, 22],
        opcoes: [
          { objeto: 'saguaro', peso: 5, escala: [0.75, 1.05], camada: 'atras', espelhar: true },
          { objeto: 'cacto-redondo', peso: 3, escala: [0.6, 0.8], camada: 'atras', espelhar: true },
          { objeto: 'moita-seca', peso: 3, escala: [0.55, 0.75], camada: 'atras', espelhar: true },
          { objeto: 'pedra-grande', peso: 3, escala: [0.6, 0.85], camada: 'atras', espelhar: true },
          { objeto: 'casa-adobe', peso: 1.2, escala: [0.8, 0.95], camada: 'atras', espelhar: true },
          { objeto: 'caixa-dagua', peso: 0.8, escala: [0.75, 0.9], camada: 'atras', espelhar: true },
          { objeto: 'roda-carroca', peso: 1.2, escala: [0.45, 0.55], camada: 'atras' },
          { objeto: 'barril', peso: 1.2, escala: [0.45, 0.55], camada: 'atras', espelhar: true },
          { objeto: 'placa', peso: 0.6, escala: [0.55, 0.6], camada: 'atras' },
          { objeto: 'moita-seca', peso: 1.5, escala: [0.4, 0.5], camada: 'frente', espelhar: true },
          { objeto: 'pedra-pequena', peso: 1.5, escala: [0.45, 0.6], camada: 'frente', espelhar: true }
        ]
      }
    }
  },

  // Clima (opcional): partículas na tela. tipo 'poeira' anda de lado; 'neve' cai.
  clima: { tipo: 'poeira', quantidade: 40, cor: 'rgba(255, 230, 180, 0.55)', velocidade: 220, tamanho: 3 }
};

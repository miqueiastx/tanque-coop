// ============================================================================
// FICHA DE MAPA — "Fernando de Noronha" (fase 6: debaixo d'água, v0.55.0)
// Campos comuns explicados em data/mapas/campos-ondulados.js, terceira-ponte.js e orla-do-rio.js. Só aqui:
//   agua                       a fase é debaixo d'água (src/game/agua.js): movimento, tiros, bolhas, sons e a tartaruga
//   chao.ponte.estilo 'areia'  areia com ondinhas (src/engine/chao-areia.js); nada cava, só deixa marca
//   paisagem.camadas: espelhar  a imagem não tem emenda: uma cópia sim, outra não, virada
//   paisagem.objetos.balancar  plantas que balançam com a água
// ============================================================================
export default {
  id: 'noronha',
  nome: 'Fernando de Noronha',
  gravidade: 12,
  atritoChao: 0.9,

  terreno: {
    semente: 73, comprimento: 640, resolucao: 1, alturaBase: 0, paredeBorda: 4,
    fimDoTanque: { onda: 50, chefe: 26 },
    ponte: { inicio: 25, fim: 25, rampa: 0.6, junta: 20, ondulacao: 0.03, ondas: { altura: 2.1, comprimento: 74 } }
  },
  posicaoInicial: 14,
  cores: { ceuTopo: '#5cc4cf', ceuBase: '#1c6f92', morrosFundo: '#2c7f9b' },

  agua: {
    // Só veículo que vira submarino joga aqui (hoje, o Pelicano). Números em relação ao voo dele no ar (data/veiculos/pelicano.js, "voo").
    nave: { velocidade: 0.76, subida: 0.78, resposta: 0.48, inclinar: 1.3, altura: [1.7, 8.5] },
    tiros: 0.62,             // velocidade de tudo o que é atirado (o caminho do tiro é o mesmo; só vai mais devagar)
    corBolha: '#e1faff',
    rastro: { bala: 0.13, tiro: 0.05 },   // segundos entre as bolhas do rastro: das balas pequenas e dos outros tiros
    helice: 0.09,            // segundos entre as bolhas da hélice
    tinta: 'rgba(16,96,140,0.13)',        // cor da água por cima de tudo
    som: { efeitos: 1500, musica: 1900 }, // sons abafados: só passa o que está abaixo destes hertz
    // quem passeia no fundo: tamanho, altura na tela (0 = topo, 1 = embaixo), px por segundo e paralaxe
    passeio: { objeto: 'tartaruga', escala: 1.05, altura: 0.27, sobe: 26, velocidade: 58, paralaxe: 0.3, volta: 3100, comeca: 1750 }
  },
  clima: { tipo: 'bolhas', quantidade: 34, cor: 'rgba(225, 250, 255, 0.5)', velocidade: 62, tamanho: 13 },

  chao: {
    poeira: '#d8cda0', poeiraQuanto: 0.7,
    ponte: {
      estilo: 'areia',
      espessura: 6, abaixo: '#5f8a88',
      asfalto: { atras: 0.55, frente: 0.5 },     // de onde a onde fica a marca de uma explosão (metros acima e abaixo da linha)
      areia: { cor: '#d9cf9c', clara: '#efe6ba', funda: '#7fa196', sulco: '#a59f77', onda: 1.9, fileiras: 6, altura: 3.4 }
    },
    cratera: { terra: '#c9be8c', queimado: '#4d5a55', rachadura: '#8d8a68', espessura: 0.4,
      respingo: ['#efe6ba', '#d9cf9c', '#a59f77', '#e1faff'] }
  },

  fundo: { amplitude: 6, comprimentoOnda: 40, altura: 3, paralaxe: 0.35 },
  voadores: { halo: { cor: '#d6fbff', forca: 0.3, largura: 5.4, altura: 4.4 } },

  paisagem: {
    cenario: 'noronha',
    ceu: '#5cc4cf',
    camadas: [
      { imagem: 'fundo', escala: 1.75, topo: -150, paralaxe: 0.04, paralaxeAltura: 0.015, espelhar: true, preencherAbaixo: '#1a6187' },
      { imagem: 'meio', escala: 1.3, topo: 270, paralaxe: 0.18, paralaxeAltura: 0.035, preencherAbaixo: '#7da79c' }
    ],
    objetos: {
      afundar: 0, ppmReferencia: 42,
      naPista: { atras: 0.24, frente: -0.62, inclinar: ['naufragio', 'pedras', 'pedras-2', 'ancora', 'coral-mesa'] },
      balancar: ['algas', 'algas-altas', 'anemona'],
      frente: { alturaMaxima: 1.1 },
      lista: [
        { objeto: 'coral-ramo', x: 7, escala: 0.62, camada: 'atras' },
        { objeto: 'algas-altas', x: 13, escala: 0.7, camada: 'atras' },
        { objeto: 'pedras', x: 22, escala: 0.58, camada: 'atras' },
        { objeto: 'coral-tubos', x: 30, escala: 0.6, camada: 'atras' },
        { objeto: 'naufragio', x: 47, escala: 0.95, camada: 'atras' },
        { objeto: 'algas', x: 57, escala: 0.62, camada: 'atras' },
        { objeto: 'arco', x: 250, escala: 0.95, camada: 'atras' },
        { objeto: 'naufragio', x: 415, escala: 0.95, camada: 'atras', espelhar: true },
        { objeto: 'arco', x: 604, escala: 0.95, camada: 'atras' },
        { objeto: 'pedras-2', x: 618, escala: 0.8, camada: 'atras' },
        { objeto: 'pedras', x: 629, escala: 0.85, camada: 'atras' }
      ],
      espalhar: {
        semente: 31, inicio: 62, fim: 598, distancia: [4, 11],
        opcoes: [
          { objeto: 'algas-altas', peso: 2, escala: [0.6, 0.8], camada: 'atras', espelhar: true },
          { objeto: 'algas', peso: 2, escala: [0.55, 0.7], camada: 'atras', espelhar: true },
          { objeto: 'coral-ramo', peso: 1.6, escala: [0.55, 0.7], camada: 'atras', espelhar: true },
          { objeto: 'coral-ramo-roxo', peso: 1.6, escala: [0.55, 0.7], camada: 'atras', espelhar: true },
          { objeto: 'coral-cerebro', peso: 1.1, escala: [0.55, 0.65], camada: 'atras', espelhar: true },
          { objeto: 'coral-tubos', peso: 1.3, escala: [0.55, 0.65], camada: 'atras', espelhar: true },
          { objeto: 'coral-mesa', peso: 1.1, escala: [0.55, 0.65], camada: 'atras', espelhar: true },
          { objeto: 'anemona', peso: 1.2, escala: [0.5, 0.6], camada: 'atras', espelhar: true },
          { objeto: 'pedras', peso: 0.9, escala: [0.5, 0.65], camada: 'atras', espelhar: true },
          { objeto: 'pedras-2', peso: 0.9, escala: [0.5, 0.65], camada: 'atras', espelhar: true },
          { objeto: 'ancora', peso: 0.4, escala: [0.5, 0.55], camada: 'atras', espelhar: true },
          { objeto: 'anemona', peso: 0.7, escala: [0.4, 0.45], camada: 'frente', espelhar: true },
          { objeto: 'coral-mesa', peso: 0.6, escala: [0.4, 0.45], camada: 'frente', espelhar: true }
        ]
      }
    }
  }
};

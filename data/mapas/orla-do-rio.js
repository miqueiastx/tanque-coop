// ============================================================================
// FICHA DE MAPA — "Orla do Rio" (fase 5: calçadão à beira da baía, noite de lua cheia)
// Campos comuns explicados em data/mapas/campos-ondulados.js e terceira-ponte.js. Só aqui (v0.35.0):
//   terreno.ponte.ondas        lombadas largas e baixas no lugar da subida única
//   voadores.halo              mancha clara atrás dos inimigos voadores, para o corpo escuro aparecer no céu da noite
//   chao.ponte.estilo 'orla'   calçadão (src/engine/chao-orla.js); "abaixo" = cor até o fim da tela (= rua.cor)
// ============================================================================
export default {
  id: 'orla-do-rio',
  nome: 'Orla do Rio',
  gravidade: 12,
  atritoChao: 0.9,

  terreno: {
    semente: 61, comprimento: 900, resolucao: 1, alturaBase: 0, paredeBorda: 4,
    fimDoTanque: { onda: 50, chefe: 26 },
    ponte: { inicio: 25, fim: 25, rampa: 0.6, junta: 20, ondulacao: 0.01, ondas: { altura: 1.5, comprimento: 90 } }
  },
  posicaoInicial: 14,
  cores: { ceuTopo: '#171a3f', ceuBase: '#3a3f78', morrosFundo: '#26304f' },

  chao: {
    poeira: '#b9b4a8', poeiraQuanto: 0.4,
    ponte: {
      estilo: 'orla',
      espessura: 6, abaixo: '#34354a',           // a mesma cor da rua: a emenda não aparece
      asfalto: { atras: 0.42, frente: 0.5, cor: '#a39c93', corClara: '#bcb4a8' },          // o piso liso
      faixa: { cor: '#d8cfbe', largura: 0.08, cada: 4, traco: 2 },
      concreto: { cor: '#8f8a86', corClara: '#aaa49c', corEscura: '#66626a', aba: 0.3 },     // o meio-fio
      mureta: { altura: 0.6, placa: 3, cor: '#8d857c', corClara: '#b3aa9c', corEscura: '#6d6768' },
      junta: { cada: 20, cor: '#4a4650', metal: '#7d7a80' },
      // v0.50.1: calçadão de ondas grandes; "noite" escurece o piso todo e "luz" é a mancha de cada poste (paisagem.objetos.ritmo: mesmos inicio, fim e cada)
      mosaico: { altura: 2.35, onda: 4.6, meioFio: 0.4, clara: '#d3ccbf', escura: '#2f2d3a', noite: 'rgba(26,28,74,0.26)' },
      luz: { inicio: 8, fim: 892, cada: 24, largura: 6.5, altura: 2.1, cor: '#ffb45a', forca: 0.42 },
      rua: { cor: '#34354a' }
    },
    cratera: { terra: '#77706a', queimado: '#17131a', rachadura: '#2c2830', espessura: 0.4,
      respingo: ['#c9c3ba', '#a39c93', '#66626a', '#3b3a47'] }
  },

  fundo: { amplitude: 6, comprimentoOnda: 40, altura: 3, paralaxe: 0.35 },

  // leitura à noite: mancha clara atrás de quem voa (cor, força de 0 a 1 e tamanho em metros)
  voadores: { halo: { cor: '#a9bcff', forca: 0.42, largura: 7, altura: 5 } },

  paisagem: {
    cenario: 'rio',
    ceu: '#1b1f47',
    // A pintura do meio termina num piso cinza (da linha 395 em diante): "topo" a deixa baixa o bastante para
    // a mureta esconder esse piso em toda a pista (medido em partidas: faltavam até 95 px com topo 205).
    camadas: [
      { imagem: 'fundo', escala: 1.75, topo: -90, paralaxe: 0.04, paralaxeAltura: 0.015, preencherAbaixo: '#17263e' },
      { imagem: 'meio-alternado', escala: 1.55, topo: 315, paralaxe: 0.16, paralaxeAltura: 0.035, preencherAbaixo: '#4b4741' }
    ],
    objetos: {
      afundar: 0, ppmReferencia: 42,
      naPista: { atras: 0.34, frente: -0.42, inclinar: ['barreira', 'banco', 'barco', 'pranchas', 'guarda-sol'] },
      frente: { alturaMaxima: 0.75 },
      ritmo: [{ objeto: 'poste', inicio: 8, fim: 892, cada: 24, escala: 0.76, camada: 'atras' }],
      lista: [
        { objeto: 'banco', x: 20, escala: 0.33, camada: 'atras' },
        { objeto: 'coqueiro', x: 26, escala: 0.9, camada: 'atras' },
        { objeto: 'quiosque', x: 38, escala: 0.62, camada: 'atras' },
        { objeto: 'guarda-sol', x: 48, escala: 0.5, camada: 'atras' },
        { objeto: 'posto-salva-vidas', x: 62, escala: 0.76, camada: 'atras' },
        { objeto: 'pranchas', x: 74, escala: 0.44, camada: 'atras' },
        { objeto: 'barco', x: 86, escala: 0.58, camada: 'atras' },
        // v0.36.0: calçadão em obras: fecham a pista onde o tanque para nas ondas e no chefe (terreno.fimDoTanque) e no fim do mapa
        { objeto: 'barreira', x: 857.2, escala: 0.44, camada: 'atras' },
        { objeto: 'barreira', x: 859.5, escala: 0.44, camada: 'atras' },
        { objeto: 'barreira', x: 877.5, escala: 0.44, camada: 'atras' },
        { objeto: 'barreira', x: 879.8, escala: 0.44, camada: 'atras' },
        { objeto: 'barreira', x: 893, escala: 0.44, camada: 'atras' },
        { objeto: 'barreira', x: 895.3, escala: 0.44, camada: 'atras' },
        { objeto: 'barreira', x: 897.6, escala: 0.44, camada: 'atras' }
      ],
      espalhar: {
        semente: 58, inicio: 96, fim: 846, distancia: [7, 20],
        opcoes: [
          { objeto: 'coqueiro', peso: 3.4, escala: [0.8, 0.98], camada: 'atras', espelhar: true },
          { objeto: 'guarda-sol', peso: 2, escala: [0.48, 0.52], camada: 'atras', espelhar: true },
          { objeto: 'banco', peso: 2, escala: [0.32, 0.34], camada: 'atras' },
          { objeto: 'pranchas', peso: 1.4, escala: [0.42, 0.45], camada: 'atras', espelhar: true },
          { objeto: 'barco', peso: 1.3, escala: [0.55, 0.6], camada: 'atras', espelhar: true },
          { objeto: 'quiosque', peso: 1.2, escala: [0.6, 0.63], camada: 'atras', espelhar: true },
          { objeto: 'posto-salva-vidas', peso: 0.9, escala: [0.74, 0.78], camada: 'atras', espelhar: true }
        ]
      }
    }
  }
};

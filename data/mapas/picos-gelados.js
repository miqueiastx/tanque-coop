// ============================================================================
// FICHA DE MAPA — "Picos Gelados" (fase 3: neve)
// Campos explicados em data/mapas/campos-ondulados.js (sol e clima em
// data/mapas/canion-dourado.js).
// ============================================================================
export default {
  id: 'picos-gelados',
  nome: 'Picos Gelados',

  gravidade: 12,
  atritoChao: 0.7,         // neve: escorrega um pouco mais

  terreno: {
    semente: 113,
    comprimento: 1500,
    resolucao: 1,
    alturaBase: 0,
    inicioPlano: 25,
    transicao: 30,
    paredeBorda: 12,
    camadas: [
      { amplitude: 8, comprimentoOnda: 64 },   // rampas suaves (máx. ~24°): o gelo já escorrega
      { amplitude: 2.4, comprimentoOnda: 20 },
      { amplitude: 0.5, comprimentoOnda: 5 }
    ]
  },

  posicaoInicial: 14,

  cores: {
    ceuTopo: '#7d93b5',
    ceuBase: '#dfe8f3',
    morrosFundo: '#a9b9cf',  // montanhas azuladas ao longe
  },

  // Chão estilizado: neve fofa por cima, gelo e pedra embaixo (sem tufos de grama).
  chao: {
    poeira: '#dde9f6',     // poeira das rodas, quedas e pousos (data/efeitos.js)
    profundidade: 4.2,
    // faixa de neve branca com contorno azul bem marcado; embaixo, gelo e pedra
    // em azul-ardósia escuro (contraste com o branco e com os veículos)
    grama: { cor: '#dde9f6', corClara: '#ffffff', corEscura: '#6f8db3', espessura: 0.6, brilho: 0.14, gomo: 1.2, gomoFundo: 0.2 },
    camadas: [
      { profundidade: 0, cor: '#7f97b6' },
      { profundidade: 1.6, cor: '#687f9f' },
      { profundidade: 3.0, cor: '#526683' }
    ],
    // pedrinhas: forma 'angular' = pedras escuras com quinas (v0.6.0; antes eram
    // "bolhas" redondas claras, cor '#a9bcd3'). Sem "forma" = redondas com brilho.
    pedrinhas: { espaco: 1.7, chance: 0.4, raio: [0.12, 0.28], forma: 'angular',
      cor: '#3e4d63', corClara: '#566a86', corContorno: '#2a3445' },
    tufos: { espaco: 3, chance: 0, altura: 0.3, largura: 0.3, cor: '#ffffff' },
    // Cratera (data/destruicao.js): terra revirada no fundo (espessura em metros), chamuscado,
    // rachaduras e as cores dos grãos que espirram.
    cratera: { terra: '#4a3a32', queimado: '#1b1a20', rachadura: '#2a2630', espessura: 0.6,
      respingo: ['#ffffff', '#dfeaf6', '#5b473c', '#ffffff', '#4a3a32'] }
  },

  // Morros e sol desenhados por código: só aparecem se o bloco "paisagem" for retirado.
  fundo: { amplitude: 12, comprimentoOnda: 26, altura: 9, paralaxe: 0.3 },
  sol: { x: 380, y: 170, raio: 70, cor: '#f4f7ff', brilho: 'rgba(240, 245, 255, 0.3)' },

  // PAISAGEM COM IMAGENS (data/cenarios/neve.js). Campos explicados em
  // data/mapas/campos-ondulados.js.
  // LEGIBILIDADE: as imagens de neve são muito claras; sem ajuste, o drone, os
  // tiros e o HUD somem nelas. "veu" pinta uma cor por cima da camada (alfa =
  // força, 0 a 1), mais forte no fundo distante e mais fraca perto — além de dar
  // contraste, isso dá profundidade (o que está longe fica mais azul).
  // "veuAtras" (em objetos) faz o mesmo nos objetos de trás. O céu acima da
  // imagem e "preencherAbaixo" recebem o véu da camada também.
  paisagem: {
    cenario: 'neve',
    ceu: '#b4d5e4',
    camadas: [
      // céu com aurora + montanhas nevadas. 1144 x 1,7 = 1945 px (mais larga que a tela).
      { imagem: 'fundo', escala: 1.7, topo: -360, paralaxe: 0.05, paralaxeAltura: 0.03, preencherAbaixo: '#cde1ec',
        veu: { cor: '#33507e', alfa: 0.4 } },
      // 'meio-alternado' = imagem inteira (com o lago) + pinheiros sem lago:
      // um lago a cada 1378 x 1,45 = 1998 px, nunca dois na mesma tela.
      { imagem: 'meio-alternado', escala: 1.45, topo: 400, paralaxe: 0.2, paralaxeAltura: 0.13, preencherAbaixo: '#b6d1e6',
        veu: { cor: '#3a5a88', alfa: 0.24 } }
    ],
    // Objetos (regras em data/mapas/campos-ondulados.js). "cabana-destruida"
    // entra sozinha quando a casa desaba (data/destruicao.js).
    objetos: {
      afundar: 0.3,
      ppmReferencia: 42,
      veuAtras: { cor: '#3a5a88', alfa: 0.14 },
      frente: { topoAcimaDoChao: -0.05, alturaMaxima: 1.1 },
      lista: [
        { objeto: 'pinheiro-grande', x: 4, escala: 0.95, camada: 'atras' },
        { objeto: 'boneco-neve', x: 23, escala: 0.6, camada: 'atras' },
        { objeto: 'treno', x: 31, escala: 0.5, camada: 'atras' },
        { objeto: 'cabana', x: 57, escala: 0.9, camada: 'atras' },
        { objeto: 'pinheiro-pequeno', x: 68, escala: 0.85, camada: 'atras' },
        { objeto: 'pedra-pequena', x: 44, escala: 0.5, camada: 'frente' }
      ],
      espalhar: {
        semente: 53, inicio: 80, fim: 1480, distancia: [9, 22],
        opcoes: [
          { objeto: 'pinheiro-grande', peso: 5, escala: [0.75, 1.0], camada: 'atras', espelhar: true },
          { objeto: 'pinheiro-pequeno', peso: 4, escala: [0.7, 0.95], camada: 'atras', espelhar: true },
          { objeto: 'pedra-grande', peso: 3, escala: [0.55, 0.8], camada: 'atras', espelhar: true },
          { objeto: 'cabana', peso: 1.2, escala: [0.8, 0.95], camada: 'atras', espelhar: true },
          { objeto: 'cerca', peso: 1.5, escala: [0.5, 0.6], camada: 'atras', espelhar: true },
          { objeto: 'cristal-gelo', peso: 1.2, escala: [0.5, 0.7], camada: 'atras', espelhar: true },
          { objeto: 'boneco-neve', peso: 0.6, escala: [0.55, 0.6], camada: 'atras', espelhar: true },
          { objeto: 'treno', peso: 0.6, escala: [0.45, 0.5], camada: 'atras', espelhar: true },
          { objeto: 'pedra-pequena', peso: 2, escala: [0.4, 0.55], camada: 'frente', espelhar: true }
        ]
      }
    }
  },

  clima: { tipo: 'neve', quantidade: 90, cor: 'rgba(255, 255, 255, 0.85)', velocidade: 90, tamanho: 4 }
};

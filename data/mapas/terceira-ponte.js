// ============================================================================
// FICHA DE MAPA — "Terceira Ponte" (fase 4: a ponte sobre a baía, fim de tarde)
// Campos comuns explicados em data/mapas/campos-ondulados.js. Só aqui (v0.30.0):
//   terreno.ponte  relevo de ponte no lugar dos morros
//   chao.ponte     tabuleiro de concreto no lugar da terra (src/engine/chao-ponte.js)
//   paisagem.objetos.ritmo / naPista / letreiro
// O fundo NÃO mostra ponte: o tanque anda em cima dela.
// ============================================================================
export default {
  id: 'terceira-ponte',
  nome: 'Terceira Ponte',

  gravidade: 12,
  atritoChao: 0.9,          // asfalto

  terreno: {
    semente: 47,
    comprimento: 900,
    resolucao: 1,
    alturaBase: 0,
    paredeBorda: 4,         // metros das pontas onde ninguém nasce (na ponte não há paredão)
    // v0.32.0: fim da pista para o TANQUE, em metros antes do fim do mapa. O chefe preso no chão (Polvo) precisa de
    // espaço à frente: sem isto ele caía em cima de quem chegava ao fim. onda = nas ondas; chefe = com um chefe vivo.
    fimDoTanque: { onda: 50, chefe: 26 },
    // Subida longa até o meio e descida. inicio e fim = metros planos nas pontas; rampa = a mais
    // forte, em graus (a altura do meio sai dela); junta = metros entre as juntas; ondulacao = o
    // calombinho de cada junta (metros).
    ponte: { inicio: 25, fim: 25, rampa: 8, junta: 20, ondulacao: 0.02 }
  },

  posicaoInicial: 14,

  cores: { ceuTopo: '#f0a06e', ceuBase: '#ffe0a0', morrosFundo: '#7d8f78' },

  chao: {
    poeira: '#cfcac2',      // cinza clara...
    poeiraQuanto: 0.4,      // ...e pouca: 1 = igual aos outros mapas (só a poeira das rodas)
    // TABULEIRO. Medidas em metros a partir da linha onde as rodas encostam: "atras" sobe na tela
    // (o lado de lá da pista), "frente" desce (o lado de cá).
    ponte: {
      espessura: 2,         // da linha das rodas até a beira de baixo
      asfalto: { atras: 0.34, frente: 0.42, cor: '#5b5960', corClara: '#6d6a70' },
      faixa: { cor: '#f4efe2', largura: 0.08, cada: 4, traco: 2 },   // a branca da beira e o tracejado do meio
      concreto: { cor: '#b5a896', corClara: '#d3c7b2', corEscura: '#93856f', aba: 0.3 },
      mureta: { altura: 0.75, placa: 4, cor: '#c4b8a4', corClara: '#e0d5c0', corEscura: '#a89a84' },
      junta: { cada: 20, cor: '#33292a', metal: '#9a9a9c' },         // igual a terreno.ponte.junta
      // Pilares: objeto do cenário; cada = metros entre eles; altura = da imagem inteira; visivel = quanto
      // dela, de cima para baixo, é guardado (o resto nunca entra na tela); encaixe = quanto entra no tabuleiro.
      pilar: { imagem: 'pilar', cada: 40, altura: 20, visivel: 16, encaixe: 0.12 }
    },
    // Marca das explosões: na ponte ninguém cava. terra = o concreto das lascas; respingo = estilhaços.
    cratera: { terra: '#857763', queimado: '#1d1614', rachadura: '#2c2220', espessura: 0.4,
      respingo: ['#d3c7b2', '#b5a896', '#93856f', '#5b5960'] }
  },

  // Morros e sol desenhados por código: só aparecem se o bloco "paisagem" for retirado.
  fundo: { amplitude: 6, comprimentoOnda: 40, altura: 3, paralaxe: 0.35 },

  // PAISAGEM COM IMAGENS (data/cenarios/ponte.js).
  paisagem: {
    cenario: 'ponte',
    ceu: '#e39a7a',
    camadas: [
      // céu, cidade distante e água: 1104 x 1,75 = 1932 px, mais larga que a tela
      { imagem: 'fundo', escala: 1.75, topo: -200, paralaxe: 0.04, paralaxeAltura: 0.015, preencherAbaixo: '#758b8f' },
      // o morro do convento é UM só na fase inteira (uma: x na tela com a câmera no começo do mapa): bem ao longe, atrás da costa, ele
      // cruza a tela devagar e continua à vista na luta do Polvo
      { imagem: 'convento', uma: 1080, escala: 1.55, topo: 235, paralaxe: 0.012, paralaxeAltura: 0.035 },
      { imagem: 'costa', escala: 1.55, topo: 235, paralaxe: 0.16, paralaxeAltura: 0.035, preencherAbaixo: '#758b8f' }
    ],
    objetos: {
      afundar: 0,
      ppmReferencia: 42,
      // Na ponte cada objeto pisa no asfalto: atras = junto da mureta, frente = na beira de cá (metros
      // acima da linha das rodas). inclinar = os que deitam junto com a rampa (postes e placas ficam em pé).
      naPista: { atras: 0.2, frente: -0.34, inclinar: ['carro', 'van', 'onibus', 'barreira', 'cones', 'barril', 'pneus', 'caixa'] },
      frente: { alturaMaxima: 0.75 },     // os da frente são baixos: não tapam tanque nem inimigo
      // Letras de quem tem "texto" na lista: centro (x, y), largura e altura em frações da imagem da placa.
      letreiro: { x: 0.5, y: 0.265, largura: 0.84, altura: 0.2, cor: '#f6f3e6' },
      ritmo: [{ objeto: 'poste', inicio: 10, fim: 890, cada: 30, escala: 1.225, camada: 'atras' }],   // 7 m de altura
      lista: [
        { objeto: 'barreira', x: 1.6, escala: 0.44, camada: 'atras' },
        { objeto: 'barreira', x: 3.9, escala: 0.44, camada: 'atras' },
        { objeto: 'placa', x: 22, escala: 0.84, camada: 'atras', texto: 'VILA VELHA' },
        { objeto: 'cones', x: 29, escala: 0.2, camada: 'atras' },
        { objeto: 'carro', x: 34.5, escala: 0.64, camada: 'atras' },
        { objeto: 'pneus', x: 47, escala: 0.21, camada: 'frente' },
        { objeto: 'onibus', x: 57, escala: 1.12, camada: 'atras' },
        { objeto: 'barril', x: 64, escala: 0.235, camada: 'atras' },
        { objeto: 'van', x: 86, escala: 0.745, camada: 'atras' },
        // fecham a pista onde o tanque para (terreno.fimDoTanque)
        { objeto: 'barreira', x: 853.5, escala: 0.44, camada: 'atras' },
        { objeto: 'barreira', x: 855.8, escala: 0.44, camada: 'atras' },
        { objeto: 'barreira', x: 895, escala: 0.44, camada: 'atras' },
        { objeto: 'barreira', x: 897.4, escala: 0.44, camada: 'atras' }
      ],
      espalhar: {
        semente: 52, inicio: 100, fim: 880, distancia: [7, 26],
        opcoes: [
          { objeto: 'carro', peso: 3, escala: [0.64, 0.66], camada: 'atras', espelhar: true },
          { objeto: 'van', peso: 2, escala: [0.74, 0.76], camada: 'atras', espelhar: true },
          { objeto: 'onibus', peso: 1.3, escala: [1.1, 1.12], camada: 'atras' },
          { objeto: 'barreira', peso: 2, escala: [0.44, 0.46], camada: 'atras', espelhar: true },
          { objeto: 'barril', peso: 2, escala: [0.24, 0.26], camada: 'atras', espelhar: true },
          { objeto: 'pneus', peso: 1.2, escala: [0.2, 0.21], camada: 'atras', espelhar: true },
          { objeto: 'caixa', peso: 1.5, escala: [0.24, 0.26], camada: 'atras', espelhar: true },
          { objeto: 'placa', peso: 0.8, escala: [0.84, 0.86], camada: 'atras' },
          { objeto: 'barreira', peso: 1, escala: [0.4, 0.44], camada: 'frente', espelhar: true },
          { objeto: 'cones', peso: 1.8, escala: [0.19, 0.21], camada: 'frente', espelhar: true },
          { objeto: 'pneus', peso: 0.9, escala: [0.19, 0.21], camada: 'frente', espelhar: true }
        ]
      }
    }
  }
};

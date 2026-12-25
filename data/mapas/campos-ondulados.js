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

  // Céu de reserva (enquanto as imagens carregam) e morros dos mapas sem imagem.
  cores: {
    ceuTopo: '#61c1f1',
    ceuBase: '#faece4',
    morrosFundo: '#9fd3b5'
  },
  fundo: { amplitude: 6, comprimentoOnda: 45, altura: 4, paralaxe: 0.4 },

  // Chão jogável estilizado (desenhado por código no estilo de docs/GUIA-DE-ESTILO.md).
  // Medidas em metros. As camadas de terra vão da de cima até a mais funda.
  chao: {
    poeira: '#cdb285',     // poeira das rodas, quedas e pousos (data/efeitos.js)
    profundidade: 4.2,     // até onde vão as faixas desenhadas (abaixo disso: cor da última camada)
    grama: { cor: '#88ab3d', corClara: '#a9cf52', corEscura: '#5f8030', espessura: 0.55, brilho: 0.16, gomo: 0.9, gomoFundo: 0.16 },
    camadas: [
      { profundidade: 0, cor: '#b07a44' },
      { profundidade: 1.6, cor: '#8e5f35' },
      { profundidade: 3.0, cor: '#6b4328' }
    ],
    pedrinhas: { espaco: 1.6, chance: 0.45, raio: [0.1, 0.26], cor: '#c9a982' },
    tufos: { espaco: 2.2, chance: 0.5, altura: 0.45, largura: 0.32, cor: '#9fc84a' },
    // Cratera (data/destruicao.js): terra revirada no fundo (espessura em metros), chamuscado,
    // rachaduras e as cores dos grãos que espirram.
    cratera: { terra: '#5a3a22', queimado: '#1f1510', rachadura: '#2e1c10', espessura: 0.45,
      respingo: ['#8e5f35', '#6b4328', '#b07a44', '#88ab3d'] }
  },

  // PAISAGEM COM IMAGENS (data/cenarios/campos.js, geradas por ferramentas/processar_cenario.py).
  //   camadas: da mais distante para a mais perto.
  //     escala    = tamanho na tela (1 = pixel da imagem = pixel da tela 1920x1080)
  //     topo      = altura na tela (px) do topo da imagem com a câmera na altura 0
  //     paralaxe  = quanto a camada anda quando a câmera anda (0 = parada, 1 = junto com o chão)
  //     paralaxeAltura = o mesmo, na vertical (subir e descer morros)
  //     preencherAbaixo = cor da tela abaixo da imagem
  //   ceu: cor acima da primeira camada.
  paisagem: {
    cenario: 'campos',
    ceu: '#61c1f1',
    camadas: [
      { imagem: 'montanhas', escala: 1.45, topo: -200, paralaxe: 0.06, paralaxeAltura: 0.04, preencherAbaixo: '#8aa35a' },
      // 'campos-alternado' = com moinho + sem moinho numa tira só: um moinho a cada
      // 1468 x 1,35 = 1982 px, então nunca aparecem dois moinhos na mesma tela.
      { imagem: 'campos-alternado', escala: 1.35, topo: 470, paralaxe: 0.22, paralaxeAltura: 0.14, preencherAbaixo: '#6f9339' }
    ],
    // Objetos de decoração (sem física). Pé no chão automaticamente.
    //   escala: 1 = tamanho original da imagem com a câmera a "ppmReferencia" px/m
    //   (o tamanho no mundo não muda quando o zoom da câmera muda).
    //   camada: 'atras' (atrás dos veículos) ou 'frente' (na frente).
    //   afundar: metros que o pé entra no chão (esconde a base na grama).
    //   "casa-destruida" entra sozinha quando a casa desaba (data/destruicao.js).
    objetos: {
      afundar: 0.35,
      ppmReferencia: 42,
      // REGRA da camada da frente: nada nela cobre um veículo. O topo do objeto
      // fica no máximo "topoAcimaDoChao" metros acima do chão (0 = rente à grama;
      // o objeto aparece "na frente", sobre a terra) e a altura é limitada.
      frente: { topoAcimaDoChao: -0.05, alturaMaxima: 1.1 },
      lista: [
        { objeto: 'placa', x: 22, escala: 0.6, camada: 'atras' },
        { objeto: 'arvore', x: 4, escala: 0.95, camada: 'atras' },
        { objeto: 'cerca', x: 34, escala: 0.6, camada: 'atras' },
        { objeto: 'casa', x: 58, escala: 0.95, camada: 'atras' },
        { objeto: 'feno', x: 70, escala: 0.55, camada: 'atras' },
        { objeto: 'pedra-pequena', x: 46, escala: 0.6, camada: 'frente' }
      ],
      // Sorteio com semente para o resto do mapa: um objeto a cada "distancia" metros.
      espalhar: {
        semente: 21, inicio: 80, fim: 1480, distancia: [9, 22],
        opcoes: [
          { objeto: 'arvore', peso: 5, escala: [0.75, 1.05], camada: 'atras', espelhar: true },
          { objeto: 'cipreste', peso: 4, escala: [0.75, 1.0], camada: 'atras', espelhar: true },
          { objeto: 'arbusto', peso: 4, escala: [0.5, 0.75], camada: 'atras', espelhar: true },
          { objeto: 'casa', peso: 1.2, escala: [0.85, 1.0], camada: 'atras', espelhar: true },
          { objeto: 'cerca', peso: 2, escala: [0.55, 0.7], camada: 'atras', espelhar: true },
          { objeto: 'pedra-grande', peso: 2, escala: [0.55, 0.8], camada: 'atras', espelhar: true },
          { objeto: 'feno', peso: 2, escala: [0.5, 0.6], camada: 'atras', espelhar: true },
          { objeto: 'placa', peso: 0.6, escala: [0.55, 0.6], camada: 'atras' },
          { objeto: 'arbusto', peso: 1.5, escala: [0.4, 0.5], camada: 'frente', espelhar: true },
          { objeto: 'pedra-pequena', peso: 1.5, escala: [0.45, 0.6], camada: 'frente', espelhar: true }
        ]
      }
    }
  }
};

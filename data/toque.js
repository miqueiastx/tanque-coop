// ============================================================================
// TOQUE — o jogo no celular (v0.40.0): botões na tela, câmera, HUD e menus.
// ----------------------------------------------------------------------------
// Só vale em aparelho de toque (src/engine/toque.js decide). Sem toque, nada daqui é lido.
//
// PARTIDA: posições e raios foram MEDIDOS numa tela de 984 x 443 (referencia) e aprovados.
//   A escala é altura / 443. O que está em "esquerda" fica preso à borda esquerda; o que está
//   em "direita", à borda direita (os x são os da tela de referência). O raio inclui o contorno.
// ============================================================================
export default {
  partida: {
    referencia: { largura: 984, altura: 443 },
    alavanca: { x: 172, y: 318, raio: 60 },
    direita: {
      fogo: { x: 842, y: 353, raio: 44 },
      // arco em volta do tiro, de baixo para cima
      lb: { x: 721, y: 384, raio: 26 },          // 1º poder do tanque (foguete)
      rb: { x: 739, y: 316, raio: 26 },          // 2º poder do tanque (nitro)
      drone1: { x: 781, y: 260, raio: 26 },      // 1ª habilidade do drone
      especial: { x: 845, y: 230, raio: 26 },    // especial do tanque
      drone2: { x: 639, y: 387, raio: 22 },      // os dois pequenos, lado a lado
      drone3: { x: 580, y: 387, raio: 22 },
      pausa: { x: 936, y: 92, raio: 18 },
      cancelar: { x: 932, y: 158, raio: 28 }     // só aparece enquanto se mira uma habilidade
    },
    // Área que vale para o dedo: o botão mais "folga" (px CSS), nunca menor que "minimo" px CSS de diâmetro.
    folga: 11, minimo: 44,
    // Alavanca: o polegar pode encostar em qualquer ponto desta parte da tela (frações). A base vai até o
    // dedo, mas nunca passa do lugar dela para a direita: assim não cobre o tanque.
    area: { largura: 0.45, topo: 0.25 },
    zonaMorta: 0.12, partida: 0.35, ganho: 0.85,   // abaixo de zonaMorta não anda; daí começa em "partida" e soma ganho x empurrão
    // Mira: arrasto menor que "arrastar" px CSS ainda é toque simples. giro = radianos por segundo.
    // Toque simples: mira no inimigo mais perto (até "alcance" m) e espera o cano chegar no máximo "espera" s.
    mira: { arrastar: 12, manter: 7, giro: 7, giroSozinho: 5, alcance: 34, espera: 0.25, folga: 0.06 },
    segurar: 5,             // passos (de 1/60 s) que um toque curtíssimo dura
    vibrar: 8,              // ms de vibração ao encostar num botão (0 = desliga)
    cores: { fundo: ['#2c3846', '#0d131b'], contorno: '#0a0d12', aro: '#c8a96a', bala: '#bfeaf5', mira: '#9fe4ff', claro: '#fff3c4', apagado: '#c9c3b6',
      lb: '#ffb35c', rb: '#ff8d5c', especial: '#ffe066', escudo: '#8ee06f', conserto: '#ff9d8a', turbo: '#7cc4ff', drone: '#8ee06f' }
  },
  // Partida em tela inteira: largura lógica máxima (a altura é sempre 1080; 16:9 = 1920).
  tela: { lados: { cada: 400, escuro: 0.4 },   // menus: laterais borradas; refaz a cada tantos ms; quanto escurece
    larguraMaxima: 2980 },
  // Menus: entra por cima de data/ui.js e data/garagem.js (linhas mais altas: cabe o dedo).
  ui: {
    // botões que ficam no lugar da barra de dicas (Voltar, Sem fim, Testar...)
    dedo: { y: 1002, altura: 96, letra: 42, espaco: 26, botoes: {
      A: { acao: 'confirmar', icone: 'certo', cor: 'verde' }, B: { acao: 'sair', icone: 'voltar', cor: 'cinza' },
      X: { acao: 'turbo', icone: 'proximo', cor: 'azul' }, Y: { acao: 'especial', icone: 'engrenagem', cor: 'laranja' } } },
    opcoes: { painel: { y: 130, h: 800 }, linha: { altura: 122 } },
    aurora: { posicoes: { entrada: { larguraTexto: 300 }, opcoes: { y: 985 }, oficinaRobo: { y: 625, larguraTexto: 300 } } }   // os balões não cobrem botões nem abas
  },
  garagem: { layout: { linhaMelhoria: 132, equipar: { especialY: 900, aviso: 905, grade: { altura: 320 } } } },
  // Câmera com os botões de toque: o tanque fica depois da alavanca, e o chefe ou o inimigo mais perto, antes dos botões da
  // direita (v0.41.0, src/game/camera-toque.js). folga = metros em volta dos dois; zoomMinimo = até onde pode afastar (x o de ajustes.js).
  camera: {
    margemEsquerda: 0.55,   // em alturas de tela, até o fim da alavanca
    margemDireita: 0.64,    // em alturas de tela, da borda direita até o começo dos botões do meio (RB e drone)
    posicaoVertical: 0.73,
    piso: 0.79, descer: 0.22,   // o chão de quem está mais baixo fica até "piso" da altura (acima dos botões de baixo); a tela desce no máximo "descer" alturas
    chefe: { zoomMinimo: 0.85, folga: 0.5 }, combate: { zoomMinimo: 0.86, folga: 0.5 }
  },
  // HUD: letras e barras maiores (a tela é pequena). Entra por cima de data/ajustes.js, bloco hud.
  hud: {
    textoMinimo: 36,        // 12 px CSS num celular de 360 px de altura
    quadroDica: { largura: 900, linha: 50, titulo: 40, texto: 36 },
    topo: { margem: 64, larguraBarra: 400, alturaVida: 44, alturaEspecial: 38, linha1: 48, linha2: 100, textoBarra: 36, linhaDica: 148, alturaCamada: 220,
      centro: { titulo: 54, linha1: 44, larguraBarra: 380, alturaBarra: 40, linha2: 96, textoBarra: 36, texto: 44, linha3: 150 } },
    barraChefe: { largura: 560, altura: 42 }, barraTanque: { largura: 190, altura: 22 }, barraInimigo: { largura: 130, altura: 16 }, barraBase: { texto: 36, altura: 46 },
    mensagens: { linha: 0.24, tamanho: 64, linhaEntreOndas: 0.36, linhaEntreOndasChefe: 0.42 },
    entreOndas: { linha1: 0.23, tamanho1: 64, linha2: 0.295, tamanho2: 44, linhaChefe: 0.355 }
  }
};

// ============================================================================
// INTERFACE (v0.9.0) — folha de estilo dos menus: botões, foco, barra de dicas,
// pílulas, painéis, logotipo, fundos e a Aurora como guia.
// ----------------------------------------------------------------------------
// O motor (src/engine/ui/) só sabe DESENHAR componentes; cores, tamanhos, tempos
// e posições ficam aqui. Textos: data/textos.js. Paleta geral: data/estilo.js.
// Medidas em pixels da tela de 1920x1080. Tempos em segundos.
// ============================================================================
import logoImagens from './logo-imagens.js';   // GERADO pelo script

export default {
  // MARGEM SEGURA DA TV: nada importante fica a menos disto da borda (5%).
  margem: { x: 96, y: 54 },

  // ------------------------------------------------------------ BOTÃO-OBJETO
  botao: {
    espessura: 10,          // altura da base escura (a "grossura" do botão)
    contorno: 6,            // contorno marrom
    raio: 30,
    brilho: 0.38,           // força da faixa clara em cima (0 a 1)
    texto: 0.46,            // tamanho da letra = altura da face x isto
    icone: 0.30,            // meio tamanho do ícone = altura da face x isto
    contornoIcone: 5
  },
  // Cores dos botões: face, base (grossura) e letra.
  cores: {
    roxo:     { face: '#a678e2', base: '#5b3691' },   // oficina do robô
    verde:    { face: '#6cc437', base: '#37761d' },   // JOGAR e "continuar"
    laranja:  { face: '#f79232', base: '#ad5114' },   // GARAGEM
    cinza:    { face: '#a9b4bd', base: '#5d6872' },   // OPÇÕES e escolhas neutras
    amarelo:  { face: '#f6c453', base: '#b97d1f' },   // repetir, selecionar
    azul:     { face: '#3fb2ec', base: '#1b6b9f' },   // comprar
    vermelho: { face: '#ea5a3d', base: '#93331f' },   // sair, apagar
    apagado:  { face: '#cfc3ae', base: '#9a8c74' }    // sem diamantes / indisponível
  },

  // ------------------------------------------------------------ FOCO
  // Sempre visível: contorno amarelo pulsando, botão maior e um pulinho ao chegar.
  foco: {
    cor: '#ffd91f', corFora: '#ffffff',
    largura: 10,            // grossura do contorno amarelo
    pulsos: 1.4,            // pulsos por segundo
    escala: 1.06,           // quanto cresce
    crescer: 0.08,          // segundos para crescer
    pulinho: { altura: 12, duracao: 0.2 }
  },
  // Ao apertar A a face afunda na base. Troca de tela: afundar + clarear <= 0,2 s.
  // Apertar outra coisa no meio NÃO espera: a ação acontece na hora.
  apertar: { afundar: 8, duracao: 0.12, espera: 0.07 },
  transicao: { duracao: 0.12, cor: '#2a1a10', forca: 0.75 },

  // ------------------------------------------------------------ BARRA DE DICAS (rodapé)
  dicas: { y: 994, altura: 64, tamanho: 30, raioBotao: 22, espaco: 44, fundo: 'rgba(42, 26, 16, 0.84)' },
  // Botões do controle (desenhados por código, genéricos).
  botoesControle: { A: '#4fae3a', B: '#e2483a', X: '#2f8fe0', Y: '#f2bd1d', neutro: '#5d6872' },
  // Quem joga no teclado vê a tecla no lugar do botão.
  teclas: { A: 'Enter', B: '⌫', X: 'C', Y: 'R', LB: 'Q', RB: 'E', MENU: 'Esc', VIEW: 'F', DIR: '↕↔', MOUSE: 'Mouse' },

  // ------------------------------------------------------------ PÍLULA DE DIAMANTES (canto de cima)
  pilula: { altura: 72, tamanho: 42, fundo: 'rgba(42, 26, 16, 0.84)' },

  // ------------------------------------------------------------ PAINÉIS
  painel: {
    contorno: 7, raio: 38, espessura: 12,
    temas: {
      creme:  { face: '#fff3dc', base: '#d9b98a' },
      verde:  { face: '#e2f3c6', base: '#8dbb5a' },
      azul:   { face: '#dbf0fb', base: '#7db6d6' },
      escuro: { face: '#4a3324', base: '#2a1a10' },
      vermelho: { face: '#ffe0d2', base: '#c96a4d' }
    }
  },

  // ------------------------------------------------------------ LOGOTIPO
  // O oficial é a imagem (imagens/logo/ -> data/logo-imagens.js, GERADO). As letras por
  // código (de "palavras" até "volumeFauna") são só a RESERVA, se a imagem não carregar.
  logo: {
    imagens: logoImagens,
    palavras: ['STEEL', 'FAUNA'],
    altura: 190,            // altura das letras no desenho original
    volume: 16,             // profundidade das letras
    contorno: 20,
    traco: 0.185,           // espessura dos traços (fração da altura; mais = letras mais gordas e fechadas)
    entreLetras: 0.06,      // espaço entre as letras (fração da altura)
    filete: 5,              // luz na borda de cima dos traços
    aco:   ['#f4f9fc', '#b9c8d3', '#8496a4', '#dbe6ec'],   // STEEL: aço (de cima para baixo)
    fauna: ['#ffe98a', '#ffc02e', '#f08a1c', '#ffd75a'],   // FAUNA: dourado quente
    volumeAco: '#465663', volumeFauna: '#9c4a10',
    // brilho que atravessa as letras: a cada "cada" s, durante "duracao" s.
    // claridade = na imagem, o brilho só pega nas partes claras (de 0 a 255: começa em, cheio em)
    brilho: { cada: 5, duracao: 0.9, largura: 240, forca: 0.6, claridade: [110, 190] },
    surgir: 0.55            // salto ao aparecer
  },

  // ------------------------------------------------------------ FUNDOS
  // imagem: quadro de imagens/historia/ ou o hangar. zoom 1 = imagem inteira; x/y = canto
  // (0 a 1 do que sobra). desfoque (px) e escurecer (0 a 1). esquerda = escurece só a
  // esquerda (atrás dos botões). Tudo é pintado UMA vez e depois só copiado.
  fundos: {
    titulo:  { quadro: 'titulo', zoom: 1, x: 0, y: 0, escurecer: 0 },
    menu:    { quadro: 'titulo', zoom: 1.26, x: 0.02, y: 0.72, escurecer: 0.04, esquerda: 0.62 },
    entrada: { hangar: true, zoom: 1, x: 0, y: 0, desfoque: 10, escurecer: 0.38 },
    opcoes:  { quadro: 'titulo', zoom: 1.26, x: 0.02, y: 0.72, desfoque: 14, escurecer: 0.42 },
    ativacao: { quadro: 'titulo', zoom: 1, x: 0, y: 0, desfoque: 12, escurecer: 0.34 }
  },

  // ------------------------------------------------------------ AURORA COMO GUIA
  // Interruptor só daqui (não existe opção para o jogador): guia: false desliga os balões.
  // Cada tela mostra o balão só na PRIMEIRA visita (fica marcado no progresso).
  aurora: {
    guia: true,
    // v0.14.1: cara da Aurora em cada balão (expressões de data/historia/personagens.js:
    // 'feliz' ou 'preocupada'). Telas sem "expressao" em "posicoes" usam a padrão (feliz).
    expressoes: {
      poder: 'preocupada',         // resultado: "precisa de mais poder" (garagem)
      bonus: 'preocupada',         // fase bônus: "defenda a base!" (determinada)
      ativacao: 'feliz'            // tela de ativação do controle
    },
    tempo: 7,               // segundos na tela (ou até apertar A/B)
    atraso: 0.35,           // espera a tela assentar
    altura: 150,            // altura do retrato
    larguraTexto: 520, tamanho: 34,
    // centro do retrato em cada tela; lado = de que lado do retrato fica o balão. Cada tela pode
    // trocar altura, larguraTexto e tamanho. retrato: false = a Aurora já está pintada no fundo
    // (título/menu): só o balão, saindo dela.
    posicoes: {
      entrada: { x: 178, y: 952, lado: 'direita', altura: 124, larguraTexto: 350, tamanho: 32 },
      menu:    { x: 1406, y: 175, lado: 'esquerda', retrato: false, altura: 300, larguraTexto: 400 },
      fases:   { x: 1700, y: 300, lado: 'esquerda' },
      garagem: { x: 1240, y: 222, lado: 'esquerda', altura: 130 },
      garagemOficina: { x: 1790, y: 222, lado: 'esquerda', altura: 130, larguraTexto: 385 },   // página do Tatu: o balão não cobre o robô (v0.39.0)
      melhorias: { x: 1330, y: 236, lado: 'esquerda', altura: 130, larguraTexto: 620 },   // explica a melhoria em foco (v0.18.2)
      oficina: { x: 176, y: 236, lado: 'direita', altura: 130, larguraTexto: 420 },   // bancada da garagem nova (v0.38.0)
      opcoes:  { x: 1735, y: 112, lado: 'esquerda', altura: 124 }
    }
  },

  // ------------------------------------------------------------ TELAS
  // logo: centro (x, y) e largura na tela
  titulo: { logo: { x: 985, y: 152, largura: 1000 }, aperteA: { y: 985, tamanho: 64, pulsos: 0.9 } },
  menu: {
    logo: { x: 345, y: 118, largura: 560 },
    jogar:   { x: 330, y: 700, w: 430, h: 118 },      // v0.51.0: os dois do mesmo tamanho, embaixo do Vórtex; a engrenagem no canto
    garagem: { x: 330, y: 846, w: 430, h: 118 },
    opcoes:  { x: 1806, y: 96, w: 112, h: 112 },
    // cartões dos jogadores no rodapé
    // veiculo = o veículo do J1 (com o robô dele em cima): meio (px da borda esquerda), quanto fica acima da borda de baixo e a largura de cada um
    jogadores: { x: 1234, y: 856, w: 280, h: 92, espaco: 24, veiculo: { x: 96, baixo: 12, larguras: { tita: 78, outros: 170 } } }
  },
  ativacao: { logo: { x: 400, y: 118, largura: 620 } },
  entrada: {
    titulo: { y: 120, tamanho: 84 },
    cartao: { y: 560, w: 760, h: 620, x: [525, 1395] },
    larguras: { lebre: 380, tita: 185, outros: 480 }   // largura do veículo no cartão do J1 (a cabeça do robô não encosta na fita "TANQUE")
  },
  opcoes: {
    painel: { x: 270, y: 260, w: 1380, h: 660 },
    linha: { altura: 106, espaco: 12, explica: 62 }, aba: { w: 300, h: 92, y: 200 },
    // aba Botões (v0.53.0): lista à esquerda e controle à direita (medidas a partir do canto do painel)
    botoes: { x: 44, largura: 700, altura: 62, espaco: 8, letra: 34, controle: { x: 1066, y: 270, largura: 480, yTexto: 540, texto: 580 } }
  },
  controleCaiu: { painel: { w: 1160, h: 560, y: 210 }, botao: { w: 960, h: 132 } },   // aviso "Controle desligado" (v0.41.0)
  pausa: { painel: { w: 720, h: 640, y: 170 }, botao: { w: 560, h: 132, espaco: 26 }, escurecer: 0.6 },
  resultado: {
    painel: { w: 1120, h: 572, y: 210 },
    robo: { x: 205, y: 800, alto: 430, pulo: 70 },      // o robô do jogador ao lado do painel (v0.42.0): meio, chão, altura e pulo
    estrelas: { inicio: 0.35, cada: 0.38, raio: 92 },   // entram uma a uma, com som
    contar: { inicio: 0.5, duracao: 1.1, somCada: 0.09 }, // diamantes somando
    // os 3 critérios das estrelas (v0.19.0): sempre em até duas linhas e com a mesma letra (diminui para os
    // três juntos, se um texto não couber); corFalta = cor do que ainda não foi conseguido
    criterios: { altura: 98, letra: 38, corFalta: '#7d6d5c' },
    // com 5 botões (v0.18.2, "Fase extra") a largura e a letra diminuem até caber na margem da TV
    botoes: { y: 866, w: 360, h: 118, espaco: 34, espacoApertado: 22, letra: 46, letraMinima: 34 }
  },

  // Durante o título e a ativação, as peças das outras telas são pintadas adiantado:
  // milissegundos por quadro reservados para isso.
  adiantar: 5,
  // Memória das peças prontas (milhões de pixels) antes de descartar as mais antigas.
  memoria: 22
};

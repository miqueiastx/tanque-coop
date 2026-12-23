// ============================================================================
// FICHA DA BASE ESPERANÇA — a estrutura que o jogador defende nas fases bônus
// "Defenda a Base" (data/bonus/defenda-*.js). Fica parada no chão, no lado
// esquerdo; os tiros e explosões dos inimigos a danificam (os dos jogadores não).
// Desenho (v0.19.0): CINCO ESTÁGIOS, um por ilustração (imagens/cenarios/base-1-inteira ... base-5-ruina),
// recortados pelo script (python ferramentas/processar_cenario.py base; o que limpar em cada imagem está
// em data/bonus/partes/base-esperanca.js). Se a imagem não carregar, aparece o castelinho desenhado por
// código (bloco "cores").
// ============================================================================
import baseImagens from './base-imagens.js';   // GERADO pelo script (arquivo e lugar de cada vista)

export default {
  id: 'base-esperanca',
  nome: 'Base Esperança',
  vida: 1400,              // a base cai quando chega a 0 (a partida acaba; o jogador leva os diamantes)
  largura: 8,              // metros (a caixa que os tiros acertam; a câmera também usa)
  altura: 6,
  enterrar: 0.2,           // quanto o pé fica abaixo do chão

  // ESTÁGIOS. Pontos em pixels das imagens originais (1344x756).
  //   escala: metros por pixel (0,0155 = ~9 m de largura e a cúpula a ~7 m do chão).
  //   estagios, da inteira à ruína:
  //     acimaDe: vale enquanto a vida está acima desta fração; o ÚLTIMO não tem: é a base caída.
  //     ancora: ponto que fica no chão, no meio da base. Medido casando as imagens: a 1 e a 2 coincidem;
  //       a 3, a 4 e a 5 coincidem entre si, 3,5 px à direita da 1 (mesma altura). Assim a troca não pula.
  //     saidas: pontos de onde sai fumaça, foguinho ou poeira (tipo = nome em "tipos"; forca = tamanho).
  //   tipos: intervalo = segundos entre uma bolinha e outra (no perfil leve saem menos), sobe = m/s.
  //   troca (de um estágio para o seguinte): duracao em segundos, balanco = metros que o prédio treme,
  //     tremor da câmera, som (data/audio/efeitos.js), poeira e pedaços que caem (veja "pedacos").
  // Na memória ficam só o estágio atual e o próximo (src/engine/estagios-base.js).
  imagem: {
    vistas: baseImagens['base-esperanca'].vistas,
    escala: 0.0155,
    estagios: [
      { vista: 'inteira', acimaDe: 0.75, ancora: [609, 632] },
      { vista: 'leve', acimaDe: 0.5, ancora: [609, 632], saidas: [{ tipo: 'fio', x: 756, y: 392 }] },
      { vista: 'danificada', acimaDe: 0.25, ancora: [612.5, 632], saidas: [{ tipo: 'fumaca', x: 760, y: 400 }, { tipo: 'fumaca', x: 541, y: 415, forca: 0.8 }] },
      { vista: 'critica', acimaDe: 0, ancora: [612.5, 632], saidas: [
        { tipo: 'fumaca', x: 761, y: 392, forca: 1.2 }, { tipo: 'fumaca', x: 548, y: 410 },
        { tipo: 'fogo', x: 548, y: 436 }, { tipo: 'fogo', x: 703, y: 556 }] },
      { vista: 'ruina', ancora: [612.5, 632], saidas: [
        { tipo: 'poeira', x: 600, y: 480 }, { tipo: 'poeira', x: 800, y: 450 }, { tipo: 'fio', x: 750, y: 415 }] }
    ],
    tipos: {
      fio: { intervalo: 0.32, vida: 1.6, tamanho: 0.22, largura: 0.1, sobe: 1.1, empuxo: 0.5, vento: 0.25, cores: ['#a9adb1', '#8f9498'] },
      fumaca: { intervalo: 0.26, vida: 1.9, tamanho: 0.42, largura: 0.4, sobe: 1.2, empuxo: 0.6, vento: 0.3, cores: ['#7d8287', '#6a6f74', '#8f9498'] },
      fogo: { fogo: true, intervalo: 0.12, vida: 0.42, tamanho: 0.26, largura: 0.35, sobe: 1.3, cores: ['#ffd23f', '#ff9a2e', '#ffb347'] },
      poeira: { intervalo: 0.3, vida: 1.8, tamanho: 0.5, largura: 1.6, sobe: 0.6, empuxo: 0.2, vento: 0.2, cores: ['#cdbf9f', '#b8ac94', '#d8ceb6'] }
    },
    troca: {
      duracao: 0.4, balanco: 0.05, tremor: 0.3, som: 'desmorona',
      poeira: { quantidade: 14, altura: 4.5, vida: 0.9, tamanho: 0.75, cores: ['#d8d2c2', '#b8ac94', '#a59c8a'] },
      pedacos: { quantidade: 6, altura: [2.5, 5], espalhar: 4, fisica: { vida: 2.2, sumir: 0.6, quique: 0.3, atrito: 5 } }
    }
  },
  //   piscar: ao levar dano, a base pisca desta cor (alfa = força) por "duracao" segundos.
  //   pedacinhos: ao levar dano, soltam-se "quantidade" pedacinhos/poeira (no máximo a cada "intervalo" s;
  //     no perfil leve a quantidade cai junto com as outras partículas), das cores da lista.
  piscar: { cor: '#ffffff', alfa: 0.45, duracao: 0.1 },
  pedacinhos: { quantidade: 6, intervalo: 0.15, cores: ['#d8d2c2', '#a59c8a', '#7f8a92', '#c9b48a'] },
  // Pedaços que caem na troca de estágio: pontos em metros (x, y, x, y...) e cores.
  pedacos: [
    { pontos: [-0.24, -0.12, 0.24, -0.12, 0.24, 0.12, -0.24, 0.12], cor: '#b9583c', clara: '#d67a58', escura: '#8f3f2a' },
    { pontos: [-0.4, -0.1, 0.3, -0.16, 0.42, 0.06, -0.1, 0.18, -0.36, 0.1], cor: '#d9d0bd', clara: '#efe8d8', escura: '#aaa08c' },
    { pontos: [-0.6, -0.07, 0.56, -0.07, 0.62, 0.07, -0.55, 0.08], cor: '#9a6b41', clara: '#bd8a5a', escura: '#6f4a2b' },
    { pontos: [-0.22, -0.16, 0.16, -0.2, 0.28, 0.02, 0.06, 0.2, -0.24, 0.1], cor: '#7d95a8', clara: '#a3b8c8', escura: '#5b7082' }
  ],
  // QUEDA (vida 0): explosão (campos como os das fichas de veículo) e tremor; a ruína entra atrás dela em
  // "transicao" segundos. "extra" soma-se aos efeitos da troca. "verRuina": segundos vendo a ruína (a câmera
  // vai até ela) antes do resultado; a partida já acabou e os diamantes já estão guardados.
  queda: {
    explosao: { particulas: 40, tamanho: 0.6, cores: ['#ffd166', '#ff7b39', '#b8ac94', '#8a8378'] },
    raio: 4, tremor: 0.6, transicao: 0.5, verRuina: 3,
    extra: {
      poeira: { quantidade: 22, altura: 3, vida: 0.75, tamanho: 1.1, cores: ['#d8d2c2', '#cdbf9f', '#a59c8a'] },
      pedacos: { quantidade: 8, altura: [2.5, 6], espalhar: 7, fisica: { vida: 2.6, sumir: 0.6, quique: 0.3, atrito: 5 } }
    }
  },
  // NEVE (defenda-neve.js: neveNoTelhado): montinhos nos telhados: linhas [x0, y0, x1, y1] (pixels, na
  // BEIRA DE CIMA de cada telhado) de cada vista, "espessura" em pixels, cor, sombra e contorno.
  neve: {
    linhas: {
      inteira: [[475, 372, 787, 372], [433, 490, 583, 487], [647, 451, 775, 451], [781, 451, 921, 478]],
      leve: [[475, 372, 787, 372], [433, 490, 583, 487], [647, 451, 775, 451], [781, 451, 921, 478]],
      danificada: [[480, 366, 795, 366], [470, 478, 586, 476], [690, 450, 762, 446], [772, 448, 908, 452], [908, 452, 930, 478]],
      critica: [[480, 366, 795, 366], [470, 478, 586, 476], [690, 450, 762, 446], [772, 448, 908, 452], [908, 452, 930, 478]],
      ruina: [[482, 476, 586, 476], [758, 502, 822, 502], [892, 480, 926, 482]]
    },
    espessura: 17, cor: '#f4f9ff', sombra: '#bcd3e8', contorno: '#4d5d70'
  },

  // Castelinho por código (reserva enquanto a imagem não carrega).
  cores: {
    parede: '#d9b98a', paredeClara: '#ecd3a6', paredeEscura: '#b48f5f',
    telhado: '#3f7fc4', telhadoClaro: '#6fa6e0', telhadoEscuro: '#2a5a8e',
    porta: '#7a4b2a', janela: '#ffe08a', bandeira: '#ffd91f', mastro: '#8e8070'
  }
};

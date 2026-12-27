// ============================================================================
// FICHA DE SUPORTE — "Vaga-lume" (drone do Jogador 2, v0.37.0)
// ----------------------------------------------------------------------------
// Papel: ESPECIALISTA EM GRUPOS. O raio salta de um inimigo para outro (até 3): é o melhor contra vários e o mais
// fraco contra chefes. O poder do X é o Apagão (data/equipamentos/drone-ativos.js).
// Campos iguais aos do Beija-flor (data/suportes/beija-flor.js); aqui só o que muda tem comentário.
// ============================================================================
import pecasPintadas from './pecas-pintadas-vaga-lume.js';   // atlas e medidas da arte

export default {
  id: 'vaga-lume',
  nome: 'Vaga-lume',

  seguir: { distanciaAtras: 3, altura: 5.6, alturaMinimaSolo: 3, suavidade: 3, oscilacao: 0.28 },

  arma: 'raio-vaga-lume',  // raio saltador: sem projétil
  multiplicadorDano: 1,
  danoChefe: 1,            // dano das armas do drone contra chefes (a Coruja: 1,4). v0.38.0: era 0,8; medido com 60 lutas por chefe

  mira: {                  // os números do Beija-flor (o porquê está em beija-flor.js)
    velocidadeMaxima: 150, expoente: 2, limiarAnalogico: 0.3, aproximacao: 6, suavidade: 11,
    assistencia: { forca: 5, freio: 0.2, puxarParado: false, cone: 18, alcance: 30 },
    reticula: null
  },

  energia: { maxima: 95, regeneracao: 10 },

  habilidades: {},
  equipamentos: {
    inicial: { a: 'escudo', b: 'conserto', x: 'apagao' },   // vem com o Apagão no X
    reforco: { 'efeito.curaPorSegundo': 0.95 }              // cura 5% menos
  },

  garagem: {
    nome: 'Vaga-lume',
    vitrine: 'vaga-lume',
    preco: 2800,
    descricao: 'Raio que salta de um inimigo para outro. Ótimo contra grupos, fraco contra chefes.',
    atributos: { ataque: 6, cura: 4, energia: 5 },
    melhorias: {
      energia: { nome: 'Bateria', icone: 'energia', atributo: 'energia', texto: '+{n}% de energia',
        explica: 'Cabe mais energia! Dá para usar mais poderes seguidos.',
        valor: { rotulo: 'Energia', campo: 'energia.maxima' },
        campos: ['energia.maxima'], niveis: [1.1, 1.2, 1.3, 1.4, 1.5] },
      regeneracao: { nome: 'Gerador', icone: 'raio', texto: '+{n}% de energia/segundo',
        explica: 'A energia volta mais rápido!',
        valor: { rotulo: 'Energia por segundo', campo: 'energia.regeneracao' },
        campos: ['energia.regeneracao'], niveis: [1.1, 1.2, 1.32, 1.45, 1.6] },
      dano: { nome: 'Raio', icone: 'dano', atributo: 'ataque', texto: '+{n}% de dano do drone',
        explica: 'O raio do drone fica mais forte!',
        valor: { rotulo: 'Dano do raio', campo: 'multiplicadorDano', vezes: 'arma.dano' },
        campos: ['multiplicadorDano'], niveis: [1.08, 1.16, 1.25, 1.35, 1.45] }
    }
  },

  iaAutomatica: { alcance: 26, imprecisao: 4, danoParaEscudo: 45, janelaDano: 2 },

  // Desenho: peças recortadas da arte (src/engine/arte-drone-pintado.js; campos explicados em abelha.js e coruja.js).
  // Enquanto a imagem não chega, vale o desenho por código do Beija-flor com as cores daqui.
  aparencia: {
    modo: 'pintado',
    pintado: pecasPintadas,
    piscarOlhos: { intervalo: 4.6, duracao: 0.24 },
    piscar: { cor: '#ffffff', alfa: 0.6, duracao: 0.12 }, piscarComTanque: false,
    batidaAsas: 9, amplitudeAsas: 13,
    // LANTERNA da cauda (centro e raio em pixels da arte): pulsa devagar ("ritmo" por segundo, de "fraca" a "forte",
    // 0 a 1) e chega a "tiro" ao atirar e a 1 no Apagão. abertura = tamanho da luz em volta (x raio).
    lanterna: { centro: [444, 476], raio: 100, abertura: 1.9, cor: '#d9ff6a', ritmo: 0.45, fraca: 0.18, forte: 0.45, tiro: 0.8 },
    tamanho: 0.72,
    arma: { pivo: [0.15, -0.95], cano: 1.05, recuo: 0.1, tempoRecuo: 0.12 },
    corCorpo: '#3f7a74', corClaro: '#dff3ea', corEscuro: '#2f5a5a', corOlho: '#ffb84a', corHelice: '#dff3ea',
    corArma: '#8a5f3a', corMetal: '#b8874a', corDetalhe: '#c9ff5a',
    inclinacaoMaxima: 20,
    inclinacaoPorVelocidade: 2.4
  }
};

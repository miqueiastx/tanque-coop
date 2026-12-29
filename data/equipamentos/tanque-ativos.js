// ============================================================================
// EQUIPAMENTOS — ATIVOS DO TANQUE (v0.11.0): vão nos encaixes LB e RB.
// ----------------------------------------------------------------------------
// Cada peça é uma habilidade (mesmos tipos e campos das habilidades das fichas
// de tanque: veja data/veiculos/tatu.js). A peça vale para QUALQUER tanque:
// comprada uma vez, aparece na garagem de todos, com o mesmo nível.
//   nome, icone (src/game/icones.js), descricao (curta)
//   explica: o que a peça faz no jogo, em frase de criança (a Aurora fala na tela EQUIPAR; v0.18.2)
//   preco: diamantes para comprar avulso (0 = vem com o tanque inicial).
//          A peça também vem junto com o tanque que a usa (data/veiculos/*.js,
//          bloco "equipamentos"); quem já comprou avulso paga menos pelo tanque.
//   custos (opcional): preço de cada nível 1 a 5; sem ele, vale
//          data/garagem.js, equipamentos.custosPadrao.
//   habilidade: a habilidade no nível base (recém-comprada).
//   niveis: o que MUDA em cada nível 1..5 (valores finais, não somas).
//          multDano multiplica o dano da arma da habilidade (1 = igual).
//   mostrar: o número que aparece na garagem em cada nível (base, 1..5) e o texto.
//   poder: pontos de Poder em cada nível (base, 1..5) — só conta equipada.
// Um tanque pode trocar números de uma peça só para ele (ex.: o Nitro da Lebre):
// bloco "equipamentos.ajustes" da ficha do tanque.
// ============================================================================
export default {
  // Míssil teleguiado (vem com o Tatu). 3 x 35 = 105 de dano por salva; nível 5: 4 mísseis de 38.
  missil: {
    nome: 'Míssil', icone: 'foguete', preco: 0,
    descricao: 'Mísseis que perseguem o inimigo.',
    explica: 'Mísseis que vão atrás do inimigo!',
    mostrar: { texto: '{n} de dano', valores: [105, 108, 111, 114, 118, 121] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: { nome: 'Míssil', tipo: 'missil_teleguiado', recarga: 7, arma: 'missil-tatu',
      quantidade: 3, intervalo: 0.18, piscarPronto: true,
      alcance: 45, cone: 35, curvaMaxima: 140, som: 'missil_lancamento' },
    niveis: [{ multDano: 1.03 }, { multDano: 1.06 }, { multDano: 1.09 }, { multDano: 1.12 }, { multDano: 1.15 }]
  },

  // Nitro (vem com o Tatu; a Lebre usa números próprios, veja data/veiculos/lebre.js).
  nitro: {
    nome: 'Nitro', icone: 'chama', preco: 0,
    descricao: 'Arrancada para o lado do analógico.',
    explica: 'Uma arrancada bem rápida!',
    mostrar: { texto: '{n} s de nitro', valores: [0.9, 0.95, 1.0, 1.05, 1.1, 1.15] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: { nome: 'Nitro', tipo: 'impulso', recarga: 8,
      impulsoInicial: 6,       // tranco na saída (m/s a mais na hora)
      duracao: 0.9, aceleracao: 16,
      multVelocidade: 1.8,     // rodas podem girar 1,8x mais rápido durante o nitro
      velocidadeMaxima: 17,    // m/s
      retorno: 0.8,            // segundos voltando ao normal
      vertical: 0,             // sem pulo (ex.: 3 = dá um pulinho)
      limiarDirecao: 0.3,
      giroMaximo: 60, rastro: '#7fd3ff', som: 'nitro_turbina',
      visual: {
        coresChama: ['#ffd23f', '#ff7b39', '#fff3b0'], tamanhoChama: 0.32,
        linhas: 0.7,           // chance por passo de surgir uma linha de velocidade (0 a 1)
        corLinhas: '#ffffff',
        tremor: 0.35,          // tranco da câmera (0 a 1)
        zoom: -0.07            // zoom rápido na arrancada (negativo = afasta 7% e volta)
      } },
    niveis: [{ duracao: 0.95 }, { duracao: 1.0 }, { duracao: 1.05 }, { duracao: 1.1 }, { duracao: 1.15 }]
  },

  // Mina (vem com o Jabuti; avulsa por 600). 95 de dano; nível 5: até 4 no chão.
  // v0.47.0: é lançada para a FRENTE (antes caía atrás, e quase nunca acertava). Metros e segundos:
  //   alcanceMinimo, alcanceMaximo = a faixa em que ela procura o inimigo de chão mais perto; antesDoInimigo = cai tanto antes dele;
  //   distancia = onde cai sem ninguém na faixa; velocidadeVoo (m/s), tempoMinimo e gravidadeVoo (m/s²) = o arco: mais gravidade, arco mais alto;
  //   armar = depois de cair, quanto demora para valer
  mina: {
    nome: 'Mina', icone: 'mina', preco: 600,
    descricao: 'Mina lançada para a frente.',
    explica: 'Lança uma mina para a frente. Explode quando o inimigo passa!',
    mostrar: { texto: '{n} de dano', valores: [95, 98, 101, 104, 106, 109] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: { nome: 'Mina', tipo: 'mina', recarga: 4, arma: 'mina-jabuti', piscarPronto: true,
      alcanceMinimo: 6, alcanceMaximo: 22, distancia: 12, antesDoInimigo: 0.6, velocidadeVoo: 24, tempoMinimo: 0.35, gravidadeVoo: 22,
      armar: 0.3, duracao: 20, raioGatilho: 1.1, maximo: 3,
      som: 'mina_soltar', somQueda: 'impacto_bala', somArmada: 'mina_armada',
      aparencia: { raio: 0.45, cor: '#6b6a4a', corBase: '#4a4733', corLuz: '#ff3b30', corRastro: '#fff3b0' } },
    niveis: [{ multDano: 1.03 }, { multDano: 1.06 }, { multDano: 1.09 }, { multDano: 1.12 }, { multDano: 1.15, maximo: 4 }]
  },

  // Investida (vem com o Jabuti; avulsa por 700). 60 de dano; nível 5: 95 e dura mais.
  investida: {
    nome: 'Investida', icone: 'investida', preco: 700,
    descricao: 'Arrancada que atropela o inimigo.',
    explica: 'O tanque corre e atropela o inimigo!',
    mostrar: { texto: '{n} de dano', valores: [60, 62, 64, 66, 68, 70] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: { nome: 'Investida', tipo: 'investida', recarga: 7,
      impulsoInicial: 7, duracao: 0.55, aceleracao: 22, multVelocidade: 2, velocidadeMaxima: 15,
      dano: 60, empurrao: 55, empurraoVertical: 30, alcance: 0.5, recuo: 4,
      giroMaximo: 35, estabilizar: 0.6, tremor: 0.5,
      som: 'investida', somImpacto: 'investida_impacto', rastro: '#ffd27a',
      visual: { coresChama: ['#ffd23f', '#ff7b39', '#fff3b0'], tamanhoChama: 0.3, linhas: 0.8, corLinhas: '#ffffff', tremor: 0.3, zoom: -0.05 } },
    niveis: [{ dano: 62 }, { dano: 64 }, { dano: 66 }, { dano: 68 }, { dano: 70 }]
  },

  // Leque de foguetes (vem com a Lebre; avulso por 800). 6 x 28 = 168; nível 5: 8 foguetes de 30.
  foguetes: {
    nome: 'Foguetes', icone: 'leque', preco: 800,
    descricao: 'Leque de foguetes na frente do cano.',
    explica: 'Vários foguetes de uma vez, na frente do cano!',
    mostrar: { texto: '{n} de dano', valores: [168, 173, 178, 183, 188, 193] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: { nome: 'Foguetes', tipo: 'leque', icone: 'leque', recarga: 6, arma: 'foguete-lebre', piscarPronto: true,
      quantidade: 6, abertura: 32, intervalo: 0.05, dispersao: 3, recuo: 0.5 },
    niveis: [{ multDano: 1.03 }, { multDano: 1.06 }, { multDano: 1.09 }, { multDano: 1.12 }, { multDano: 1.15 }]
  },

  // ---------------------------------------------------------- v0.11.2
  // Chicletão (avulso por 500). Bola rosa que gruda quem estiver perto de onde cai:
  // rodas e canhão ficam mais lentos por alguns segundos. No chefe, só 1/4 do efeito.
  //   efeitoAlvo: efeito que fica em quem a arma acerta (veja data/armas/chiclete.js)
  //     duracao (s), chefe (fração no chefe), efeito.velocidadeMult (rodas) e
  //     efeito.ritmoMult (recarga do canhão): 0,6 = 40% mais lento.
  chiclete: {
    nome: 'Chicletão', icone: 'chiclete', preco: 500,
    descricao: 'Bola de chiclete: quem estiver perto fica grudado e lento.',
    explica: 'O inimigo fica grudado e anda devagar!',
    mostrar: { texto: '{n}% mais lento', valores: [40, 41, 42, 43, 44, 45] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: { nome: 'Chicletão', tipo: 'leque', recarga: 9, arma: 'chiclete',
      quantidade: 1, abertura: 0, dispersao: 0, recuo: 0.3,
      efeitoAlvo: { duracao: 3, chefe: 0.25,
        efeito: { velocidadeMult: 0.6, ritmoMult: 0.6 },
        visual: { tipo: 'chiclete', cor: '#ff7ab8', corClara: '#ffd0e6', cores: ['#ff7ab8', '#ffc1dc'], respingo: 8, poca: true, larguraPoca: 2.6 } } },
    niveis: [
      { 'efeitoAlvo.efeito.velocidadeMult': 0.59, 'efeitoAlvo.efeito.ritmoMult': 0.59, 'efeitoAlvo.duracao': 3.1 },
      { 'efeitoAlvo.efeito.velocidadeMult': 0.58, 'efeitoAlvo.efeito.ritmoMult': 0.58, 'efeitoAlvo.duracao': 3.2 },
      { 'efeitoAlvo.efeito.velocidadeMult': 0.57, 'efeitoAlvo.efeito.ritmoMult': 0.57, 'efeitoAlvo.duracao': 3.3 },
      { 'efeitoAlvo.efeito.velocidadeMult': 0.56, 'efeitoAlvo.efeito.ritmoMult': 0.56, 'efeitoAlvo.duracao': 3.4 },
      { 'efeitoAlvo.efeito.velocidadeMult': 0.55, 'efeitoAlvo.efeito.ritmoMult': 0.55, 'efeitoAlvo.duracao': 3.5 }]
  },

  // Mola Maluca (avulsa por 700). Pula ~2,5 m (para o lado do analógico) e, ao cair, machuca e
  // empurra quem estiver a até "raio" m. O casco não gira no ar (giroMaximo/estabilizar, como a
  // Investida). Queda baixa (menos de "quedaCheia" m/s) bate mais fraco (até metade).
  mola: {
    nome: 'Mola Maluca', icone: 'mola', preco: 700,
    descricao: 'Pula alto e cai esmagando quem estiver perto.',
    explica: 'Pula bem alto e cai esmagando os inimigos!',
    mostrar: { texto: '{n} de dano na queda', valores: [30, 33, 36, 39, 42, 45] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: { nome: 'Mola Maluca', tipo: 'mola', recarga: 7,
      altura: 2.5, avanco: 3, armar: 0.25, tempoMaximo: 3,
      giroMaximo: 40, estabilizar: 0.7,
      dano: 30, raio: 3.5, quedaCheia: 7, empurrao: 30, empurraoVertical: 22,
      poeira: 10, tremor: 0.5, som: 'mola_boing', somQueda: 'mola_queda',
      visual: { tipo: 'mola', cor: '#c9d3dc', corAnel: '#fff3b0' } },
    niveis: [{ dano: 33 }, { dano: 36 }, { dano: 39 }, { dano: 42 }, { dano: 45 }]
  },

  // Guarda-chuva de Aço (avulso por 900). Abre em cima do tanque e segura parte do dano.
  // NÃO soma com o Escudo do drone (efeito.grupo igual): vale o mais forte dos dois.
  guardachuva: {
    nome: 'Guarda-chuva de Aço', icone: 'guardachuva', preco: 900,
    descricao: 'Guarda-chuva de lata que segura parte do dano.',
    explica: 'Um guarda-chuva de lata segura parte do dano!',
    mostrar: { texto: 'segura {n}% do dano', valores: [40, 41.5, 43, 44.5, 46, 47.5] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: { nome: 'Guarda-chuva', tipo: 'protecao', recarga: 12, duracao: 2.5, som: 'guardachuva_abre',
      efeito: { danoRecebidoMult: 0.6, grupo: 'protecao' },   // 0,6 = deixa passar 60% (segura 40%)
      visual: { tipo: 'guardachuva', cor: '#d94a3a', corListra: '#f2efe6', corFaisca: '#ffd23f' } },
    niveis: [{ 'efeito.danoRecebidoMult': 0.585, duracao: 2.6 }, { 'efeito.danoRecebidoMult': 0.57, duracao: 2.7 },
      { 'efeito.danoRecebidoMult': 0.555, duracao: 2.8 }, { 'efeito.danoRecebidoMult': 0.54, duracao: 2.9 },
      { 'efeito.danoRecebidoMult': 0.525, duracao: 3 }]
  },

  // ---------------------------------------------------------- v0.13.0 (vêm com o Robô Titã)
  // Soco-Foguete (avulso por 900; até a v0.27.1 vinha com o Titã, que não o usa mais). O punho sai voando RETO para a frente do
  // veículo (na altura do braço), acerta o primeiro inimigo no caminho — dano forte e empurrão —
  // e volta para o braço. Sem acertar ninguém, vai até "alcance" m (ou bate no chão) e volta.
  //   velocidade / velocidadeVolta (m/s), raio (m: tamanho da área que acerta), dano,
  //   empurrao / empurraoVertical (força do empurrão), tremor (câmera), chefe (fração no chefe).
  //   Em tanque sem punho no desenho, sai da boca do cano.
  soco: {
    nome: 'Soco-Foguete', icone: 'soco', preco: 900,
    descricao: 'O punho voa, acerta forte e volta.',
    explica: 'O punho voa, bate forte e volta!',
    mostrar: { texto: '{n} de dano', valores: [85, 89, 93, 97, 101, 105] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: { nome: 'Soco-Foguete', tipo: 'soco', recarga: 6, piscarPronto: true,
      velocidade: 24, velocidadeVolta: 30, alcance: 10, raio: 0.9,
      dano: 85, empurrao: 45, empurraoVertical: 18, chefe: 0.5, tremor: 0.45,
      som: 'soco_foguete', somImpacto: 'soco_impacto',
      visual: { coresChama: ['#ffd23f', '#ff7b39', '#fff3b0'], tamanhoChama: 0.22 } },
    niveis: [{ dano: 89 }, { dano: 93 }, { dano: 97 }, { dano: 101 }, { dano: 105, alcance: 11 }]
  },

  // Salva do Ombro (vem com o Titã; avulsa por 900; v0.28.0). "quantidade" mísseis teleguiados, um a cada
  // "intervalo" s. No Titã saem do lançador do ombro (as pontas somem uma a uma e voltam na recarga);
  // em outro tanque, da boca do cano, como a peça Míssil.
  //   acerto (0 a 1): chance de cada míssil perseguir o alvo; os outros saem reto, com um desvio de até
  //   "erro" graus. Boa parte acerta, mas não todos.
  salva: {
    nome: 'Salva do Ombro', icone: 'salva', preco: 900,
    descricao: '4 mísseis do ombro, um atrás do outro.',
    explica: 'O ombro solta quatro mísseis, um atrás do outro!',
    mostrar: { texto: '{n} de dano', valores: [152, 157, 161, 166, 170, 175] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: { nome: 'Salva', tipo: 'missil_teleguiado', recarga: 5, arma: 'missil-tita', ombro: true,
      quantidade: 4, intervalo: 0.15, piscarPronto: true, acerto: 0.65, erro: 13,
      alcance: 42, cone: 30, curvaMaxima: 150, som: 'missil_lancamento' },
    niveis: [{ multDano: 1.03 }, { multDano: 1.06 }, { multDano: 1.09 }, { multDano: 1.12 }, { multDano: 1.15 }]
  },

  // Pulo a Jato (vem com o Titã; avulso por 800). Os propulsores levantam o veículo bem alto e,
  // no ar, o analógico esquerdo leva para os lados (controle no ar). Ao pousar: pequeno impacto
  // (machuca e empurra quem estiver perto, como a Mola Maluca, só que mais fraco).
  //   altura (m), empuxo (s com os propulsores ligados empurrando para cima depois do salto),
  //   controle (aceleração para os lados no ar, m/s²), velocidadeAr (m/s máximos para os lados),
  //   alturaMaxima (m acima do chão: nunca passa disso — nem do teto da fase, nem da tela),
  //   armar, tempoMaximo, giroMaximo, estabilizar: como na Mola Maluca.
  pulo: {
    nome: 'Pulo a Jato', icone: 'jato', preco: 800,
    descricao: 'Propulsores: salto alto, guiado no ar.',
    explica: 'Um salto alto, e você guia no ar!',
    mostrar: { texto: '{n} m de altura', valores: [6, 6.3, 6.6, 6.9, 7.2, 7.5] },
    poder: [0, 1, 2, 3, 4, 5],
    habilidade: { nome: 'Pulo a Jato', tipo: 'pulo_jato', recarga: 7,
      altura: 6, empuxo: 0.5, controle: 16, velocidadeAr: 8, alturaMaxima: 9,
      armar: 0.35, tempoMaximo: 5, giroMaximo: 30, estabilizar: 0.8,
      dano: 25, raio: 3.2, quedaCheia: 10, empurrao: 25, empurraoVertical: 14,
      poeira: 12, tremor: 0.45, som: 'pulo_jato', somQueda: 'pulo_queda',
      visual: { coresChama: ['#ffd23f', '#ff7b39', '#fff3b0'], tamanhoChama: 0.3, corAnel: '#fff3b0' } },
    niveis: [{ altura: 6.3 }, { altura: 6.6 }, { altura: 6.9 }, { altura: 7.2 }, { altura: 7.5, dano: 32 }]
  }
};

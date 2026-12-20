// ============================================================================
// EQUIPAMENTOS — ATIVOS DO TANQUE (v0.11.0): vão nos encaixes LB e RB.
// ----------------------------------------------------------------------------
// Cada peça é uma habilidade (mesmos tipos e campos das habilidades das fichas
// de tanque: veja data/veiculos/tatu.js). A peça vale para QUALQUER tanque:
// comprada uma vez, aparece na garagem de todos, com o mesmo nível.
//   nome, icone (src/game/icones.js), descricao (curta)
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
    mostrar: { texto: '{n} de dano', valores: [105, 111, 117, 123, 129, 152] },
    poder: [0, 1, 2, 3, 4, 7],
    habilidade: { nome: 'Míssil', tipo: 'missil_teleguiado', recarga: 7, arma: 'missil-tatu',
      quantidade: 3, intervalo: 0.18, piscarPronto: true,
      alcance: 45, cone: 35, curvaMaxima: 140, som: 'missil_lancamento' },
    niveis: [{ multDano: 1.057 }, { multDano: 1.114 }, { multDano: 1.171 }, { multDano: 1.229 }, { quantidade: 4, multDano: 1.086 }]
  },

  // Nitro (vem com o Tatu; a Lebre usa números próprios, veja data/veiculos/lebre.js).
  nitro: {
    nome: 'Nitro', icone: 'chama', preco: 0,
    descricao: 'Arrancada para o lado do analógico.',
    mostrar: { texto: '{n} s de nitro', valores: [0.9, 0.95, 1.0, 1.05, 1.1, 1.2] },
    poder: [0, 1, 2, 3, 4, 7],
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
    niveis: [{ duracao: 0.95 }, { duracao: 1.0 }, { duracao: 1.05 }, { duracao: 1.1 }, { duracao: 1.2 }]
  },

  // Mina (vem com o Jabuti; avulsa por 600). 95 de dano; nível 5: até 4 no chão.
  mina: {
    nome: 'Mina', icone: 'mina', preco: 600,
    descricao: 'Mina que explode quando o inimigo passa.',
    mostrar: { texto: '{n} de dano', valores: [95, 100, 106, 112, 118, 125] },
    poder: [0, 1, 2, 3, 4, 7],
    habilidade: { nome: 'Mina', tipo: 'mina', recarga: 4, arma: 'mina-jabuti', piscarPronto: true,
      distanciaAtras: 0.4, armar: 0.5, duracao: 20, raioGatilho: 1.1, maximo: 3,
      som: 'mina_soltar', somArmada: 'mina_armada',
      aparencia: { raio: 0.45, cor: '#6b6a4a', corBase: '#4a4733', corLuz: '#ff3b30' } },
    niveis: [{ multDano: 1.053 }, { multDano: 1.116 }, { multDano: 1.179 }, { multDano: 1.242 }, { multDano: 1.316, maximo: 4 }]
  },

  // Investida (vem com o Jabuti; avulsa por 700). 60 de dano; nível 5: 95 e dura mais.
  investida: {
    nome: 'Investida', icone: 'investida', preco: 700,
    descricao: 'Arrancada que atropela o inimigo.',
    mostrar: { texto: '{n} de dano', valores: [60, 66, 72, 78, 84, 95] },
    poder: [0, 1, 2, 3, 4, 7],
    habilidade: { nome: 'Investida', tipo: 'investida', recarga: 7,
      impulsoInicial: 7, duracao: 0.55, aceleracao: 22, multVelocidade: 2, velocidadeMaxima: 15,
      dano: 60, empurrao: 55, empurraoVertical: 30, alcance: 0.5, recuo: 4,
      giroMaximo: 35, estabilizar: 0.6, tremor: 0.5,
      som: 'investida', somImpacto: 'investida_impacto', rastro: '#ffd27a',
      visual: { coresChama: ['#ffd23f', '#ff7b39', '#fff3b0'], tamanhoChama: 0.3, linhas: 0.8, corLinhas: '#ffffff', tremor: 0.3, zoom: -0.05 } },
    niveis: [{ dano: 66 }, { dano: 72 }, { dano: 78 }, { dano: 84 }, { dano: 95, duracao: 0.7 }]
  },

  // Leque de foguetes (vem com a Lebre; avulso por 800). 6 x 28 = 168; nível 5: 8 foguetes de 30.
  foguetes: {
    nome: 'Foguetes', icone: 'leque', preco: 800,
    descricao: 'Leque de foguetes na frente do cano.',
    mostrar: { texto: '{n} de dano', valores: [168, 176, 184, 192, 200, 240] },
    poder: [0, 1, 2, 3, 4, 7],
    habilidade: { nome: 'Foguetes', tipo: 'leque', icone: 'leque', recarga: 6, arma: 'foguete-lebre', piscarPronto: true,
      quantidade: 6, abertura: 32, intervalo: 0.05, dispersao: 3, recuo: 0.5 },
    niveis: [{ multDano: 1.048 }, { multDano: 1.095 }, { multDano: 1.143 }, { multDano: 1.19 }, { quantidade: 8, multDano: 1.071 }]
  }
};

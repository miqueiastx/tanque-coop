// ============================================================================
// EQUIPAMENTOS — MÓDULOS DO TANQUE (v0.11.0): encaixes de módulo 1 e 2.
// ----------------------------------------------------------------------------
// Módulo = efeito que fica ligado a partida toda. Comprado uma vez, vale para
// todos os tanques. O 2º encaixe é pago uma vez (data/garagem.js, encaixes).
//   nome, icone (src/game/icones.js), descricao, preco, custos (opcional, níveis 1..5)
//   valores: o efeito no nível base (recém-comprado) e nos níveis 1 a 5.
//   campos: o que o módulo multiplica na ficha do tanque (caminhos com pontos).
//           SOMA com as melhorias: Blindagem +50% e Casca Grossa +25% = +75% (não 1,5 x 1,25).
//   efeito (no lugar de campos): efeito especial do jogo, com o valor do nível:
//           curaFimOnda   = fração da vida máxima consertada no fim de cada onda
//           bonusDiamantes = fração a mais nos diamantes dos inimigos, torres e chefes
//   mostrar.texto: frase da garagem ({n} = percentual).
//   pesoPoder: Poder por ponto percentual (como as melhorias; 0 = não conta).
//   sinal: o que aparece no jogo quando o módulo age (pré-desenhado, sem custo
//          quando o módulo não está equipado):
//     quando: 'tiro' (canhão), 'andar' (motor), 'dano' (tanque apanhou),
//             'pronta' (LB/RB recarregou), 'fimOnda', 'diamantes', 'subida' (rampa)
//     faiscas (quantas), fumaca (quantas), anel (raio em metros), cor, intervalo (s mínimo entre dois)
// ============================================================================
export default {
  motor: {
    nome: 'Motor Arretado', icone: 'velocidade', preco: 400,
    descricao: 'Anda e acelera mais rápido.',
    explica: 'O tanque corre mais e arranca com mais força!',
    campos: ['motor.velocidade', 'motor.torque'],
    valores: [1.1, 1.12, 1.13, 1.14, 1.15, 1.16],
    mostrar: { texto: '+{n}% de velocidade' }, pesoPoder: 0.3,
    sinal: { quando: 'andar', fumaca: 1, cor: '#d8d0c4', intervalo: 0.12 }
  },
  casca: {
    nome: 'Casca Grossa', icone: 'casca', preco: 500,
    descricao: 'Mais vida para aguentar.',
    explica: 'O tanque ganha mais vida!',
    campos: ['vida'],
    valores: [1.12, 1.14, 1.15, 1.16, 1.17, 1.18],
    mostrar: { texto: '+{n}% de vida' }, pesoPoder: 0.4,
    sinal: { quando: 'dano', anel: 2.6, faiscas: 6, cor: '#ffd23f', intervalo: 0.6 }
  },
  polvora: {
    nome: 'Pólvora Apimentada', icone: 'polvora', preco: 600,
    descricao: 'Canhão, mísseis e minas batem mais forte.',
    explica: 'O tiro e os poderes de ataque ficam mais fortes!',
    campos: ['canhao.multiplicadorDano'],
    valores: [1.1, 1.12, 1.13, 1.14, 1.15, 1.16],
    mostrar: { texto: '+{n}% de dano' }, pesoPoder: 0.4,
    sinal: { quando: 'tiro', faiscas: 7, cor: '#ff6a1f' }
  },
  dedo: {
    nome: 'Dedo Ligeiro', icone: 'recarga', preco: 600,
    descricao: 'LB e RB voltam mais cedo.',
    explica: 'Os poderes LB e RB voltam mais cedo!',
    campos: ['habilidades.lb.recarga', 'habilidades.rb.recarga'],
    valores: [0.88, 0.86, 0.85, 0.84, 0.83, 0.82],
    mostrar: { texto: '-{n}% de recarga (LB RB)' }, pesoPoder: 0.4,
    sinal: { quando: 'pronta', anel: 2.2, faiscas: 5, cor: '#5fd3ff' }
  },
  kit: {
    nome: 'Kit Remendo', icone: 'cruz', preco: 500,
    descricao: 'Conserta o tanque no fim de cada onda.',
    explica: 'O tanque ganha vida no fim de cada onda!',
    efeito: 'curaFimOnda',
    valores: [0.12, 0.14, 0.15, 0.16, 0.17, 0.18],
    mostrar: { texto: '+{n}% de vida no fim da onda' }, pesoPoder: 0.3,
    sinal: { quando: 'fimOnda', anel: 2.4, faiscas: 8, cor: '#6dff7a', numero: true }
  },
  ima: {
    nome: 'Ímã Guloso', icone: 'ima', preco: 400,
    descricao: 'Mais diamantes de cada inimigo.',
    explica: 'Cada inimigo dá mais diamantes!',
    efeito: 'bonusDiamantes',
    valores: [0.15, 0.17, 0.19, 0.21, 0.23, 0.25],
    mostrar: { texto: '+{n}% de diamantes' }, pesoPoder: 0,
    sinal: { quando: 'diamantes', cor: '#7fe8ff' }
  },
  // Esteira Grudenta: rodas agarram mais (sobe rampa mais íngreme e escorrega menos).
  // Cuidado ao aumentar: atrito alto também faz o tanque empinar ao arrancar (BACKLOG).
  esteira: {
    nome: 'Esteira Grudenta', icone: 'esteira', preco: 400,
    descricao: 'Sobe rampas mais íngremes e segura no chão.',
    explica: 'O tanque não escorrega e sobe ladeiras melhor!',
    campos: ['rodas.atrito'],
    valores: [1.2, 1.24, 1.28, 1.32, 1.36, 1.45],
    mostrar: { texto: '+{n}% de aderência' }, pesoPoder: 0.1,
    sinal: { quando: 'subida', fumaca: 1, cor: '#c9b08a', intervalo: 0.15 }
  }
};

// ============================================================================
// FICHA DE VEÍCULO — "Jabuti" (tanque PESADO da garagem)
// Lento e resistente: canhão pesado, minas e investida. Especial: bombardeiro.
// Referência de desenho: imagens/referencias/tanque-jabuti.jpeg (areia/oliva
// camuflado, saias de blindagem, 6 rodas, robô de cabeça laranja).
// Campos explicados em data/veiculos/tatu.js; aqui só o que muda.
// ============================================================================
import pecasPintadas from './pecas-pintadas-jabuti.js';   // GERADO: Jabuti pintado (v0.16.2)

import evolucaoJabuti from './evolucao-jabuti.js';   // GERADO: peças que a garagem acopla (v0.41.0)
import oficina from '../oficina/jabuti.js';   // garagem nova: peças grandes (v0.41.0)
import apoioPintado from '../apoio/pecas-pintadas-bombardeiro.js';   // GERADO: bombardeiro pintado (v0.23.0)

export default {
  id: 'jabuti',
  nome: 'Jabuti Pesado',
  sons: { motor: 'motor_tanque', dano: 'impacto_tanque', destruido: 'explosao_jogador', desvirar: 'desvirar' },
  vida: 600,              // v0.42.1: 760. v0.47.0: voltou a 600, porque a Mina passou a acertar (bots, fase 4: cerca de 70%)

  chassi: { largura: 3.9, altura: 1.05, chanfro: 0.3, densidade: 1.45, atrito: 0.45, amortecimentoGiro: 0.45 },
  torre: { x: -0.15, y: 0.6, raio: 0.72 },
  rodas: {
    raio: 0.44,
    posicoesX: [-1.45, -0.48, 0.48, 1.45],
    alturaY: -0.68,
    densidade: 1.2, atrito: 0.95, suspensaoHz: 4.2, amortecimento: 0.75
  },
  // ~8,8 m/s (o Tatu: ~9). Torque alto porque ele é pesado.
  motor: { velocidade: 20, torque: 64 },

  canhao: {
    arma: 'canhao-jabuti',
    anguloMin: -25, anguloMax: 75, anguloInicial: 15,
    velocidadeGiro: 55, expoenteGiro: 1.6,
    linhaMira: null,
    comprimento: 2.0,
    espessura: 0.3,
    multiplicadorDano: 1   // v0.42.1: 1,15. v0.47.0: voltou a 1, pelo mesmo motivo. Vale para o tiro, a Mina e a Investida
  },

  // Tipos novos (v0.6.0):
  //   mina:      lança uma mina para a frente. arma (só a explosão importa),
  //              onde ela cai: em data/equipamentos/tanque-ativos.js; armar (s até armar),
  //              duracao (s: explode sozinha), raioGatilho (m: inimigo tão perto
  //              assim faz explodir), maximo (minas ao mesmo tempo; a mais antiga
  //              explode se passar), som, somArmada, aparencia { raio, cor, corBase, corLuz }
  //   investida: arrancada curta para a FRENTE. duracao, aceleracao, impulsoInicial,
  //              velocidadeMaxima, multVelocidade, dano (no contato, 1 vez por
  //              inimigo), empurrao / empurraoVertical (impulso no inimigo),
  //              alcance (m além da frente), recuo, giroMaximo + estabilizar
  //              (seguram o casco para ele NÃO capotar), tremor, som, somImpacto, visual
  //   apoio_aereo com aeronave 'bombardeiro' e disparo 'bomba': as bombas caem
  //              da barriga, uma fileira ao longo do voo (misseis = quantas).
  habilidades: {
    // LB e RB: equipamentos (data/equipamentos/), escolhidos na garagem.
    especial: {
      nome: 'Bombardeiro', tipo: 'apoio_aereo', icone: 'bombardeiro',
      carga: 550, pesoTanque: 1, pesoDrone: 1, pesoChefe: 0.06, somPronto: 'especial_pronto',
      aeronave: 'bombardeiro', disparo: 'bomba', inerciaBomba: 0.5,
      duracao: 4.2, altura: 7.5, arma: 'bomba-bombardeiro', misseis: 10,
      inicioDisparo: 0.2, fimDisparo: 0.8, anguloSaida: 0, curvaMaxima: 0,
      som: 'bombardeiro_chegada',
      // v0.8.2: desenho em partes (src/engine/arte-aereos.js, ArteBombardeiro), da referência
      // imagens/referencias/bombardeiro.jpeg. baia = de onde as bombas saem (metros, antes de "tamanho").
      // v0.23.0: modo 'pintado' (src/engine/arte-aereo-pintado.js) ou 'codigo' (reserva); inclinacao = graus do nariz
      aparencia: { modo: 'pintado', pintado: apoioPintado, inclinacao: 0,
        tamanho: 1.25, opacidade: 1, corCorpo: '#7d8a4a', corAreia: '#c9b57a', corClaro: '#b9c48a', corEscuro: '#55602f',
        corVidro: '#9fe8f0', corFaixa: '#d9a441', corMetal: '#9aa4ad', corMetalEscuro: '#5f6a75', corHelice: '#dfe8ef',
        corBomba: '#4f5a2e', corRobo: '#f29a3a', corOlhos: '#5ff3ff', baia: { x: -0.5, y: -0.62 } }
    }
  },

  // Peças que vêm com o tanque (data/equipamentos/). Quem já comprou avulso paga menos.
  // ajustes: números próprios de uma peça neste tanque (v0.11.0, testes com bots): o Jabuti é
  // pesado, então Míssil e Foguetes recarregam mais devagar nele (8,5 e 10 s; nos outros: 7 e 6 s).
  equipamentos: {
    inicial: { lb: 'mina', rb: 'investida' },
    ajustes: { missil: { recarga: 8.5 }, foguetes: { recarga: 10 } }
  },

  garagem: {
    nome: 'Jabuti',
    descricao: 'Pesado: muita blindagem, canhão forte, minas e investida. Lento.',
    preco: 1500,           // v0.7.0: era 500 (economia mais lenta: ~4-6 partidas)
    oficina,               // a garagem nova (data/oficina/jabuti.js)
    armas: ['canhao-jabuti', 'canhao-tatu', 'metralhadora-dupla', 'metralhadora-giratoria', 'canhao-raio'],   // v0.41.0: a primeira vem com ele (explicado em tatu.js)
    atributos: { vida: 7, ataque: 6.5, velocidade: 3 },
    poder: 104,            // Poder sem melhorias (data/garagem.js, bloco "poder")
    melhorias: {
      vida: { nome: 'Blindagem', icone: 'vida', atributo: 'vida', texto: '+{n}% de vida',
        explica: 'O tanque ganha mais vida e aguenta mais pancada!',
        valor: { rotulo: 'Vida', campo: 'vida' },
        campos: ['vida'], niveis: [1.15, 1.28, 1.4, 1.5, 1.6] },
      dano: { nome: 'Munição', icone: 'dano', atributo: 'ataque', texto: '+{n}% de dano',
        explica: 'O tiro e os poderes de ataque ficam mais fortes!',
        valor: { rotulo: 'Dano do tiro', campo: 'canhao.multiplicadorDano', vezes: 'arma.dano' },
        campos: ['canhao.multiplicadorDano'], niveis: [1.15, 1.27, 1.38, 1.49, 1.6] },
      velocidade: { nome: 'Motor', icone: 'velocidade', atributo: 'velocidade', texto: '+{n}% de velocidade',
        explica: 'O tanque corre mais e arranca com mais força!',
        valor: { rotulo: 'Velocidade', campo: 'motor.velocidade', vezes: 'rodas.raio' },
        campos: ['motor.velocidade', 'motor.torque'], niveis: [1.06, 1.11, 1.16, 1.21, 1.26] },
      recarga: { nome: 'Oficina', icone: 'recarga', texto: '-{n}% de recarga (LB RB Y)',
        explica: 'LB e RB voltam mais cedo e o especial enche mais rápido!',
        valor: { rotulo: 'Espera do LB', campo: 'habilidades.lb.recarga', unidade: ' s' },
        campos: ['habilidades.lb.recarga', 'habilidades.rb.recarga', 'habilidades.especial.carga'],
        niveis: [0.9, 0.82, 0.75, 0.68, 0.62] }
    }
  },

  // Empurrão máximo de uma explosão (v0.6.1): a velocidade do casco muda no máximo
  // isto (m/s) por explosão, por mais forte que ela seja (morteiro, bomba do chefe).
  // Sem o campo, não há limite. Mais alto = voa mais longe com as explosões.
  empurraoMaximo: 4,
  // Desvirar (v0.14.0: aviso em 0,5 s, segurar Y 0,6 s, sozinho 2 s depois do aviso; campos explicados em tatu.js).
  desvirar: { anguloLimite: 75, tempoConfirmar: 0.5, tempoSegurar: 0.2, tempoAutomatico: 2, penalidadeVida: 25, alturaReposicao: 2, anguloDePe: 45 },   // anguloDePe: v0.16.1, ver tatu.js
  explosaoMorte: { particulas: 50, cores: ['#ffd166', '#ff7b39', '#7a7a7a', '#3d3d3d'], tamanho: 0.45, tremor: 0.8 },

  visual: {
    // v0.16.2: 'pintado' (PADRÃO) = montado com peças recortadas da arte (como o Tatu; saia blindada
    //   por cima das rodas). 'codigo' = o desenho por código abaixo (reserva; também pela chave
    //   "Tanques por código" do laboratório). Física e números não mudam.
    //   pintado: GERADO por python ferramentas/processar_cenario.py pintado-tanque jabuti
    //   a partir de data/veiculos/partes/jabuti-pintado.js.
    modo: 'pintado',
    pintado: pecasPintadas,
    evolucao: evolucaoJabuti,
    evolui: { arma: 'dano', blindagem: 'vida', motor: 'velocidade', lanca: 'recarga' },
    estilo: 'amigavel',
    torre: 'angular',       // torre de placas (a do Tatu é arredondada)
    esteira: 0.17,
    cores: {
      casco: '#b8a46a', cascoClaro: '#d2c088', cascoEscuro: '#8c7a48',
      cano: '#a8975f', canoClaro: '#c7b67c', canoEscuro: '#7d6f43',
      torre: '#bba86e', torreClaro: '#d6c48c', torreEscuro: '#8c7a48',
      rodas: '#b5a46c', rodasMiolo: '#7c6f45', pneu: '#3b3733',
      esteira: '#3f3a36', esteiraElos: '#6e665e',
      piloto: '#e8892f', pilotoEscuro: '#a85a1c'
    },
    detalhes: { paineis: 0, caixas: true, espinhos: 0, ferrugem: 0, rachaduras: 0 },
    rodagem: {
      rodas: 6, raioRoda: 0.27, abertura: -0.05,
      motriz: { raio: 0.32, altura: 0.12, x: 0.05 },
      guia: { raio: 0.28, altura: 0.15, x: 0 },
      roletes: [0.3, 0.5, 0.7], raioRolete: 0.1,
      corDentro: '#4a4430'
    },
    // Manchas de camuflagem (desenhadas por cima do casco) e saias de blindagem
    // (placas que cobrem a parte de cima da esteira). Metros a partir do centro.
    formas: [
      // camuflagem no casco (oliva sobre areia)
      { tipo: 'poligono', cor: '#7c8a4c', pontos: [-1.9, 0.12, -1.55, 0.3, -1.05, 0.26, -0.8, 0.1, -1.1, -0.02, -1.6, -0.04] },
      { tipo: 'poligono', cor: '#7c8a4c', pontos: [0.15, 0.36, 0.55, 0.46, 1.05, 0.4, 1.3, 0.2, 0.9, 0.06, 0.4, 0.14] },
      // saias de blindagem: 4 placas parafusadas cobrindo a parte de cima da esteira
      { tipo: 'retangulo', cor: '#b09c62', x: -1.5, y: -0.32, largura: 0.98, altura: 0.5, contorno: true },
      { tipo: 'retangulo', cor: '#b09c62', x: -0.5, y: -0.32, largura: 0.98, altura: 0.5, contorno: true },
      { tipo: 'retangulo', cor: '#b09c62', x: 0.5, y: -0.32, largura: 0.98, altura: 0.5, contorno: true },
      { tipo: 'poligono', cor: '#b09c62', contorno: true, pontos: [1.0, -0.07, 1.75, -0.07, 2.05, -0.3, 1.8, -0.57, 1.0, -0.57] },
      // camuflagem nas saias
      { tipo: 'poligono', cor: '#7c8a4c', pontos: [-1.95, -0.2, -1.45, -0.12, -1.2, -0.3, -1.5, -0.5, -1.95, -0.45] },
      { tipo: 'poligono', cor: '#7c8a4c', pontos: [-0.6, -0.12, -0.05, -0.16, 0.25, -0.4, -0.2, -0.55, -0.7, -0.4] },
      { tipo: 'poligono', cor: '#7c8a4c', pontos: [0.75, -0.3, 1.2, -0.12, 1.6, -0.25, 1.4, -0.52, 0.9, -0.52] },
      // parafusos das saias
      { tipo: 'circulo', cor: '#8c7a48', x: -1.9, y: -0.15, raio: 0.045, contorno: true },
      { tipo: 'circulo', cor: '#8c7a48', x: -1.1, y: -0.15, raio: 0.045, contorno: true },
      { tipo: 'circulo', cor: '#8c7a48', x: -0.9, y: -0.15, raio: 0.045, contorno: true },
      { tipo: 'circulo', cor: '#8c7a48', x: -0.1, y: -0.15, raio: 0.045, contorno: true },
      { tipo: 'circulo', cor: '#8c7a48', x: 0.1, y: -0.15, raio: 0.045, contorno: true },
      { tipo: 'circulo', cor: '#8c7a48', x: 0.9, y: -0.15, raio: 0.045, contorno: true },
      { tipo: 'circulo', cor: '#8c7a48', x: 1.1, y: -0.15, raio: 0.045, contorno: true },
      { tipo: 'circulo', cor: '#8c7a48', x: 1.7, y: -0.15, raio: 0.045, contorno: true }
    ]
  },
  aparencia: {
    corChassi: '#b8a46a', corBorda: '#5a4a28', corTorre: '#c4b07a',
    corCano: '#7d6f43', corRodas: '#c9c2a8', corEsteira: '#2b2b2b', corDetalhe: '#e8892f'
  }
};

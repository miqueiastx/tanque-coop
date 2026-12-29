// ============================================================================
// FICHA DE VEÍCULO — "Lebre" (tanque LEVE da garagem)
// Rápido e frágil: metralhadora dupla, leque de foguetes e nitro. Especial: caças.
// Referência de desenho: imagens/referencias/tanque-lebre.jpeg (azul e branco
// com listras, 4 rodas, aerofólio, canos duplos, robô branco de olhos ciano).
// Campos explicados em data/veiculos/tatu.js; aqui só o que muda.
// ============================================================================
import pecasPintadas from './pecas-pintadas-lebre.js';

import evolucaoLebre from './evolucao-lebre.js';   // GERADO: peças que a garagem acopla (v0.41.0)
import oficina from '../oficina/lebre.js';   // garagem nova: peças grandes (v0.41.0)
import apoioPintado from '../apoio/pecas-pintadas-jato.js';   // GERADO: jato pintado (v0.23.0)

export default {
  id: 'lebre',
  nome: 'Lebre Veloz',
  sons: { motor: 'motor_tanque', dano: 'impacto_tanque', destruido: 'explosao_jogador', desvirar: 'desvirar' },
  vida: 280,              // v0.6.0 balanceamento: com 200 perdia todas na fase 3 (bots)

  chassi: { largura: 3.3, altura: 0.85, chanfro: 0.3, densidade: 0.95, atrito: 0.4, amortecimentoGiro: 0.35 },
  torre: { x: -0.1, y: 0.45, raio: 0.6 },
  rodas: {
    raio: 0.4,
    posicoesX: [-1.2, 0, 1.2],
    alturaY: -0.56,
    densidade: 0.9, atrito: 0.95, suspensaoHz: 4.8, amortecimento: 0.7
  },
  // ~11,5 m/s (o Tatu: ~9).
  motor: { velocidade: 29, torque: 30 },

  canhao: {
    arma: 'metralhadora-dupla',
    anguloMin: -30, anguloMax: 80, anguloInicial: 12,
    velocidadeGiro: 85, expoenteGiro: 1.5,
    linhaMira: null,
    comprimento: 1.6,
    espessura: 0.26,
    multiplicadorDano: 1.3   // v0.42.1: era 1. Vale para o tiro e os Foguetes. Frágil, tem de derrubar depressa (bots, fase 4: 43% -> 70%)
  },

  // Tipo novo (v0.6.0):
  //   leque: vários foguetes NÃO guiados, espalhados em leque em volta do cano.
  //          arma, quantidade, abertura (graus do leque inteiro), intervalo
  //          (s entre um foguete e outro; 0 = todos juntos), dispersao (graus
  //          de erro extra), recuo, som (ao acionar; cada foguete toca o da arma)
  //   apoio_aereo com aeronave 'caca', disparo 'rajada' e formacao: dois caças
  //          passando baixo e atirando no inimigo mais perto à frente.
  habilidades: {
    // LB e RB: equipamentos (data/equipamentos/), escolhidos na garagem.
    especial: {
      nome: 'Caças', tipo: 'apoio_aereo', icone: 'jatos',
      carga: 450, pesoTanque: 1, pesoDrone: 1, pesoChefe: 0.06, somPronto: 'especial_pronto',
      aeronave: 'caca', disparo: 'rajada', formacao: [{ x: -4.5, y: -1.3 }],
      duracao: 2.6, altura: 5.5, arma: 'tiro-jato', misseis: 30,
      inicioDisparo: 0.15, fimDisparo: 0.8, anguloSaida: 25, curvaMaxima: 0, dispersao: 3,
      som: 'jatos_passagem',
      // v0.8.2: desenho em partes (src/engine/arte-aereos.js, ArteJato), da referência
      // imagens/referencias/jatos.jpeg.
      // v0.23.0: modo 'pintado' (src/engine/arte-aereo-pintado.js) ou 'codigo' (reserva); inclinacao = graus do nariz
      aparencia: { modo: 'pintado', pintado: apoioPintado, inclinacao: -2.3,
        tamanho: 1.0, opacidade: 1, corCorpo: '#2f7be0', corClaro: '#e8f0f6', corEscuro: '#1f56a8',
        corVidro: '#9fe8f0', corFaixa: '#ffffff', corDourado: '#e3b341', corMetal: '#9aa4ad', corMetalEscuro: '#5f6a75',
        corMissil: '#e8ecef', corRobo: '#e9eef2', corOlhos: '#5ff3ff' }
    }
  },

  // Peças que vêm com o tanque (data/equipamentos/). Quem já comprou avulso paga menos.
  // ajustes.nitro: o Nitro da Lebre tem números próprios (mais forte e de chama azul); os
  // níveis do Nitro (duração) valem igual.
  equipamentos: {
    inicial: { lb: 'foguetes', rb: 'nitro' },
    ajustes: {
      mina: { recarga: 11 },   // v0.47.0: comprada para a Lebre, a Mina demora mais (com os 4 s de fábrica ela vencia 88% na fase 4, contra 58% com os Foguetes)
      nitro: { recarga: 7, impulsoInicial: 7, aceleracao: 18, velocidadeMaxima: 20,
        visual: { coresChama: ['#7fd3ff', '#ffffff', '#3fa0ff'], tamanhoChama: 0.3, linhas: 0.8, corLinhas: '#ffffff', tremor: 0.3, zoom: -0.07 } }
    }
  },

  garagem: {
    nome: 'Lebre',
    feminino: true,        // "LB da Lebre", "Compre a Lebre"
    descricao: 'Leve e veloz: metralhadora dupla, leque de foguetes e nitro. Frágil.',
    preco: 2500,           // v0.7.0: era 800 (bem depois do Jabuti; ~4000 fica para o futuro robô)
    oficina,               // a garagem nova (data/oficina/lebre.js)
    armas: ['metralhadora-dupla', 'canhao-tatu', 'canhao-jabuti', 'metralhadora-giratoria', 'canhao-raio'],   // v0.41.0: a primeira vem com ela (explicado em tatu.js)
    atributos: { vida: 3, ataque: 6.5, velocidade: 8 },
    poder: 102,            // Poder sem melhorias (data/garagem.js, bloco "poder")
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
  empurraoMaximo: 5,
  // Desvirar (v0.14.0: aviso em 0,5 s, segurar Y 0,6 s, sozinho 2 s depois do aviso; campos explicados em tatu.js).
  desvirar: { anguloLimite: 75, tempoConfirmar: 0.5, tempoSegurar: 0.2, tempoAutomatico: 2, penalidadeVida: 15, alturaReposicao: 2, anguloDePe: 45 },   // anguloDePe: v0.16.1, ver tatu.js
  explosaoMorte: { particulas: 36, cores: ['#ffd166', '#ff7b39', '#7a7a7a', '#3d3d3d'], tamanho: 0.38, tremor: 0.6 },

  visual: {
    // v0.16.3: Lebre PINTADA (peças recortadas da arte: data/veiculos/partes/lebre-pintado.js, gerada por
    // "python ferramentas/processar_cenario.py pintado-tanque lebre"). 'codigo' = o desenho por código
    // abaixo (reserva; também pela chave "Tanques por código" do laboratório).
    modo: 'pintado',
    pintado: pecasPintadas,
    evolucao: evolucaoLebre,
    evolui: { arma: 'dano', blindagem: 'vida', motor: 'velocidade', lanca: 'recarga' },
    asaVibra: 0.03,       // pintado: quanto o aerofólio vibra (radianos) em alta velocidade e no Nitro; 0 = parado
    estilo: 'amigavel',
    torre: 'angular',
    cano: { anel: false, freio: false, duplo: true },   // metralhadora: dois canos finos
    esteira: 0.15,
    cores: {
      casco: '#2f7fd1', cascoClaro: '#5aa2e8', cascoEscuro: '#1f5a9a',
      cano: '#8d939b', canoClaro: '#b9bec4', canoEscuro: '#5f656c',
      torre: '#3388dc', torreClaro: '#64aaee', torreEscuro: '#1f5a9a',
      rodas: '#9aa3ad', rodasMiolo: '#5f6770', pneu: '#3b3733',
      esteira: '#3f3a36', esteiraElos: '#6e665e',
      piloto: '#e9edf1', pilotoEscuro: '#9aa3ad', olhos: '#5ff3ff'
    },
    detalhes: { paineis: 0, caixas: true, espinhos: 0, ferrugem: 0, rachaduras: 0 },
    rodagem: {
      rodas: 4, raioRoda: 0.3, abertura: -0.1,
      motriz: { raio: 0.32, altura: 0.1, x: 0.05 },
      guia: { raio: 0.26, altura: 0.14, x: 0 },
      roletes: [0.4, 0.62], raioRolete: 0.09,
      corDentro: '#2a3442'
    },
    // Aerofólio atrás (desenhado antes do casco) — dois suportes e a asa listrada.
    formasAtras: [
      { tipo: 'poligono', cor: '#8d939b', contorno: true, pontos: [-1.3, 0.3, -1.18, 0.3, -1.32, 1.0, -1.44, 1.0] },
      { tipo: 'poligono', cor: '#8d939b', contorno: true, pontos: [-0.9, 0.3, -0.78, 0.3, -0.92, 0.98, -1.04, 0.98] },
      { tipo: 'listras', cor: '#2f7fd1', cor2: '#ffffff', x: -1.3, y: 1.06, largura: 1.05, altura: 0.16, passo: 0.14 },
      { tipo: 'poligono', cor: '#1f5a9a', contorno: true, pontos: [-1.85, 0.94, -1.77, 1.3, -1.67, 1.3, -1.73, 0.98] }
    ],
    // Listras brancas diagonais no casco e saias azuis parafusadas.
    formas: [
      { tipo: 'retangulo', cor: '#2a74c2', x: -0.95, y: -0.28, largura: 1.0, altura: 0.42, contorno: true },
      { tipo: 'retangulo', cor: '#2a74c2', x: 0.05, y: -0.28, largura: 1.0, altura: 0.42, contorno: true },
      { tipo: 'poligono', cor: '#2a74c2', contorno: true, pontos: [0.55, -0.07, 1.35, -0.07, 1.6, -0.28, 1.35, -0.49, 0.55, -0.49] },
      { tipo: 'poligono', cor: '#ffffff', pontos: [-0.55, 0.4, -0.3, 0.4, -0.62, -0.49, -0.87, -0.49] },
      { tipo: 'poligono', cor: '#ffffff', pontos: [-0.2, 0.4, -0.08, 0.4, -0.4, -0.49, -0.52, -0.49] },
      { tipo: 'poligono', cor: '#ffffff', pontos: [1.05, 0.3, 1.3, 0.3, 1.12, -0.49, 0.87, -0.49] },
      { tipo: 'poligono', cor: '#ffffff', pontos: [1.4, 0.22, 1.52, 0.18, 1.35, -0.4, 1.23, -0.49] },
      { tipo: 'circulo', cor: '#1f5a9a', x: -1.35, y: -0.13, raio: 0.04, contorno: true },
      { tipo: 'circulo', cor: '#1f5a9a', x: -0.55, y: -0.13, raio: 0.04, contorno: true },
      { tipo: 'circulo', cor: '#1f5a9a', x: 0.45, y: -0.13, raio: 0.04, contorno: true },
      { tipo: 'circulo', cor: '#1f5a9a', x: 1.3, y: -0.13, raio: 0.04, contorno: true }
    ]
  },
  aparencia: {
    corChassi: '#2f7fd1', corBorda: '#173f6b', corTorre: '#3388dc',
    corCano: '#5f656c', corRodas: '#c9c2a8', corEsteira: '#2b2b2b', corDetalhe: '#5ff3ff'
  }
};

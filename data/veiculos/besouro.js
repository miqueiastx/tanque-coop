// ============================================================================
// FICHA DE VEÍCULO — "Besouro" (inimigo leve)
// Mesmos campos do tanque do jogador (veja data/veiculos/tatu.js) + o bloco
// "ia", usado quando este veículo é um inimigo.
// ============================================================================
import pecasPintadas from './pecas-pintadas-besouro.js';   // GERADO: besouro pintado (v0.20.0)

export default {
  id: 'besouro',
  nome: 'Besouro',
  // Sons (ids de data/audio/efeitos.js). Inimigos não têm som de motor (economiza CPU).
  sons: { destruido: 'explosao_inimigo', desvirar: 'desvirar' },
  vida: 80,
  pontos: 100,             // pontos ganhos ao destruir este inimigo
  diamantes: 2,               // diamantes ganhos ao destruir este inimigo

  chassi: { largura: 2.6, altura: 0.7, chanfro: 0.3, densidade: 1.0, atrito: 0.4, amortecimentoGiro: 0.3 },
  torre: { x: 0.1, y: 0.4, raio: 0.45 },
  rodas: {
    raio: 0.36, posicoesX: [-0.9, 0.9], alturaY: -0.5,
    densidade: 1.0, atrito: 0.9, suspensaoHz: 5, amortecimento: 0.7
  },
  motor: { velocidade: 16, torque: 18 },
  canhao: {
    arma: 'canhao-inimigo',
    anguloMin: -5, anguloMax: 70, anguloInicial: 25,
    velocidadeGiro: 70, comprimento: 1.2, espessura: 0.16,
    multiplicadorDano: 1
  },
  // Inimigos desviram sozinhos (tempoSegurar não se aplica a eles).
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 2, penalidadeVida: 0, alturaReposicao: 2 },

  // Comportamento do inimigo controlado pelo computador.
  ia: {
    distanciaPreferida: 16, // tenta ficar a esta distância do jogador
    distanciaMinima: 9,     // se o jogador chegar mais perto, dá ré
    alcance: 32,            // só atira se o jogador estiver até esta distância
    imprecisao: 9,          // erro de mira em graus (mais = erra mais)
    atrasoPrimeiroTiro: 1.5,// segundos após surgir antes do primeiro tiro
    pausaExtraTiro: 1.0,    // espera aleatória extra entre tiros (0 até este valor)
    intervaloMira: 0.6      // de quanto em quanto tempo recalcula a mira
  },

  explosaoMorte: { particulas: 28, cores: ['#ffd166', '#ff7b39', '#6b6b6b'], tamanho: 0.32, tremor: 0.4 },

  // Desenho em partes: molde 'brutal' mais enxuto (pequeno e ágil).
  // v0.20.0: 'pintado' (PADRÃO) = montado com peças recortadas da arte (como os tanques do jogador).
  //   'codigo' = o desenho por código abaixo (reserva; também pela chave "Tanques por código" do
  //   laboratório). Física e números não mudam. pintado: GERADO por
  //   python ferramentas/processar_cenario.py pintado-tanque besouro
  //   a partir de data/veiculos/partes/besouro-pintado.js.
  visual: {
    modo: 'pintado',
    pintado: pecasPintadas,
    estilo: 'brutal',
    detalhes: { espinhos: 3, ferrugem: 4, paineis: 1, caixas: false }
  },
  aparencia: {
    corChassi: '#b0473a', corBorda: '#5e1f18', corTorre: '#c8594a',
    corCano: '#4a2a25', corRodas: '#d9cfc4', corEsteira: '#2b2b2b', corDetalhe: '#ffe28a'
  }
};

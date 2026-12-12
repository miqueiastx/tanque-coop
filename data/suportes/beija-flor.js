// ============================================================================
// FICHA DE SUPORTE — "Beija-flor" (drone do Jogador 2)
// ----------------------------------------------------------------------------
// O drone segue o tanque sozinho; o jogador só mira, atira e usa habilidades.
// Distâncias em metros, tempos em segundos.
// ============================================================================
export default {
  id: 'beija-flor',
  nome: 'Beija-flor',

  // Como o drone acompanha o tanque.
  seguir: {
    distanciaAtras: 3,     // quantos metros atrás do tanque ele fica
    altura: 5.5,           // quantos metros acima do tanque
    alturaMinimaSolo: 3,   // nunca desce mais perto do chão que isto
    suavidade: 3,          // rapidez para alcançar a posição (mais = mais grudado)
    oscilacao: 0.25        // balanço para cima e para baixo (só visual)
  },

  // Arma do drone (id de uma ficha em data/armas/).
  arma: 'metralhadora-beija-flor',
  velocidadeMira: 720,     // graus por segundo que a mira acompanha o analógico

  // Energia gasta pelas habilidades.
  energia: {
    maxima: 100,
    regeneracao: 10        // energia recuperada por segundo
  },

  // Habilidades. O NOME de cada bloco (escudo, conserto, turbo) é a ação do
  // controle que dispara a habilidade (veja data/controles.js).
  //   custo    = energia gasta
  //   duracao  = quanto tempo o efeito dura no tanque
  //   recarga  = tempo de espera até poder usar de novo
  //   efeito   = o que muda no tanque enquanto dura:
  //       danoRecebidoMult -> multiplica o dano que o tanque recebe (0.25 = recebe só 25%)
  //       danoCausadoMult  -> multiplica o dano dos tiros do tanque (2 = dobro)
  //       curaPorSegundo   -> vida recuperada por segundo
  //   visual   = como o efeito aparece: tipo 'bolha', 'brilho' ou 'cruzes', e a cor
  habilidades: {
    escudo: {
      nome: 'Escudo', custo: 40, duracao: 4, recarga: 8,
      efeito: { danoRecebidoMult: 0.25 },
      visual: { tipo: 'bolha', cor: '#5fd3ff' }
    },
    conserto: {
      nome: 'Conserto', custo: 35, duracao: 2, recarga: 10,
      efeito: { curaPorSegundo: 30 },
      visual: { tipo: 'cruzes', cor: '#6dff7a' }
    },
    turbo: {
      nome: 'Turbo', custo: 30, duracao: 5, recarga: 10,
      efeito: { danoCausadoMult: 2 },
      visual: { tipo: 'brilho', cor: '#ffb030' }
    }
  },

  // Piloto automático (usado quando só existe 1 controle).
  iaAutomatica: {
    alcance: 26,           // só atira em inimigos até esta distância
    imprecisao: 4,         // erro de mira em graus
    danoParaEscudo: 45,    // liga o escudo se o tanque levar este dano...
    janelaDano: 2          // ...dentro destes segundos
  },

  aparencia: {
    tamanho: 0.7,          // raio do corpo
    corCorpo: '#3fa7d6',
    corBorda: '#1d5878',
    corHelice: '#e8f6ff',
    corOlho: '#ffe066',
    corArma: '#28323a'
  }
};

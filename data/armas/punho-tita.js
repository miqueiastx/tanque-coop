// ============================================================================
// FICHA DE ARMA — PUNHO-FOGUETE do Robô Titã (tiro básico, v0.28.0)
// O braço aponta para a mira, o punho dispara nessa direção, voa RETO (sem gravidade), acerta o
// primeiro inimigo, torre, chefe ou objeto do cenário no caminho e volta para a mão. As mãos se
// revezam: frente, trás, frente... e cada uma só dispara de novo quando o punho dela voltou.
// Quem voa e volta: src/game/efeitos-tita.js. Desenho e gesto dos braços: src/engine/arte-tita-novo.js
// (ângulos em data/veiculos/tita.js, visual.robo.mira).
//
//   velocidade: m/s na ida;  intervaloTiro: segundos entre um punho e outro;  dano: de cada punho
//   punho.alcance (m): sem acertar nada, volta daqui;  punho.volta: m/s na volta (na volta não machuca)
//   punho.raio (m): tamanho da área que acerta;  punho.empurrao: força do empurrão leve
//   punho.danoObjetos: quanto tira da resistência das árvores, casas e cercas (data/destruicao.js)
//   punho.turbo: com o Turbo do drone, a velocidade é multiplicada e o intervalo encolhe
//   punho.tremor / vibracao: da câmera e do controle quando acerta;  chama: tamanho do fogo atrás dele
// ============================================================================
export default {
  id: 'punho-tita',
  nome: 'Punho-Foguete',
  sons: { tiro: 'soco_foguete', explosao: 'soco_impacto' },

  velocidade: 32,
  gravidadeMult: 0,
  intervaloTiro: 0.75,
  dispersao: 0,
  recuo: 0,
  dano: 48,
  fracaoChefe: 0.7,        // no chefão, cada punho faz esta fração do dano (o Soco-Foguete também bate menos nele)

  punho: {
    alcance: 26, volta: 45, raio: 0.7, empurrao: 14, danoObjetos: 60,
    turbo: { velocidade: 1.4, intervalo: 0.7 },
    tremor: 0.12, vibracao: 0.35, chama: 0.75, cores: ['#ffd23f', '#ff7b39', '#fff3b0']
  },
  disparo: { particulas: 5, cor: '#ffe9a8', vibracao: 0.3, tamanho: 0.2 }
};

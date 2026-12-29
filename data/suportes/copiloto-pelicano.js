// ============================================================================
// FICHA DE SUPORTE — copiloto do Pelicano (Jogador 2, v0.54.0). Só existe dentro do Pelicano (data/veiculos/pelicano.js, "tripulante"):
// não aparece na garagem. Não voa sozinho: mira e atira com o canhão de baixo e cuida do escudo, do conserto e do ímã.
// Campos explicados em data/suportes/beija-flor.js.
// ============================================================================
export default {
  id: 'copiloto-pelicano',
  nome: 'Copiloto',
  dentroDe: 'pelicano',    // o veículo dele: usa os níveis comprados para o Pelicano

  seguir: { distanciaAtras: 0, altura: 0, alturaMinimaSolo: 0, suavidade: 20, oscilacao: 0 },

  arma: 'ventre-pelicano',
  multiplicadorDano: 1,
  mira: {
    velocidadeMaxima: 170, expoente: 2, limiarAnalogico: 0.3, aproximacao: 7, suavidade: 12,
    assistencia: { forca: 10, freio: 0.2, puxarParado: true, cone: 45, alcance: 30 },
    reticula: null
  },
  energia: { maxima: 100, regeneracao: 10 },
  habilidades: {},
  equipamentos: { inicial: { a: 'escudo', b: 'conserto', x: 'ima-pelicano' } },

  // As melhorias são compradas na página do Pelicano: aqui só está o que cada nível dele muda no copiloto (poder 0: já contou lá).
  garagem: {
    nome: 'Copiloto', preco: 0, descricao: 'Vem com o Pelicano.',
    atributos: { ataque: 5, cura: 5, energia: 5 },
    melhorias: {
      dano: { nome: 'Canhão', icone: 'dano', texto: '+{n}% de dano', poder: 0, campos: ['multiplicadorDano'], niveis: [1.15, 1.27, 1.38, 1.49, 1.6] },
      recarga: { nome: 'Bateria', icone: 'energia', texto: '+{n}% de energia', poder: 0, campos: ['energia.maxima', 'energia.regeneracao'], niveis: [1.1, 1.2, 1.3, 1.4, 1.5] }
    }
  },

  iaAutomatica: { alcance: 26, imprecisao: 4, danoParaEscudo: 45, janelaDano: 2 },
  aparencia: { tamanho: 0.7, piscarComTanque: false }
};

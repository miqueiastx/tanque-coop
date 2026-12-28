// ============================================================================
// FICHA DE ARMA — Canhão de raio (tiro básico, v0.38.0; à venda na garagem do Tatu)
// Segura para carregar e solta um raio reto que atravessa TODOS os inimigos da linha.
// Campos gerais em data/armas/canhao-tatu.js. Não tem projétil: o bloco "feixe" (src/game/armas-tanque.js) manda.
//   feixe:
//     carga    = segundos segurando o gatilho até disparar (contam dentro de intervaloTiro); soltar antes cancela de graça
//     largura  = grossura do raio (m); alcance = máximo (m), sempre cortado na borda da tela, no morro e no prédio
//     duracao  = segundos até o desenho sumir; cor e miolo = luz de fora e de dentro
//     danoObjetos = raio (m) em volta da linha em que ele quebra casas, cercas e árvores
//     turbo    = carga e intervaloTiro durante o Turbo do drone
//   Um chefe e as partes dele contam como UM alvo. dano = de cada alvo. impulso = empurrão em quem levou.
// ============================================================================
export default {
  id: 'canhao-raio',
  nome: 'Canhão de raio',
  loja: { nome: 'Canhão de raio', preco: 2400, desenho: 'raio',
    explica: 'Segure para carregar! O raio atravessa todos os inimigos da fila.',
    pecas: ['Bobinas de cobre', 'Trilhos longos', 'Cápsula de energia', 'Trilhos blindados', 'Garra de plasma'] },
  sons: { carga: 'olhar_carregar', tiro: 'olhar_disparo' },   // provisórios (docs/EVENTOS-SOM.md)

  velocidade: 400,         // só para a mira: o raio chega na hora
  gravidadeMult: 0,
  intervaloTiro: 1.4,      // de um raio ao outro, já com a carga
  dispersao: 0,
  recuo: 3,

  dano: 75,
  impulso: 5,
  feixe: { carga: 0.2, largura: 0.16, alcance: 60, duracao: 0.26, cor: '#38d8ff', miolo: '#e8fcff', danoObjetos: 0.9,
    turbo: { carga: 0.1, intervalo: 0.67 } },   // 2,1 vezes, o mesmo ganho das outras. v0.41.0: a carga era 0,45 (turbo 0,22)

  disparo: { particulas: 4, cor: '#7fe9ff', tamanho: 0.2, vibracao: 0.4, recuoCano: 0, escalaClarao: 0 }
};

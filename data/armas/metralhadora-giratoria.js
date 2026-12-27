// ============================================================================
// FICHA DE ARMA — Metralhadora giratória (tiro básico, v0.38.0; à venda na garagem do Tatu)
// Muitas balas fracas: boa contra grupos e alvos rápidos. Campos explicados em data/armas/canhao-tatu.js.
//   giro: os canos precisam embalar (src/game/armas-tanque.js).
//     subir   = segundos segurando o gatilho até a cadência cheia (intervaloTiro)
//     descer  = segundos, depois de soltar, até os canos pararem
//     minimo  = cadência com os canos parados, em fração da cheia (0.3 = 30%)
//   loja: como ela aparece na garagem (docs/COMO-PERSONALIZAR.md, "Criar uma arma").
// ============================================================================
export default {
  id: 'metralhadora-giratoria',
  nome: 'Metralhadora giratória',
  loja: { nome: 'Metralhadora', preco: 1500, desenho: 'metra',
    explica: 'Muitas balas, uma atrás da outra! Ótima contra grupos e robôs rápidos.',
    pecas: ['Caixa de munição', 'Canos longos', 'Tambor de latão', 'Camisa de resfriamento', 'Boca incandescente'] },
  sons: { tiro: 'metralhadora_dupla', explosao: 'impacto_bala' },   // provisórios (docs/EVENTOS-SOM.md)

  velocidade: 48,
  gravidadeMult: 0.25,     // as balas quase não caem
  intervaloTiro: 0.11,
  dispersao: 1.2,
  recuo: 0.25,
  tempoVida: 1.6,
  giro: { subir: 0.4, descer: 0.7, minimo: 0.3 },

  dano: 6.5,
  raioExplosao: 0.4,       // só o ponto da batida: não pega o vizinho
  impulso: 0.5,

  projetil: { forma: 'bala', raio: 0.09, cor: '#fff3b0', corRastro: '#ffb347' },
  explosao: { particulas: 2, cores: ['#fff3b0', '#ffb347'], tamanho: 0.12, tremor: 0, vibracao: 0 },
  // Turbo do drone: cada tiro sai com mais um colado nele (2 x 1,05 = 2,1 vezes, o mesmo ganho do canhão: 3 x 0,7).
  turbo: { rajada: 2, intervalo: 0.05, multiplicadorDano: 1.05 },
  // recuoCano: quanto os canos correm para trás (1 = o canhão); escalaClarao: tamanho da luz na boca, que fica acesa
  // enquanto ela atira (sem piscar a cada bala).
  disparo: { particulas: 0, cor: '#ffd27a', vibracao: 0.12, recuoCano: 0.2, escalaClarao: 0.5, faiscas: { quantidade: 1, cor: '#ffd166' } }
};

// ============================================================================
// FASE BÔNUS — "Defenda a Base" (Cânion)
// ----------------------------------------------------------------------------
// Liberada quando a fase "fase-2" tem as 3 estrelas; pode ser jogada à vontade.
// A Base Esperança fica no lado esquerdo e os inimigos daquela fase vêm da direita,
// cada vez mais, até o tempo acabar. Cada inimigo destruído vale diamantes NA HORA;
// se a base aguentar até o fim, ganha também o "baseSalva". Se a base cair ou o tanque
// for destruído, a partida acaba e o jogador LEVA o que já ganhou.
// ============================================================================
export default {
  id: 'bonus-canion',
  fase: 'fase-2',          // fase normal: cenário (mapa), música e a exigência das 3 estrelas
  nome: 'Defenda a Base — Cânion',
  duracao: 90,              // segundos até a base estar salva
  base: 'base-esperanca',   // ficha de data/bonus/base-esperanca.js
  tanqueAFrente: 9,         // metros entre a base (logo depois da parede da esquerda) e onde o tanque nasce
  baseVida: 1600,          // vida da base nesta fase (troca a da ficha da base)

  // Inimigos surgem a "distanciaDaBase" metros da base (quase no alcance dela: atiram logo), mais uma
  // variação; se o tanque estiver mais à frente, surgem 10 m depois dele. No máximo "maxSimultaneos"
  // vivos; o limite depende do perfil de qualidade (data/qualidade.js): "leve" = Xbox e aparelhos fracos.
  distanciaDaBase: 34,
  variacaoSurgimento: 8,
  maxSimultaneos: { normal: 8, leve: 5 },

  // Etapas, por tempo: cada uma vale até "ate" segundos. intervalo = segundos entre um inimigo e o
  // próximo (ou grupo); grupo = quantos surgem juntos; inimigos = sorteio desta lista (repita um tipo para
  // ele vir mais); vida/dano = multiplicadores da vida e do dano dos inimigos.
  etapas: [
    { ate: 20, intervalo: 2.2, grupo: 2, inimigos: ['besouro', 'besouro', 'rinoceronte'] },
    { ate: 45, intervalo: 2.2, grupo: 2, inimigos: ['besouro', 'besouro', 'rinoceronte', 'rinoceronte', 'formiga'], vida: 1.15 },
    { ate: 70, intervalo: 2.0, grupo: 3, inimigos: ['besouro', 'rinoceronte', 'rinoceronte', 'formiga'], vida: 1.3, dano: 1.1 },
    { ate: 90, intervalo: 1.8, grupo: 3, inimigos: ['besouro', 'rinoceronte', 'rinoceronte', 'formiga'], vida: 1.5, dano: 1.2 }
  ],

  // Diamantes: por inimigo destruído (troca os da ficha do inimigo, só no bônus) e no fim, se a
  // base aguentar. Calibrados em docs/PROPOSTA-EQUIPAMENTOS.md (Economia v0.14.0).
  diamantes: { porInimigo: { besouro: 10, rinoceronte: 22, formiga: 5 }, baseSalva: 350 }
};

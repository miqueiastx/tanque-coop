// ============================================================================
// FICHA DE VEÍCULO — "Formiga-bomba" (inimigo pequeno que corre e explode, v0.27.0)
// Não tem torre, cano nem piloto: sem os blocos "torre" e "canhao" o veículo não mira nem atira.
// O que ela faz está em "ia" (tipo 'bomba') e em "bomba". Campos comuns: data/veiculos/tatu.js.
//
// A REGRA (vale para todo veículo com o bloco "bomba"):
//   explodiu sozinha       -> machuca o jogador (ou a base); não dá pontos nem diamantes
//   foi destruída          -> explode do mesmo jeito, mas só machuca os INIMIGOS em volta, faz as
//                             outras formigas explodirem também e dá pontos e diamantes
//   um tiro do jogador a capotou ou a deixou presa -> conta como destruída (bomba.tiroRecente)
// ============================================================================
import pecas from './pecas-pintadas-formiga.js';   // GERADO por processar_cenario.py pintado-bomba formiga

export default {
  id: 'formiga',
  nome: 'Formiga-bomba',
  sons: { acende: 'formiga_acende' },   // um apito a cada piscada; o som da explosão está na arma
  vida: 40,
  pontos: 120,
  diamantes: 2,

  chassi: { largura: 1.9, altura: 0.55, chanfro: 0.15, densidade: 1.0, atrito: 0.3, amortecimentoGiro: 1.5 },
  // Áreas que também levam tiro, além do casco: a bomba e a cabeça (metros, x para a frente).
  acertoExtra: [
    { x: -0.82, y: 0.08, largura: 0.92, altura: 0.74 },
    { x: 0.87, y: 0.16, largura: 0.62, altura: 0.52 }
  ],
  rodas: {
    raio: 0.29, posicoesX: [-0.72, 0, 0.72], alturaY: -0.42,
    densidade: 1.0, atrito: 1.1, suspensaoHz: 6, amortecimento: 0.7
  },
  motor: { velocidade: 26, torque: 9 },        // 26 x raio 0,29 = 7,5 m/s (Besouro 5,8; Tatu 9,2)

  // Capotou por "tempoConfirmar" segundos: acende e explode (ela não se desvira).
  desvirar: { anguloLimite: 75, tempoConfirmar: 1, tempoSegurar: 1, tempoAutomatico: 9, penalidadeVida: 0, alturaReposicao: 1 },

  // Passa pelos outros inimigos sem encostar e é desenhada na frente deles; a fila dela é só com
  // quem também passa (data/ajustes.js, "fila"). Com o chão e com o tanque ela bate normalmente.
  passaPorInimigos: true,

  ia: {
    tipo: 'bomba',             // corre até o alvo e acende
    distanciaAcender: 1.5,     // metros entre o meio dela e a beirada do alvo para acender
    presa: { tempo: 3, distancia: 0.6 },   // andou menos que "distancia" em "tempo" segundos: acende onde está
    // Só na fase bônus: com a base até "alcance" metros, vai nela; com o tanque a menos de
    // distanciaMinima + 4 metros, vai no tanque (mesma regra dos outros inimigos).
    alcance: 6, distanciaMinima: 0
  },

  bomba: {
    arma: 'bomba-formiga',     // data/armas: dano, raio, empurrão e cratera
    tempoAceso: 0.7,           // segundos entre acender e explodir (não volta atrás)
    tiroRecente: 3,            // levou dano do jogador há menos segundos que isto e capotou ou ficou presa: conta como destruída por ele
    pisca: [0.13, 0.04],       // segundos de cada piscada: ao acender e no fim
    // Reação em cadeia (só quando é destruída): "raio" = até onde as outras formigas explodem junto;
    // "intervalo" = segundos entre uma explosão de formiga e a seguinte (nunca duas no mesmo quadro).
    cadeia: { raio: 4, intervalo: 0.08 }
  },

  // Desenho com as peças da arte: corpo e uma roda repetida (src/engine/arte-bomba.js).
  visual: {
    desenho: 'bomba',
    bomba: pecas,
    estilo: 'brutal',
    curso: 0.12,               // metros que a roda desenhada sobe e desce (mais que isto mostraria o braço de trás)
    luz: { cor: '#ff3a24', raio: 0.34, raioAcesa: 1.0, tinta: 0.38 },   // brilho da lâmpada (m) andando e acesa; tinta = corpo piscando
    olho: { cor: '#ff3a24', raio: 0.24 }
  }
};

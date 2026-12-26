// ============================================================================
// PEÇAS DO MOSQUITO-ROBÔ (v0.29.0) — medidas em PIXELS da arte (1344 x 756, olhando para a direita).
// Depois de mudar, rode: python ferramentas/processar_cenario.py pintado-voador mosquito
// ============================================================================
export default {
  corpo: 'mosquito-sem-asas.png',      // imagens/pecas/: sem as duas asas
  completa: 'mosquito-perfil.png',     // a mesma, completa: as asas saem da diferença entre as duas
  escala: 0.004,                       // metros por pixel (do ferrão à barriga: 3 m)
  reducao: [3, 5],                     // a imagem do jogo sai com 3/5 do tamanho (150 pixels por metro)
  origem: [690, 440],                  // pixel que fica no centro do inimigo (gira em volta dele)
  // asas: ponto em que cada uma gira e a área da arte em que ela é procurada
  asas: {
    frente: { gira: [682, 334], area: [[300, 60], [420, 60], [585, 170], [632, 235], [690, 293], [712, 312], [712, 366], [640, 345], [480, 335], [300, 200]] },
    tras: { gira: [744, 307], area: [[590, 45], [680, 45], [775, 285], [775, 330], [716, 318], [600, 200]] }
  },
  disco: { centro: [682, 334], raio: 28 },   // tampa da dobradiça: sai do corpo e cobre a raiz da asa da frente
  pontos: { ferrao: [1064, 576], baseFerrao: [915, 468], olho: [869, 431], olho2: [935, 421], barriga: [452, 480] }
};

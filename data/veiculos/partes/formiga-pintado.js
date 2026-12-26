// ============================================================================
// PEÇAS DA FORMIGA-BOMBA (v0.27.0) — medidas em PIXELS da arte (1344 x 756, olhando para a direita).
// Depois de mudar, rode: python ferramentas/processar_cenario.py pintado-bomba formiga
// ============================================================================
export default {
  corpo: 'formiga-sem-rodas.png',      // imagens/pecas/: corpo com os braços e os cubos, sem as rodas
  completa: 'formiga-perfil.png',      // a mesma, completa: a roda sai daqui
  escala: 0.0025,                      // metros por pixel
  reducao: [2, 5],                     // a imagem do jogo sai com 2/5 do tamanho (160 pixels por metro)
  origem: [672, 418],                  // pixel que fica no centro do casco da física
  sola: 702,                           // onde o pneu toca o chão
  // roda: centro da roda recortada, raio com os gomos do pneu e o raio do recorte (um pouco maior)
  roda: { centro: [960, 586], raio: 116, recorte: 118 },   // a da frente é a única sem o corpo por cima
  rodas: [[384, 586], [672, 586], [960, 586]],
  pontos: { luz: [266, 208], olho: [1023, 350], escape: [580, 262], bomba: [345, 386] }
};

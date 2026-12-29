// ============================================================================
// ÁREA DE TESTE (v0.53.0) — a pista de treino que abre pela garagem (botão Menu = "Testar").
// ----------------------------------------------------------------------------
// Sem ondas, sem chefe, sem tempo e sem diamantes; nada daqui entra no progresso. O motor é
// src/game/area-teste.js e o lugar é data/mapas/campo-de-treino.js.
// ============================================================================
export default {
  mapa: 'campo-de-treino',
  voltaEm: 2,              // segundos até um alvo derrubado aparecer de novo
  especialEm: 3,           // segundos até o especial encher de novo depois de usado
  // Alvos, sempre os mesmos. x = metros a partir da esquerda (o tanque nasce em "posicaoInicial" do mapa).
  //   tipo 'torre'  = ficha de data/torres/, sem atirar
  //   tipo 'saco'   = saco de pancada: nunca quebra e mostra o dano por segundo
  //   tipo 'anda'   = veículo de data/veiculos/, vai e volta entre x e "ate", sem atirar
  //   tipo 'voa'    = voador de data/veiculos/, paira em volta de x a "altura" metros do chão, sem atirar
  alvos: [
    { tipo: 'torre', ficha: 'torre-metralhadora', x: 72 },
    { tipo: 'saco', x: 81 },
    { tipo: 'voa', ficha: 'mosquito', x: 76, altura: 9, vaivem: 4 },
    { tipo: 'anda', ficha: 'besouro', x: 88, ate: 101, ritmo: 0.55 },
    { tipo: 'torre', ficha: 'torre-canhao', x: 112 }
  ],
  // Saco de pancada: medidas em metros; janela = segundos da conta do dano por segundo.
  saco: { largura: 2, altura: 3.2, janela: 5, cor: '#d9572b', faixa: '#ffe9c4', poste: '#8a5a34', balanco: 0.35 },
  // Placas de treino (madeira, desenhadas por código): texto e lugar.
  placas: [
    { texto: 'RAMPA', x: 45 }, { texto: 'DEGRAU', x: 27.5 }, { texto: 'TREINO', x: 61 }, { texto: 'LONGE', x: 106 }
  ],
  placa: { largura: 4.4, altura: 1.25, pe: 1.5, madeira: '#b9824c', escura: '#8a5a34', letra: 0.78 },
  // Faixa com as habilidades (tela lógica de 1080 de altura). No toque ela fica embaixo das barras do topo.
  faixa: { y: 1032, yToque: 236, altura: 62, letra: 30, raio: 23, espaco: 26, fundo: 'rgba(42, 26, 16, 0.62)', usado: '#8be04f' }
};

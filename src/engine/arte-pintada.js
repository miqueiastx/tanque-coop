// ============================================================================
// PEÇAS DE UM ATLAS PINTADO (v0.23.0) — o que as torres e o apoio aéreo pintados têm em comum.
// Os atlas vêm de ferramentas/processar_torre_aereo.py. Cada peça é pintada UMA vez por resolução num
// canvas (arte-veiculo.js, peca) e, por quadro, só copiada: a imagem não é desenhada durante a partida.
// A suavização "alta" fica só no canvas da peça, nunca na tela do jogo.
// ============================================================================
import { peca } from './arte-veiculo.js';

const RAD = Math.PI / 180;

// P = medidas geradas; nome = peça; (ax, ay) = ponto da arte que vira a origem; e/ey = metros por pixel
// (largura/altura); graus = giro para endireitar a peça (sentido anti-horário).
export function pecaDoAtlas(chave, P, img, nome, ax, ay, e, ey = e, graus = 0) {
  const p = P.pecas[nome], a = graus * RAD, c = Math.cos(a), s = Math.sin(a);
  const x0 = (p.origem[0] - ax) * e, x1 = x0 + p.tamanho[0] * e, y1 = (ay - p.origem[1]) * ey, y0 = y1 - p.tamanho[1] * ey;
  const xs = [], ys = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) { xs.push(x * c - y * s); ys.push(x * s + y * c); }
  return peca(chave + nome, { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }, (g) => {
    g.imageSmoothingQuality = 'high';
    g.rotate(a); g.scale(1, -1);
    g.drawImage(img, p.atlas[0], p.atlas[1], p.atlas[2], p.atlas[3], x0, -y1, x1 - x0, y1 - y0);
  });
}

// Luz macia (clarões e lâmpadas): degradê redondo pintado uma vez. paradas = [[posição, cor], ...]
export function pecaLuz(chave, rx, ry, paradas) {
  return peca(chave, { x0: -rx, y0: -ry, x1: rx, y1: ry }, (g) => {
    g.scale(1, ry / rx);
    const d = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    for (const [k, cor] of paradas) d.addColorStop(k, cor);
    g.fillStyle = d; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
  });
}

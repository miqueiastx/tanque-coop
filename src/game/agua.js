// ============================================================================
// DEBAIXO D'ÁGUA (v0.55.0) — ligado pelo bloco "agua" da ficha do mapa (data/mapas/noronha.js).
// O veículo vira submarino e anda mais macio, os tiros vão mais devagar e deixam bolhas, a fumaça vira bolha, os sons
// ficam abafados e a tartaruga passeia no fundo. Sem o bloco "agua", nada daqui roda.
// ============================================================================
import { imagem } from '../engine/imagens.js';
import { BOLHA } from '../engine/particulas.js';

const ponto = { x: 0, y: 0 };

export class Agua {
  constructor() { this.cfg = null; this.t = 0; }

  // Partida montada: liga ou desliga tudo de uma vez.
  montar(p) {
    const c = this.cfg = p.mapa.agua || null, t = p.tanque;
    p.projeteis.meio = c ? { tiros: c.tiros, rastro: c.rastro } : null;
    p.particulas.agua = !!c;
    this.t = 0;
    if (!c) return;
    t.meio = c.nave; t.dados.sub = 1;
  }

  atualizar(p, dt) {
    const c = this.cfg, t = p.tanque, a = t.arte;
    if (!c || !t.vivo || !a.escape) return;
    this.t -= dt * (0.4 + Math.min(1, Math.abs(t.vx) / 5));
    if (this.t > 0) return;
    this.t = c.helice;
    a.pontoNoMundo(t, a.escape, ponto);
    p.particulas.emitir(ponto.x, ponto.y + (Math.random() - 0.5) * 0.7, t.vx * 0.3 - t.direcao * (1 + Math.random()), Math.random() * 0.5, 1 + Math.random() * 0.8, 0.07 + Math.random() * 0.1, c.corBolha, 1.6, BOLHA);
  }

  // Quem passeia no fundo: entre as pinturas e o chão. Coordenadas de tela.
  desenharFundo(ctx, p) {
    const c = this.cfg && this.cfg.passeio; if (!c) return;
    const o = p.cenario.paisagem.objetos[c.objeto], im = imagem(o.arquivo); if (!im.pronta) return;
    const W = p.tela.larga, cam = p.camera, w = o.largura * c.escala, h = o.altura * c.escala, T = p.tempo;
    const x = ((c.comeca - T * c.velocidade - cam.x * cam.ppm * c.paralaxe) % c.volta + c.volta) % c.volta - w;
    if (x > W) return;
    const y = c.altura * p.tela.H + Math.sin(T * 0.7) * c.sobe + cam.dy, bate = 1 + 0.05 * Math.sin(T * 2.3);
    p.tela.modoTela();
    ctx.save(); ctx.translate(x + w / 2, y); ctx.rotate(0.07 * Math.cos(T * 0.7)); ctx.scale(-1, bate); ctx.globalAlpha = 0.92;   // o desenho olha para a direita; ela nada para a esquerda
    ctx.drawImage(im.img, -w / 2, -h / 2, w, h); ctx.restore();
  }

  // A cor da água por cima do mundo (o painel fica por cima dela).
  desenharTinta(ctx, p) {
    if (!this.cfg) return;
    p.tela.modoTela(); ctx.fillStyle = this.cfg.tinta; ctx.fillRect(0, 0, p.tela.larga, p.tela.H);
  }
}

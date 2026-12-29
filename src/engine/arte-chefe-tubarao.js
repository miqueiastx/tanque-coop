// ============================================================================
// DESENHO DO TUBARÃO-ROBÔ (v0.55.0): quadros prontos (tubarao-quadros.js), sem WebGL. Dois jeitos de ver (c.vista):
//   'lado'    corpo nadando (tn) e a cabeça encaixada no pescoço (tc, de c.abre 0 a 1; tx quando está tonto)
//   'frente'  virando para quem olha (tv, com c.vira de 0 a 1) e depois de frente, abrindo a boca (tf)
// Lá no fundo do mar ele fica azulado: cópias pequenas dos quadros, já na cor da água, por cima do desenho (c.azul de 0 a 1).
// ============================================================================
import { registrarDesenho, resolucao, soltaDe } from './arte-veiculo.js';
import { imagem, soltarImagens } from './imagens.js';
import { preRenderizar } from './desenho.js';
import { aoLimparGraficos } from './graficos.js';
import { quebrar, figura } from './destrocos.js';
import { FOLHA, QUADROS as Q } from './tubarao-quadros.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v)), LONGE = 0.42;   // LONGE: tamanho das cópias azuis
const azuis = new Map();
aoLimparGraficos(() => azuis.clear());
function azul(nome, cor) {
  let c = azuis.get(nome);
  if (!c) {
    const q = Q[nome], im = imagem(FOLHA);
    c = preRenderizar(Math.ceil(q[2] * LONGE), Math.ceil(q[3] * LONGE), (g, w, h) => {
      g.imageSmoothingQuality = 'high'; g.drawImage(im.img, q[0], q[1], q[2], q[3], 0, 0, w, h);
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = cor; g.fillRect(0, 0, w, h);
    });
    azuis.set(nome, c);
  }
  return c;
}

class ArteTubarao {
  constructor(ficha) { this.ficha = ficha; this.cor = ficha.visual.agua; this.vis = { detalhes: {} }; this.escape = { x: 3, y: 0 }; this.img = true; }
  get pronto() { return imagem(FOLHA).pronta; }
  pedirImagem() { return imagem(FOLHA); }
  esquecerGraficos(soltar) { azuis.clear(); if (soltar) soltarImagens([FOLHA]); }
  telas() { return []; }
  preaquecer(ctx) {
    if (!this.pronto) return;
    for (const n in Q) if (/^t[nv]|^tc0/.test(n)) ctx.drawImage(azul(n, this.cor), 0, 0, 1, 1);
    ctx.drawImage(imagem(FOLHA).img, 0, 0, 1, 1);
  }

  // Um quadro em volta da origem dele, com o lado esquerdo para a frente.
  quadro(ctx, nome, dx, dy, a) {
    const q = Q[nome], k = 1 / q[6];
    if (a < 1) ctx.drawImage(imagem(FOLHA).img, q[0], q[1], q[2], q[3], dx - q[4] * k, dy - q[5] * k, q[2] * k, q[3] * k);
    if (a > 0) { const antes = ctx.globalAlpha; ctx.globalAlpha = antes * a; ctx.drawImage(azul(nome, this.cor), dx - q[4] * k, dy - q[5] * k, q[2] * k, q[3] * k); ctx.globalAlpha = antes; }
  }
  nomes(c) {
    const n = ((Math.floor(c.nado) % 16) + 16) % 16;
    if (c.vista === 'lado') return { corpo: 'tn' + n, cabeca: c.zonzo ? 'tx' : 'tc' + Math.round(lim(c.abre, 0, 1) * 4) };
    if (c.vira < 1) return { corpo: 'tv' + Math.min(3, Math.floor(c.vira * 4)) + '_' + Math.floor(n * 6 / 16) };
    return { corpo: 'tf' + Math.round(lim(c.abre, 0, 1) * 3) };
  }
  desenhar(ctx, c) {
    if (!this.pronto || c.alfa <= 0) return;
    const n = this.nomes(c), s = c.tam;
    ctx.save(); ctx.globalAlpha = c.alfa; ctx.translate(c.x, c.y);
    ctx.scale(c.direcao < 0 ? s : -s, -s); ctx.rotate(c.angulo);
    this.quadro(ctx, n.corpo, 0, 0, c.azul);
    if (n.cabeca) { const q = Q[n.corpo], h = Q[n.cabeca]; this.quadro(ctx, n.cabeca, (q[7] - h[7]) / 100, (q[8] - h[8]) / 100, h === Q.tc0 || c.azul <= 0 ? c.azul : 0); }
    if (c.piscar > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * c.alfa; this.quadro(ctx, n.corpo, 0, 0, 0); }
    ctx.restore();
  }
  // Ponto do desenho (em unidades, y para baixo, olhando para a esquerda) no mundo.
  noMundo(c, x, y, saida) {
    const a = Math.cos(c.angulo), b = Math.sin(c.angulo), px = (x * a - y * b) * c.tam, py = (x * b + y * a) * c.tam;
    saida.x = c.x + (c.direcao < 0 ? px : -px); saida.y = c.y - py; return saida;
  }
  // Meio da boca.
  boca(c, saida) {
    const n = this.nomes(c);
    if (n.cabeca) { const q = Q[n.corpo], h = Q[n.cabeca]; return this.noMundo(c, (q[7] - h[7] + h[9]) / 100 + 0.35, (q[8] - h[8] + h[10]) / 100 + 0.1, saida); }
    const q = Q[n.corpo]; return this.noMundo(c, q[9] / 100, q[10] / 100 + 0.25, saida);
  }
  cauda(c, saida) { const q = Q[this.nomes(c).corpo]; return this.noMundo(c, q[11] / 100, q[12] / 100, saida); }

  // Explosão final: o corpo e a cabeça em pedaços.
  pecasDoVeiculo(c, cfg) {
    const l = []; if (!this.pronto) return l;
    const RES = resolucao(), p = cfg.pedacos || [3, 2];
    for (const [nome, col, lin] of [['tn0', p[0], p[1]], ['tx', 2, 1]]) {
      const q = Q[nome], k = RES * c.tam / q[6], canvas = preRenderizar(Math.ceil(q[2] * k), Math.ceil(q[3] * k), (g, w, h) => {
        if (c.direcao > 0) { g.translate(w, 0); g.scale(-1, 1); }
        g.drawImage(imagem(FOLHA).img, q[0], q[1], q[2], q[3], 0, 0, w, h);
      });
      const ox = c.direcao > 0 ? canvas.width - q[4] * k : q[4] * k;
      for (const f of quebrar(figura(canvas, 0, 0, canvas.width, canvas.height, 1 / RES, ox, q[5] * k), col, lin, RES, 5)) soltaDe(l, 'corpo', f, c.x, c.y, c.angulo, 1);
    }
    return l;
  }
}
registrarDesenho('tubarao', (ficha) => new ArteTubarao(ficha));

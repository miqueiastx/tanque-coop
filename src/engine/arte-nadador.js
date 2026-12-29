// ============================================================================
// INIMIGOS DO FUNDO DO MAR (motor, v0.55.0) — visual.desenho = 'nadador'. Dois jeitos (visual.jeito):
//   'mina'     mina redonda que flutua, com espinhos e um pedaço de corrente; desenhada aqui, sem imagem
//   'helice'   a Formiga-bomba sem as rodas (a MESMA imagem dela) com uma hélice atrás
// A lâmpada pisca devagar e, com a bomba acesa (v.dados.acesa), no ritmo de v.dados.luz.
// ============================================================================
import { registrarDesenho, guardarPecas, peca, desenharPeca, resolucao, soltaDe } from './arte-veiculo.js';
import { brilho } from './arte-imagem.js';
import { imagem } from './imagens.js';
import { figuraDaPeca, quebrar } from './destrocos.js';

const K = '#241a18';

export class ArteNadador {
  constructor(ficha) {
    this.ficha = ficha;
    const V = this.vis = { ...ficha.visual, modo: 'pintado', detalhes: {} }, P = this.P = V.formiga || null;
    this.mina = V.jeito === 'mina';
    this.img = P ? imagem(P.arquivo) : { pronta: true, erro: false };
    this.luz = this.mina ? [0, 0.98] : P.juntas.luz;
    this.anguloFerrao = 0;
    this.tinta = { cor: V.luz.cor, alfa: V.luz.tinta };
    this.extensao = this.mina ? { hw: 1.05, cima: 1.2, baixo: 1.5 } : { hw: 1.75, cima: 0.75, baixo: 0.7 };
  }
  get pronto() { return this.img.pronta; }
  pronta() { return this.img.pronta; }
  outra() { return this.img.pronta ? this : null; }

  get corpo() { return this.mina ? this.pecaMina : this.pecaFormiga; }
  get pecaFormiga() {
    const P = this.P, k = P.escala, { atlas: [x, y, w, h], origem: [ox, oy] } = P.pecas.corpo, [ax, ay] = P.origem;
    return peca('nadador|formiga', { x0: (ox - ax) * k, x1: (ox + w - ax) * k, y0: -(oy + h - ay) * k, y1: -(oy - ay) * k }, (g) => {
      g.scale(k, -k); g.translate(-ax, -ay); g.drawImage(this.img.img, x, y, w, h, ox, oy, w, h);
    });
  }
  // Uma pá e a outra, de frente para quem olha de lado: a rotação é só a largura mudando (desenharHelice).
  get pecaPas() {
    return peca('nadador|pas', { x0: -0.2, x1: 0.2, y0: -0.72, y1: 0.72 }, (g) => {
      for (const s of [1, -1]) {
        g.beginPath(); g.moveTo(-0.05, 0); g.quadraticCurveTo(-0.17, s * 0.4, -0.1, s * 0.66); g.quadraticCurveTo(0.06, s * 0.72, 0.13, s * 0.5); g.quadraticCurveTo(0.12, s * 0.2, 0.05, 0); g.closePath();
        const q = g.createLinearGradient(-0.15, 0, 0.15, 0); q.addColorStop(0, '#7a5a34'); q.addColorStop(0.5, '#d9a94e'); q.addColorStop(1, '#8d6a3b');
        g.fillStyle = q; g.fill(); g.lineWidth = 0.045; g.strokeStyle = K; g.stroke();
      }
    });
  }
  get pecaEixo() {
    return peca('nadador|eixo', { x0: -0.3, x1: 0.3, y0: -0.2, y1: 0.2 }, (g) => {
      const q = g.createLinearGradient(0, 0.18, 0, -0.18); q.addColorStop(0, '#a3a09a'); q.addColorStop(1, '#4b4744');
      g.beginPath(); g.moveTo(0.28, 0.13); g.lineTo(-0.1, 0.11); g.quadraticCurveTo(-0.28, 0.06, -0.28, 0); g.quadraticCurveTo(-0.28, -0.06, -0.1, -0.11); g.lineTo(0.28, -0.13); g.closePath();
      g.fillStyle = q; g.fill(); g.lineWidth = 0.045; g.strokeStyle = K; g.stroke();
    });
  }
  get pecaMina() {
    return peca('nadador|mina', { x0: -1.1, x1: 1.1, y0: -1.1, y1: 1.15 }, (g) => {
      const r = 0.72; g.lineJoin = 'round'; g.lineWidth = 0.05; g.strokeStyle = K;
      for (let i = 0; i < 8; i++) {   // espinhos: base larga e ponta redonda (não é faca)
        if (i === 2) continue;        // em cima mora a lâmpada
        g.save(); g.rotate(i * Math.PI / 4); g.translate(r - 0.05, 0);
        g.beginPath(); g.moveTo(-0.05, 0.17); g.lineTo(0.24, 0.08); g.quadraticCurveTo(0.34, 0, 0.24, -0.08); g.lineTo(-0.05, -0.17); g.closePath();
        g.fillStyle = '#8b857d'; g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(0.02, 0.02, 0.18, 0.05); g.restore();
      }
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2);
      const q = g.createRadialGradient(-0.25, 0.32, 0.08, 0, 0, r * 1.05); q.addColorStop(0, '#8d9896'); q.addColorStop(0.4, '#566160'); q.addColorStop(1, '#262d2f');
      g.fillStyle = q; g.fill(); g.save(); g.clip();
      g.fillStyle = '#a8433a'; g.fillRect(-1, -0.17, 2, 0.34);                              // faixa vermelha, para ver de longe
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(-1, -0.17, 2, 0.1); g.lineWidth = 0.035; g.strokeRect(-1, -0.17, 2, 0.34);
      g.fillStyle = 'rgba(122,72,38,0.5)'; for (const [x, y, a, b] of [[0.42, 0.34, 0.13, 0.06], [-0.4, -0.38, 0.17, 0.07], [0.2, -0.5, 0.1, 0.05]]) { g.beginPath(); g.ellipse(x, y, a, b, 0.5, 0, 7); g.fill(); }
      g.restore();
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(i * 0.27, 0, 0.045, 0, 7); g.fillStyle = '#d8c9b0'; g.fill(); g.lineWidth = 0.02; g.stroke(); }
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.lineWidth = 0.06; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 0.05; g.beginPath(); g.arc(0, 0, r - 0.1, Math.PI * 0.6, Math.PI * 0.85); g.stroke();
      g.strokeStyle = K; g.lineWidth = 0.05;                                                 // soquete e lâmpada
      g.fillStyle = '#5b5550'; g.fillRect(-0.17, r - 0.05, 0.34, 0.16); g.strokeRect(-0.17, r - 0.05, 0.34, 0.16);
      g.beginPath(); g.arc(0, r + 0.12, 0.14, 0, Math.PI); g.closePath(); g.fillStyle = '#ff6a55'; g.fill(); g.stroke();
    });
  }
  get pecaElo() {
    return peca('nadador|elo', { x0: -0.12, x1: 0.12, y0: -0.17, y1: 0.17 }, (g) => {
      for (const [c, w] of [[K, 0.11], ['#8b857d', 0.055]]) { g.beginPath(); g.ellipse(0, 0, 0.06, 0.11, 0, 0, 7); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
    });
  }

  desenhar(ctx, v, tempo, corDano) {
    if (!this.img.pronta) return;
    const V = this.vis, acesa = v.dados.acesa !== undefined && !(v.desligado > 0), luz = acesa && v.dados.luz, flash = v.piscar > 0 ? corDano : luz ? this.tinta : null;
    ctx.save();
    ctx.translate(v.x, v.y + V.balanco * Math.sin(tempo * 1.9 + v.fase));
    ctx.scale(v.direcao * v.k, v.k); ctx.rotate(v.angulo);
    if (this.mina) {
      for (let i = 0; i < 4; i++) desenharPeca(ctx, this.pecaElo, 0.1 * i * Math.sin(tempo * 1.4 + v.fase - i * 0.5), -0.9 - i * 0.19, 0.3 * Math.sin(tempo * 1.4 + v.fase - i * 0.5), flash);
      desenharPeca(ctx, this.pecaMina, 0, 0, 0.09 * Math.sin(tempo * 1.3 + v.fase), flash);
    } else {
      desenharPeca(ctx, this.pecaEixo, -1.5, 0.08, 0, flash);
      const g = Math.cos(tempo * V.helice * (v.desligado > 0 ? 0 : 1) + v.fase);
      ctx.save(); ctx.translate(-1.66, 0.08); ctx.scale(1, Math.abs(g) < 0.12 ? 0.12 : g); desenharPeca(ctx, this.pecaPas, 0, 0, 0, flash); ctx.restore();
      desenharPeca(ctx, this.pecaFormiga, 0, 0, 0, flash);
    }
    if (v.vivo && !(v.desligado > 0)) {
      ctx.globalCompositeOperation = 'lighter';
      if (this.P) this.brilhar(ctx, V.luz.cor, this.P.juntas.olho, 0.24, 0.8);
      const k = acesa ? (luz ? 1 : 0) : Math.max(0, Math.sin(tempo * 4 + v.fase));
      if (k > 0) this.brilhar(ctx, V.luz.cor, this.luz, acesa ? V.luz.raioAcesa : V.luz.raio, k);
    }
    ctx.restore();
  }
  brilhar(ctx, cor, p, r, k) { const b = brilho(cor, true); ctx.globalAlpha = k; ctx.drawImage(b.canvas, b.x, b.y, b.w, b.h, p[0] - r, p[1] - r, r * 2, r * 2); ctx.globalAlpha = 1; }

  preaquecer() { return !this.img.pronta ? [] : this.mina ? [this.pecaMina, this.pecaElo] : [this.pecaFormiga, this.pecaPas, this.pecaEixo]; }
  pecasDoVeiculo(v, cfg) {
    const l = [], RES = resolucao(), d = v.direcao, a = v.angulo * d;
    if (!this.img.pronta) return l;
    for (const f of quebrar(figuraDaPeca(this.corpo, RES), cfg.pedacos[0], cfg.pedacos[1], RES, 5)) soltaDe(l, 'corpo', f, v.x, v.y, a, d);
    return l;
  }
}
guardarPecas(ArteNadador);
registrarDesenho('nadador', (ficha) => new ArteNadador(ficha));

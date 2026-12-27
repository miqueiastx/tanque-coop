// ============================================================================
// INIMIGO VOADOR PINTADO (motor, v0.29.0) — visual.desenho = 'voador'. Quatro peças da arte:
//   asa de trás -> corpo -> asa da frente -> tampa da dobradiça (cobre a raiz da asa)
// As asas batem em volta das dobradiças; o borrão (a mesma asa, transparente, na posição oposta) só
// aparece fora do perfil Leve (ajustes.graficos.asasBorrao). O olho brilha e cresce com v.brilho (0 a 1).
// Peças e medidas: visual.voador (GERADO por ferramentas/processar_voador.py).
// ============================================================================
import { registrarDesenho, guardarPecas, peca, desenharPeca, resolucao, soltaDe } from './arte-veiculo.js';
import { brilho } from './arte-imagem.js';
import { imagem } from './imagens.js';
import { figuraDaPeca, quebrar } from './destrocos.js';

let BORRAO = true;
export function borraoDasAsas(sim) { BORRAO = sim !== false; }
const RAD = Math.PI / 180;

export class ArteVoador {
  constructor(ficha) {
    this.ficha = ficha;
    this.vis = { ...ficha.visual, modo: 'pintado', detalhes: {} };
    const P = this.P = this.vis.voador, J = P.juntas, c = P.caixa, a = P.asas.frente.gira;
    this.chave = 'voador|' + ficha.id + '|';
    this.img = imagem(P.arquivo);
    this.ferrao = J.ferrao;
    this.anguloFerrao = Math.atan2(J.ferrao[1] - J.baseFerrao[1], J.ferrao[0] - J.baseFerrao[0]);
    this.tinta = { cor: this.vis.olho.cor, alfa: this.vis.tinta };
    // caixa do desenho com as asas no ponto mais alto
    const asa = Math.hypot(a[0] - c[0], c[3] - a[1]);
    this.extensao = { hw: Math.max(-c[0], c[2]) + 0.1, cima: Math.max(c[3], a[1] + asa * 0.95) + this.vis.balanco, baixo: -c[1] + 0.35 };
  }
  get pronto() { return this.img.pronta; }
  pronta() { return this.img.pronta; }
  outra() { return this.img.pronta ? this : null; }

  // Peça do atlas com a âncora no pixel "a" da arte.
  pa(nome, a) {
    const k = this.P.escala, { atlas: [x, y, w, h], origem: [ox, oy] } = this.P.pecas[nome];
    return peca(this.chave + nome, { x0: (ox - a[0]) * k, x1: (ox + w - a[0]) * k, y0: -(oy + h - a[1]) * k, y1: -(oy - a[1]) * k }, (g) => {
      g.save(); g.scale(k, -k); g.translate(-a[0], -a[1]);
      g.drawImage(this.img.img, x, y, w, h, ox, oy, w, h);
      g.restore();
    });
  }
  get pecaCorpoV() { return this.pa('corpo', this.P.origem); }
  get pecaFrente() { return this.pa('asa_frente', this.P.asas.frente.px); }
  get pecaTras() { return this.pa('asa_tras', this.P.asas.tras.px); }
  get pecaDisco() { return this.pa('disco', this.P.asas.frente.px); }

  desenhar(ctx, v, tempo, corDano) {
    if (!this.img.pronta) return;
    const V = this.vis, W = V.asas, F = this.P.asas.frente.gira, T = this.P.asas.tras.gira, J = this.P.juntas;
    const b = v.brilho, pisca = b > 0 && Math.sin(tempo * (14 + 16 * b)) > 0;
    const flash = v.piscar > 0 ? corDano : pisca && V.tinta ? this.tinta : null;
    ctx.save();
    ctx.translate(v.x, v.y + (v.semAsas ? 0 : V.balanco * Math.sin(tempo * 3.1 + v.fase)));
    ctx.scale(v.direcao * v.k, v.k);
    ctx.rotate(v.angulo);
    const bate = Math.sin(tempo * W.bate * (v.desligado > 0 ? 0.35 : 1) + v.fase), meio = W.meio * RAD, amp = W.abre * RAD;
    if (!v.semAsas) this.asa(ctx, this.pecaTras, T, meio - bate * amp, meio + bate * amp, flash);
    desenharPeca(ctx, this.pecaCorpoV, 0, 0, 0, flash);
    if (!v.semAsas) {
      this.asa(ctx, this.pecaFrente, F, meio + bate * amp, meio - bate * amp, flash);
      desenharPeca(ctx, this.pecaDisco, F[0], F[1], 0, flash);
    }
    if (v.vivo && !(v.desligado > 0)) {
      ctx.globalCompositeOperation = 'lighter';
      const o = V.olho, r = b > 0 ? o.raio + (o.raioAviso - o.raio) * b * (pisca ? 1 : 0.8) : o.raio, luz = brilho(o.cor, true);
      ctx.globalAlpha = b > 0 ? 1 : 0.7;
      for (const p of [J.olho, J.olho2]) {
        const q = p === J.olho ? r : r * 0.6;
        ctx.drawImage(luz.canvas, luz.x, luz.y, luz.w, luz.h, p[0] - q, p[1] - q, q * 2, q * 2);
      }
    }
    ctx.restore();
  }
  asa(ctx, p, g, ang, oposta, flash) {
    const k = this.vis.asas.borrao;
    if (BORRAO && k > 0) { ctx.globalAlpha = k; desenharPeca(ctx, p, g[0], g[1], oposta, null); ctx.globalAlpha = 1; }
    desenharPeca(ctx, p, g[0], g[1], ang, flash);
  }

  preaquecer() { return !this.img.pronta ? [] : [this.pecaCorpoV, this.pecaFrente, this.pecaTras, this.pecaDisco, brilho(this.vis.olho.cor, true)]; }

  // Derrotado no ar: soltam-se as asas. No chão (v.semAsas): o corpo em pedaços.
  pecasDoVeiculo(v, cfg) {
    const l = [], RES = resolucao(), d = v.direcao, a = v.angulo * d;
    if (!this.img.pronta) return l;
    if (!v.semAsas) {
      const c = Math.cos(v.angulo), s = Math.sin(v.angulo);
      for (const [nome, p, g] of [['asa', this.pecaTras, this.P.asas.tras.gira], ['asa', this.pecaFrente, this.P.asas.frente.gira]]) {
        soltaDe(l, nome, figuraDaPeca(p, RES), v.x + (g[0] * c - g[1] * s) * d * v.k, v.y + (g[0] * s + g[1] * c) * v.k, a, d);
      }
      return l;
    }
    for (const f of quebrar(figuraDaPeca(this.pecaCorpoV, RES), cfg.pedacos[0], cfg.pedacos[1], RES, 5)) soltaDe(l, 'corpo', f, v.x, v.y, a, d);
    return l;
  }
}
guardarPecas(ArteVoador);

registrarDesenho('voador', (ficha) => new ArteVoador(ficha));

// ============================================================================
// INIMIGO-BOMBA (motor, v0.27.0) — visual.desenho = 'bomba': veículo sem torre, cano nem piloto,
// montado com duas peças da arte: o corpo e UMA roda, repetida em cada roda da física.
//   - rodas giram com a física e sobem e descem com a suspensão (até visual.curso metros);
//   - corpo balança de leve andando; lâmpada pisca devagar e, com a bomba acesa, no ritmo da ia
//     (v.dados.luz), com o corpo inteiro avermelhando junto; olho sempre aceso.
// Peças e medidas: visual.bomba (GERADO por ferramentas/processar_bomba.py).
// ============================================================================
import { ArteVeiculo, registrarDesenho, guardarPecas, peca, desenharPeca, resolucao, soltaDe, configVisual } from './arte-veiculo.js';
import { brilho } from './arte-imagem.js';
import { imagem } from './imagens.js';
import { figuraDaPeca, quebrar, REDONDO } from './destrocos.js';

export class ArteBomba extends ArteVeiculo {
  constructor(ficha, estilo) {
    super(ficha, estilo);
    const P = this.P = this.vis.bomba, J = P.juntas;
    this.vis.modo = 'pintado';          // o pré-aquecimento espera a imagem baixar
    this.chave = 'bomba|' + this.id + '|';
    this.img = imagem(P.arquivo);
    this.escape = { x: J.escape[0], y: J.escape[1] };
    this.motor = { x: J.bomba[0], y: J.bomba[1] };
    this.tinta = { cor: this.vis.luz.cor, alfa: this.vis.luz.tinta };
  }
  fase(v) { return v.anim.fase === undefined ? (v.anim.fase = Math.random() * 6) : v.anim.fase; }   // cada uma balança e pisca no seu tempo
  outra() { return this.img.pronta ? this : null; }
  pronta() { return this.img.pronta; }

  // Peça do atlas com a âncora no pixel (ax, ay) da arte.
  pa(nome, ax, ay) {
    const k = this.P.escala, { atlas: [x, y, w, h], origem: [ox, oy] } = this.P.pecas[nome];
    return peca(this.chave + nome, { x0: (ox - ax) * k, x1: (ox + w - ax) * k, y0: -(oy + h - ay) * k, y1: -(oy - ay) * k }, (g) => {
      g.save(); g.scale(k, -k); g.translate(-ax, -ay);
      g.drawImage(this.img.img, x, y, w, h, ox, oy, w, h);
      g.restore();
    });
  }
  get pecaCorpoB() { return this.pa('corpo', this.P.origem[0], this.P.origem[1]); }
  get pecaRodaB() { return this.pa('roda', this.P.roda.px[0], this.P.roda.px[1]); }

  desenhar(ctx, v, tempo, corDano) {
    if (!this.img.pronta) return;
    const V = this.vis, J = this.P.juntas, am = configVisual().animacao, dir = v.direcao, ang = v.angulo;
    const acesa = v.dados.acesa !== undefined && !(v.desligado > 0), luz = acesa && v.dados.luz;
    const flash = v.piscar > 0 ? corDano : luz ? this.tinta : null;
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(ang);
    ctx.scale(dir, 1);
    const bal = am.balancoSuspensao * Math.min(1, Math.abs(v.vx) / 3) * Math.sin(tempo * 17 + this.fase(v));
    desenharPeca(ctx, this.pecaCorpoB, 0, bal, 0, flash);
    // rodas por cima: cobrem os cubos e o fim do braço de trás
    const C = this.P.roda.centros, ca = Math.cos(ang), sa = Math.sin(ang), n = v.rodas.length;
    for (let i = 0; i < n; i++) {
      const p = v.rodas[i].getPosition(), ly = -(p.x - v.x) * sa + (p.y - v.y) * ca;
      const c = C[dir > 0 ? i : n - 1 - i];     // virada: a primeira roda da física é a da frente do desenho
      const dy = Math.max(-V.curso, Math.min(V.curso, ly - c[1]));
      desenharPeca(ctx, this.pecaRodaB, c[0], c[1] + dy, (v.rodas[i].getAngle() - ang) * dir, flash);
    }
    // brilhos: olho sempre; lâmpada piscando (desligada pelo Apagão: nenhum)
    if (v.desligado > 0) { ctx.restore(); return; }
    ctx.globalCompositeOperation = 'lighter';
    this.brilhar(ctx, V.olho.cor, J.olho[0], J.olho[1] + bal, V.olho.raio, 0.8);
    const k = acesa ? (luz ? 1 : 0) : Math.max(0, Math.sin(tempo * 6 + this.fase(v)));
    if (k > 0) this.brilhar(ctx, V.luz.cor, J.luz[0], J.luz[1] + bal, acesa ? V.luz.raioAcesa : V.luz.raio, k);
    ctx.restore();
  }
  brilhar(ctx, cor, x, y, r, k) {
    const b = brilho(cor, true);
    ctx.globalAlpha = k;
    ctx.drawImage(b.canvas, b.x, b.y, b.w, b.h, x - r, y - r, r * 2, r * 2);
  }

  caixa() { const c = this.P.caixa; return this.cx || (this.cx = { x0: c[0], y0: c[1], x1: c[2], y1: c[3] }); }
  preaquecer() { return !this.img.pronta ? [] : [this.pecaCorpoB, this.pecaRodaB, brilho(this.vis.luz.cor, true)]; }

  // Destruição: o corpo em pedaços e as rodas rolando.
  pecasDoVeiculo(v, cfg) {
    const l = [], a = v.angulo, d = v.direcao, RES = resolucao();
    if (!this.img.pronta) return l;
    for (const f of quebrar(figuraDaPeca(this.pecaCorpoB, RES), cfg.pedacos[0], cfg.pedacos[1], RES, 5)) soltaDe(l, 'corpo', f, v.x, v.y, a, d);
    for (const p of v.rodas.slice(0, cfg.rodas)) soltaDe(l, 'roda', figuraDaPeca(this.pecaRodaB, RES), p.getPosition().x, p.getPosition().y, a, d, REDONDO);
    return l;
  }
}
guardarPecas(ArteBomba);

registrarDesenho('bomba', (ficha, estilo) => new ArteBomba(ficha, estilo));

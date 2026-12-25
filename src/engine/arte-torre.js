// ============================================================================
// DESENHO EM PARTES das torres inimigas, na linguagem dos inimigos (v0.6.0:
// casamata de verdade): sacos de areia, bunker de concreto com seteira, colar
// blindado (vermelho, rebites, faixa de perigo, espinhos), cúpula giratória com
// periscópio e lâmpada de alerta, e cano com recuo e clarão. Peças pré-renderizadas por ficha (cache); por
// quadro só giram/movem. Medidas em ficha.corpo, cores em ficha.aparencia.
// ============================================================================
import { guardarPecas, peca, desenharPeca, sombreado, sombraContato, retArred, poligono, circulo, rebite, espinho, desgaste, contorno, configVisual, soltaDe, resolucao } from './arte-veiculo.js';
import { figuraDaPeca, quebrar } from './destrocos.js';

// Desenho por código (v0.23.0: a reserva; quem escolhe entre ele e o pintado é arte-torre-pintada.js).
const artes = new Map();
export function arteTorre(ficha) {
  let a = artes.get(ficha);
  if (!a) { a = new ArteTorre(ficha); artes.set(ficha, a); }
  return a;
}

// clara/escura de uma cor (#rrggbb) por fator
function tom(cor, f) {
  const n = parseInt(cor.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)));
  return '#' + ((1 << 24) | (c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).slice(1);
}

export class ArteTorre {
  constructor(ficha) {
    this.f = ficha;
    this.c = ficha.corpo;
    this.ap = ficha.aparencia;
    this.chave = 'torre|' + ficha.id + '|';
    this.esp = ficha.aparencia.contorno || 0.08;
    // estilo inimigo (ferrugem, rachaduras) para o desgaste
    this.vis = { contorno: this.esp, detalhes: { ferrugem: 4, rachaduras: 1 }, cores: { ferrugem: '#8a4b25' } };
  }

  // Casamata: sacos de areia no pé, bunker de concreto com seteira e, em cima,
  // um colar blindado (vermelho, rebites, faixa de perigo, espinhos) onde gira a
  // cúpula. Origem no pé (y = 0), x no centro.
  get pecaBase() {
    const c = this.c, ap = this.ap, hw = c.largura / 2, esp = this.esp;
    const yb = c.enterrar, H = c.altura, yc = yb + (H - yb) * 0.62;   // yc = topo do concreto
    const concreto = ap.corConcreto || ap.corBase;
    return peca(this.chave + 'base', { x0: -hw * 1.6, y0: -0.1, x1: hw * 1.6, y1: H + 0.2 }, (g) => {
      // bunker de concreto (paredes inclinadas)
      const bunker = (gg) => poligono(gg, [-hw * 1.3, 0, hw * 1.3, 0, hw * 1.02, yc, -hw * 1.02, yc]);
      sombreado(g, bunker, concreto, tom(concreto, 1.18), tom(concreto, 0.72), 0, yc, esp);
      desgaste(g, bunker, this.vis, this.chave + 'b', { x0: -hw * 1.3, y0: 0, x1: hw * 1.3, y1: yc });
      // sombra de contato: o colar blindado sobre o concreto
      sombraContato(g, -hw * 1.05, hw * 1.05, yc, 0.24, bunker);
      // blocos do concreto
      g.strokeStyle = tom(concreto, 0.7); g.lineWidth = esp * 0.45;
      for (let k = 1; k < 3; k++) {
        const y = yc * k / 3, m = hw * (1.3 - 0.28 * k / 3);
        g.beginPath(); g.moveTo(-m, y); g.lineTo(m, y); g.stroke();
      }
      // seteira (fenda escura) com brilho de dentro
      const sy = yc * 0.55, sh = Math.max(0.14, yc * 0.13), sw = hw * 1.1;
      retArred(g, -sw / 2, sy, sw, sh, sh * 0.3);
      g.fillStyle = '#1c1416'; g.fill(); g.lineWidth = esp * 0.8; g.strokeStyle = contorno(); g.stroke();
      g.fillStyle = tom(ap.corLuz, 0.6); g.globalAlpha = 0.35;
      g.fillRect(-sw * 0.4, sy + sh * 0.25, sw * 0.8, sh * 0.3); g.globalAlpha = 1;
      // sacos de areia no pé
      const sr = Math.max(0.16, hw * 0.16), nS = Math.max(3, Math.round(hw * 2.9 / (sr * 2.2)));
      for (let k = 0; k < nS; k++) {
        const x = -hw * 1.45 + sr + k * (hw * 2.9 - sr * 2) / (nS - 1);
        sombreado(g, (gg) => { gg.beginPath(); gg.ellipse(x, sr * 0.75, sr * 1.1, sr * 0.75, 0, 0, Math.PI * 2); }, ap.corSacos || '#b8a27a', '#d6c49a', '#8a7754', 0, sr * 1.5, esp * 0.7);
      }
      // colar blindado em cima do concreto
      const colar = (gg) => poligono(gg, [-hw * 1.05, yc, hw * 1.05, yc, hw * 0.85, H, -hw * 0.85, H]);
      sombreado(g, colar, ap.corCorpo, tom(ap.corCorpo, 1.25), tom(ap.corCorpo, 0.72), yc, H, esp);
      desgaste(g, colar, this.vis, this.chave + 'k', { x0: -hw, y0: yc, x1: hw, y1: H });
      const fh = Math.min(0.24, (H - yc) * 0.32), yf = yc + (H - yc) * 0.42;
      g.save(); colar(g); g.clip();
      g.fillStyle = ap.corFaixa; g.fillRect(-hw * 1.1, yf - fh / 2, hw * 2.2, fh);
      g.fillStyle = '#2b2729';
      for (let k = -hw - fh; k < hw + fh; k += fh * 2.2) { g.beginPath(); g.moveTo(k, yf - fh / 2); g.lineTo(k + fh, yf - fh / 2); g.lineTo(k + fh * 2, yf + fh / 2); g.lineTo(k + fh, yf + fh / 2); g.closePath(); g.fill(); }
      g.restore();
      g.lineWidth = esp * 0.6; g.strokeStyle = contorno();
      g.beginPath(); g.moveTo(-hw * 1.0, yf - fh / 2); g.lineTo(hw * 1.0, yf - fh / 2); g.moveTo(-hw * 0.97, yf + fh / 2); g.lineTo(hw * 0.97, yf + fh / 2); g.stroke();
      for (const s of [-1, 1]) {
        rebite(g, s * hw * 0.8, yc + (H - yc) * 0.15, 0.04, '#a8a29a');
        rebite(g, s * hw * 0.72, H - (H - yc) * 0.15, 0.04, '#a8a29a');
        espinho(g, s * hw * 1.0, yc + (H - yc) * 0.45, s, 0.1, 0.16 + hw * 0.07, ap.corMetal || '#6d6567', esp * 0.7);
      }
    });
  }

  // Cúpula blindada giratória (carvão) com placas, rebites e periscópio. Origem no pivô.
  get pecaCabeca() {
    const c = this.c, ap = this.ap, r = c.raioCabeca, esp = this.esp;
    return peca(this.chave + 'cabeca', { x0: -r * 1.3, y0: -r * 0.7, x1: r * 1.3, y1: r * 1.4 }, (g) => {
      // periscópio
      sombreado(g, (gg) => retArred(gg, -r * 0.55, r * 0.7, r * 0.3, r * 0.5, 0.04), ap.corCabeca, tom(ap.corCabeca, 1.3), tom(ap.corCabeca, 0.7), r * 0.7, r * 1.2, esp * 0.8);
      // espinhos no topo
      for (const i of [-1, 1]) espinho(g, i * r * 0.5 + r * 0.15, r * 0.78, i * 0.3, 1, 0.14 + r * 0.1, ap.corMetal || '#6d6567', esp * 0.7);
      const cup = (gg) => { gg.beginPath(); gg.moveTo(-r * 1.08, -r * 0.45); gg.lineTo(r * 1.08, -r * 0.45); gg.lineTo(r * 1.0, -r * 0.1); gg.ellipse(0, -r * 0.1, r, r * 0.95, 0, 0, Math.PI, false); gg.closePath(); };
      sombreado(g, cup, ap.corCabeca, tom(ap.corCabeca, 1.3), tom(ap.corCabeca, 0.7), -r * 0.45, r * 0.85, esp);
      desgaste(g, cup, this.vis, this.chave + 'c', { x0: -r, y0: -r * 0.45, x1: r, y1: r * 0.85 });
      // placa e aro da base da cúpula
      g.save(); cup(g); g.clip();
      g.fillStyle = tom(ap.corCabeca, 0.75); g.fillRect(-r * 1.1, -r * 0.45, r * 2.2, r * 0.3);
      g.strokeStyle = contorno(); g.lineWidth = esp * 0.5;
      g.beginPath(); g.ellipse(0, -r * 0.1, r * 0.62, r * 0.6, 0, Math.PI * 0.15, Math.PI * 0.85, false); g.stroke();
      g.restore();
      for (let k = -2; k <= 2; k++) rebite(g, k * r * 0.4, -r * 0.3, 0.04, '#a8a29a');
      // lâmpada (a cor/brilho vêm por quadro em desenhar)
      circulo(g, r * 0.35, r * 0.5, r * 0.16, '#3a2a2a', esp * 0.7);
    });
  }

  get pecaCano() {
    const c = this.c, ap = this.ap, L = c.comprimentoCano, E = c.espessuraCano, esp = this.esp * 0.85;
    return peca(this.chave + 'cano', { x0: -0.1, y0: -E * 1.4, x1: L + 0.1, y1: E * 2.2 }, (g) => {
      const tubo = (y, l, e) => {
        sombreado(g, (gg) => retArred(gg, 0, y - e / 2, l, e, e * 0.3), ap.corCano, tom(ap.corCano, 1.5), tom(ap.corCano, 0.7), y - e / 2, y + e / 2, esp, 0.3, 0.3);
        // freio de boca
        sombreado(g, (gg) => retArred(gg, l - Math.max(E * 1.4, 0.2), y - e * 0.75, Math.max(E * 1.4, 0.2), e * 1.5, e * 0.25), tom(ap.corCano, 0.8), ap.corCano, tom(ap.corCano, 0.6), y - e * 0.75, y + e * 0.75, esp, 0.25, 0.2);
      };
      if (c.canos === 2) { tubo(E * 0.55, L * 0.92, E * 0.85); tubo(-E * 0.35, L, E); }
      else tubo(0, L, E);
    });
  }

  get pecaClarao() {
    const E = Math.max(this.c.espessuraCano, 0.12), R = E * 2.6;
    return peca('clarao-torre|' + E.toFixed(2), { x0: -0.05, y0: -R, x1: R * 1.6, y1: R }, (g) => {
      g.beginPath();
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2, rr = i % 2 ? R * 0.45 : R;
        const x = R * 0.6 + Math.cos(a) * rr, y = Math.sin(a) * rr * 0.75;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.closePath();
      g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 0.04; g.strokeStyle = contorno(); g.stroke();
      circulo(g, R * 0.6, 0, R * 0.38, '#fff7d1', 0);
    });
  }

  // Destruição: ver pecasDoVeiculo em arte-veiculo.js.
  pecasDoVeiculo(t, cfg) {
    const l = [], R = resolucao();
    for (const f of quebrar(figuraDaPeca(this.pecaBase, R), cfg.pedacos[0], cfg.pedacos[1], R, 9)) soltaDe(l, 'casco', f, t.x, t.base, 0, 1);
    soltaDe(l, 'torre', figuraDaPeca(this.pecaCabeca, R), t.x, t.topo, 0, 1);
    soltaDe(l, 'cano', figuraDaPeca(this.pecaCano, R), t.x, t.topo, t.anguloCano, 1);
    return l;
  }

  desenhar(ctx, t, tempo, corDano) {
    const c = this.c, ap = this.ap, flash = t.piscar > 0 ? corDano : null;
    const x = t.x, piv = t.topo, an = configVisual() ? configVisual().animacao : { recuo: 0.22, tempoClarao: 0.09 };
    desenharPeca(ctx, this.pecaBase, x, t.base, 0, flash);
    const ac = t.anguloCano, cc = Math.cos(ac), sc = Math.sin(ac);
    const recuo = (t.recuo || 0) * an.recuo * Math.min(1, c.comprimentoCano / 2);
    desenharPeca(ctx, this.pecaCano, x - cc * recuo, piv - sc * recuo, ac, flash);
    desenharPeca(ctx, this.pecaCabeca, x, piv, 0, flash);
    // lâmpada de alerta na cúpula: pisca rápido quando a torre está ativa
    const r = c.raioCabeca;
    ctx.fillStyle = ap.corLuz;
    ctx.globalAlpha = t.ativa ? (Math.sin(tempo * 12) > -0.3 ? 1 : 0.35) : 0.35;
    ctx.beginPath(); ctx.arc(x + r * 0.35, piv + r * 0.5, r * 0.11, 0, Math.PI * 2); ctx.fill();
    if (t.ativa) { ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(x + r * 0.35, piv + r * 0.5, r * 0.3, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (t.clarao > 0) {
      const k = t.clarao / an.tempoClarao;
      ctx.save();
      ctx.translate(x + cc * c.comprimentoCano, piv + sc * c.comprimentoCano);
      ctx.rotate(ac);
      ctx.scale(0.6 + 0.6 * k, 0.6 + 0.6 * k);
      ctx.globalAlpha = Math.min(1, k * 1.6);
      desenharPeca(ctx, this.pecaClarao, 0, 0, 0, null);
      ctx.restore();
    }
  }
}

guardarPecas(ArteTorre);

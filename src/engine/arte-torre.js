// ============================================================================
// DESENHO EM PARTES das torres inimigas, na linguagem dos inimigos:
// pé de concreto, corpo blindado (vermelho/carvão, rebites, faixa de perigo,
// ferrugem, espinhos), cabeça angular com visor vermelho que segue a mira e
// cano com recuo e clarão. Peças pré-renderizadas por ficha (cache); por
// quadro só giram/movem. Medidas em ficha.corpo, cores em ficha.aparencia.
// ============================================================================
import { peca, desenharPeca, sombreado, retArred, poligono, circulo, rebite, espinho, desgaste, contorno, configVisual } from './arte-veiculo.js';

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

class ArteTorre {
  constructor(ficha) {
    this.f = ficha;
    this.c = ficha.corpo;
    this.ap = ficha.aparencia;
    this.chave = 'torre|' + ficha.id + '|';
    this.esp = ficha.aparencia.contorno || 0.08;
    // estilo inimigo (ferrugem, rachaduras) para o desgaste
    this.vis = { contorno: this.esp, detalhes: { ferrugem: 4, rachaduras: 1 }, cores: { ferrugem: '#8a4b25' } };
  }

  // Pé + corpo, origem no pé (y = 0), x no centro.
  get pecaBase() {
    const c = this.c, ap = this.ap, hw = c.largura / 2, esp = this.esp;
    const yb = c.enterrar + 0.35, H = c.altura;
    return peca(this.chave + 'base', { x0: -hw * 1.6, y0: -0.1, x1: hw * 1.6, y1: H + 0.2 }, (g) => {
      // pé de concreto
      sombreado(g, (gg) => poligono(gg, [-hw * 1.35, 0, hw * 1.35, 0, hw * 1.05, yb, -hw * 1.05, yb]),
        ap.corBase, tom(ap.corBase, 1.2), tom(ap.corBase, 0.75), 0, yb, esp);
      // espinhos nas laterais
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) espinho(g, s * hw * (0.98 - i * 0.08), yb + (H - yb) * (0.3 + i * 0.3), s, 0.1, 0.18 + hw * 0.08, ap.corMetal || '#6d6567', esp * 0.7);
      // corpo blindado
      const corpo = (gg) => poligono(gg, [-hw, yb, hw, yb, hw * 0.82, H, -hw * 0.82, H]);
      sombreado(g, corpo, ap.corCorpo, tom(ap.corCorpo, 1.25), tom(ap.corCorpo, 0.72), yb, H, esp);
      desgaste(g, corpo, this.vis, this.chave + 'b', { x0: -hw, y0: yb, x1: hw, y1: H });
      // faixa de perigo
      const yf = (yb + H) / 2, fh = Math.min(0.32, (H - yb) * 0.2);
      g.save(); corpo(g); g.clip();
      g.fillStyle = ap.corFaixa; g.fillRect(-hw, yf - fh / 2, hw * 2, fh);
      g.fillStyle = '#2b2729';
      for (let k = -hw - fh; k < hw + fh; k += fh * 2.2) { g.beginPath(); g.moveTo(k, yf - fh / 2); g.lineTo(k + fh, yf - fh / 2); g.lineTo(k + fh * 2, yf + fh / 2); g.lineTo(k + fh, yf + fh / 2); g.closePath(); g.fill(); }
      g.restore();
      g.lineWidth = esp * 0.7; g.strokeStyle = contorno();
      g.strokeRect(-hw * 0.95, yf - fh / 2, hw * 1.9, fh);
      // placa com rebites e seteira
      const pw = hw * 0.9, ph = (H - yb) * 0.22, py = yb + (H - yb) * 0.08;
      retArred(g, -pw / 2, py, pw, ph, 0.05);
      g.fillStyle = tom(ap.corCorpo, 0.6); g.fill(); g.lineWidth = esp * 0.7; g.stroke();
      rebite(g, -pw / 2 + 0.08, py + ph / 2, 0.04, '#a8a29a');
      rebite(g, pw / 2 - 0.08, py + ph / 2, 0.04, '#a8a29a');
      retArred(g, -hw * 0.4, H - (H - yb) * 0.22, hw * 0.8, 0.12, 0.04);
      g.fillStyle = '#1c140b'; g.fill(); g.stroke();
    });
  }

  // Cabeça angular (carvão), origem no pivô.
  get pecaCabeca() {
    const c = this.c, ap = this.ap, r = c.raioCabeca, esp = this.esp;
    return peca(this.chave + 'cabeca', { x0: -r * 1.3, y0: -r * 0.9, x1: r * 1.3, y1: r * 1.3 }, (g) => {
      const cab = (gg) => poligono(gg, [-r * 1.05, -r * 0.55, r * 1.05, -r * 0.55, r * 0.95, r * 0.35, r * 0.45, r * 0.95, -r * 0.45, r * 0.95, -r * 0.95, r * 0.35]);
      // espinhos no topo
      for (let i = -1; i <= 1; i++) espinho(g, i * r * 0.4, r * 0.92, i * 0.25, 1, 0.16 + r * 0.12, ap.corMetal || '#6d6567', esp * 0.7);
      sombreado(g, cab, ap.corCabeca, tom(ap.corCabeca, 1.3), tom(ap.corCabeca, 0.7), -r * 0.55, r * 0.95, esp);
      desgaste(g, cab, this.vis, this.chave + 'c', { x0: -r, y0: -r * 0.55, x1: r, y1: r * 0.95 });
      // fenda do visor
      poligono(g, [-r * 0.75, r * 0.05, r * 0.75, r * 0.05, r * 0.65, r * 0.38, -r * 0.65, r * 0.38]);
      g.fillStyle = '#1c1416'; g.fill(); g.lineWidth = esp * 0.8; g.strokeStyle = contorno(); g.stroke();
      rebite(g, -r * 0.8, -r * 0.3, 0.045, '#a8a29a');
      rebite(g, r * 0.8, -r * 0.3, 0.045, '#a8a29a');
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

  desenhar(ctx, t, tempo, corDano) {
    const c = this.c, ap = this.ap, flash = t.piscar > 0 ? corDano : null;
    const x = t.x, piv = t.topo, an = configVisual() ? configVisual().animacao : { recuo: 0.22, tempoClarao: 0.09 };
    desenharPeca(ctx, this.pecaBase, x, t.base, 0, flash);
    const ac = t.anguloCano, cc = Math.cos(ac), sc = Math.sin(ac);
    const recuo = (t.recuo || 0) * an.recuo * Math.min(1, c.comprimentoCano / 2);
    desenharPeca(ctx, this.pecaCano, x - cc * recuo, piv - sc * recuo, ac, flash);
    desenharPeca(ctx, this.pecaCabeca, x, piv, 0, flash);
    // visor vermelho: brilha mais quando ativa e "olha" para a mira
    const r = c.raioCabeca, ox = cc * r * 0.3, oy = r * 0.21 + sc * r * 0.05;
    ctx.fillStyle = ap.corLuz;
    ctx.globalAlpha = t.ativa ? 0.45 : 0.2;
    ctx.fillRect(x - r * 0.62, piv + r * 0.08, r * 1.24, r * 0.27);
    ctx.globalAlpha = t.ativa ? (Math.sin(tempo * 12) > -0.6 ? 1 : 0.4) : 0.5;
    ctx.fillRect(x + ox - r * 0.32, piv + oy - r * 0.06, r * 0.26, r * 0.12);
    ctx.fillRect(x + ox + r * 0.06, piv + oy - r * 0.06, r * 0.26, r * 0.12);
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

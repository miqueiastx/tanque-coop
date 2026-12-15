// LOGOTIPO desenhado por código: letras grossas com volume, contorno e rebites.
// Monta uma vez (criarLogo) e depois só copia; o brilho que atravessa as letras usa um
// canvas pequeno, só enquanto está passando. Cores e tempos: data/ui.js, bloco "logo".
import { fonteCss } from '../desenho.js';

// Rebites nas hastes das letras de aço (frações da altura da letra).
const REBITES = { T: [[0, -0.63], [0, -0.1]], E: [[-0.17, -0.63], [-0.17, -0.07]], L: [[-0.15, -0.63], [-0.15, -0.07]] };

// largura = largura final na tela; escala = resolução interna da tela.
export function criarLogo(estilo, cfg, largura, escala) {
  const med = document.createElement('canvas').getContext('2d');
  const H = cfg.altura, fonte = fonteCss(estilo, H, true), espaco = H * 0.34, entre = H * 0.035;
  med.font = fonte;
  // cada letra é posicionada à mão: leve sobe-e-desce e inclinação dão vida à palavra
  const letras = [];
  let x = 0;
  cfg.palavras.forEach((p, k) => {
    for (let i = 0; i < p.length; i++) {
      const w = med.measureText(p[i]).width;
      letras.push({ s: p[i], x: x + w / 2, k, dy: (i % 2 ? 1 : -1) * H * 0.018, ang: (i % 2 ? 1 : -1) * 0.018 });
      x += w + entre;
    }
    x += espaco;
  });
  const total = x - espaco - entre, m = cfg.contorno + cfg.volume + 12;
  const W0 = total + m * 2, H0 = H * 0.92 + m * 2, k = largura / W0 * escala;
  const novo = () => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(W0 * k); c.height = Math.ceil(H0 * k);
    const g = c.getContext('2d');
    g.scale(k, k); g.font = fonte; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    return [c, g];
  };
  const base = m + H * 0.81;   // linha de base
  const cada = (g, fn) => { for (const l of letras) { g.save(); g.translate(m + l.x, base + l.dy); g.rotate(l.ang); fn(l); g.restore(); } };
  const [c, g] = novo();

  // 1) contorno de fora + volume (as letras "puxadas" para baixo)
  g.strokeStyle = estilo.paleta.contorno; g.lineWidth = cfg.contorno * 2;
  for (let d = cfg.volume; d >= 0; d -= 4) cada(g, (l) => g.strokeText(l.s, 0, d));
  g.lineWidth = 10;
  for (let d = cfg.volume; d > 0; d -= 2) {
    cada(g, (l) => { g.fillStyle = g.strokeStyle = l.k ? cfg.volumeFauna : cfg.volumeAco; g.strokeText(l.s, 0, d); g.fillText(l.s, 0, d); });
  }
  // 2) face com faixas de metal (a letra engorda um pouco: traço da mesma cor)
  const grad = (cores) => {
    const r = g.createLinearGradient(0, -H * 0.72, 0, 0);
    r.addColorStop(0, cores[0]); r.addColorStop(0.46, cores[1]); r.addColorStop(0.54, cores[2]); r.addColorStop(1, cores[3]);
    return r;
  };
  const gr = [grad(cfg.aco), grad(cfg.fauna)];
  cada(g, (l) => { g.fillStyle = g.strokeStyle = gr[l.k]; g.lineWidth = 10; g.strokeText(l.s, 0, 0); g.fillText(l.s, 0, 0); });
  // 3) filete claro por dentro
  cada(g, (l) => { g.globalAlpha = 0.45; g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.strokeText(l.s, 0, -2); });
  // 4) máscara das faces (garras e brilho só aparecem dentro das letras)
  const [cm, gm] = novo();
  cada(gm, (l) => { gm.fillStyle = gm.strokeStyle = '#fff'; gm.lineWidth = 10; gm.strokeText(l.s, 0, 0); gm.fillText(l.s, 0, 0); });
  // 5) três garras riscadas na palavra dourada (o lado "fauna")
  const f = letras.filter((l) => l.k === 1);
  if (f.length) {
    const [cg, gg] = novo(), xg = m + f[f.length - 1].x;
    gg.strokeStyle = cfg.volumeFauna; gg.globalAlpha = 0.55; gg.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const cx = xg + i * 30;
      gg.lineWidth = 9 - Math.abs(i) * 2;
      gg.beginPath(); gg.moveTo(cx + 30, base - H * 0.66); gg.quadraticCurveTo(cx + 4, base - H * 0.38, cx - 22, base - H * 0.04); gg.stroke();
    }
    gg.globalAlpha = 1; gg.globalCompositeOperation = 'destination-in'; gg.setTransform(1, 0, 0, 1, 0, 0); gg.drawImage(cm, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cg, 0, 0); g.restore();
  }
  // 6) rebites
  cada(g, (l) => {
    if (l.k) return;
    for (const [a, b] of REBITES[l.s] || []) {
      g.beginPath(); g.arc(a * H, b * H, 6.5, 0, 7); g.fillStyle = cfg.volumeAco; g.fill();
      g.beginPath(); g.arc(a * H - 1.6, b * H - 1.8, 3.6, 0, 7); g.fillStyle = '#eef5f9'; g.fill();
    }
  });

  const br = cfg.brilho, lb = Math.ceil(br.largura * k * 1.6);
  let faixa = null, gf = null;
  const listra = (a, b, inc) => { gf.beginPath(); gf.moveTo(a, 0); gf.lineTo(b, 0); gf.lineTo(b - inc, c.height); gf.lineTo(a - inc, c.height); gf.fill(); };
  return {
    largura, altura: H0 * k / escala,
    // t = segundos desde que a tela abriu (salto ao aparecer e brilho que passa)
    desenhar(ctx, cx, cy, t) {
      const u = Math.min(1, t / cfg.surgir), mola = u >= 1 ? 1 : 1 + (1 - u) * (1 - u) * 0.5 * Math.cos(u * 9);
      const w = largura * mola, h = this.altura * mola, x0 = cx - w / 2, y0 = cy - h / 2;
      ctx.drawImage(c, x0, y0, w, h);
      const fase = (t % br.cada) - (br.cada - br.duracao);
      if (u < 1 || fase < 0) return;
      const px = Math.round((fase / br.duracao) * (c.width + lb) - lb);
      if (!faixa) { faixa = document.createElement('canvas'); faixa.width = lb; faixa.height = c.height; gf = faixa.getContext('2d'); }
      gf.globalCompositeOperation = 'source-over'; gf.clearRect(0, 0, lb, c.height);
      gf.fillStyle = '#ffffff'; gf.globalAlpha = br.forca;
      listra(lb * 0.3, lb * 0.72, lb * 0.3); listra(lb * 0.82, lb * 0.92, lb * 0.3);
      gf.globalAlpha = 1; gf.globalCompositeOperation = 'destination-in'; gf.drawImage(cm, -px, 0);
      ctx.drawImage(faixa, x0 + px / escala, y0, lb / escala, h);
    }
  };
}

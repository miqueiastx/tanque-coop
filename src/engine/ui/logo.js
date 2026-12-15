// LOGOTIPO. v0.10.1: o oficial é a IMAGEM (criarLogoImagem; arquivos em data/logo-imagens.js).
// O desenho por código (criarLogo) ficou só de reserva, se a imagem não carregar: letras grossas com volume, contorno e rebites.
// Monta uma vez (criarLogo) e depois só copia; o brilho que atravessa as letras usa um
// canvas pequeno, só enquanto está passando. Cores e tempos: data/ui.js, bloco "logo".
//
// v0.10.0: as letras são um ESQUELETO próprio (a linha do meio de cada traço), pintado com
// traço grosso de pontas redondas. Com a fonte, as partes sobrepostas do A apareciam como
// um contorno duplo e o S, muito fechado, parecia um cifrão.

// Esqueletos: w = largura; d = caminho SVG com y de 0 (topo) a 100 (base); fino = espessura
// das travessas (fração do traço); rebites = [x, y].
const LETRAS = {
  S: { w: 70, d: ['M66 14 C58 4 48 0 35 0 C16 0 4 10 4 25 C4 41 18 46 35 50 C53 54 67 60 67 75 C67 90 54 100 35 100 C20 100 10 96 2 86'] },
  T: { w: 78, d: ['M0 0 H78', 'M39 0 V100'], rebites: [[39, 0], [39, 96]] },
  E: { w: 60, d: ['M60 0 H0 V100 H60', 'M0 50 H50'], rebites: [[1, 1], [1, 99]] },
  L: { w: 58, d: ['M0 0 V100 H58'], rebites: [[0, 2], [1, 99]] },
  F: { w: 60, d: ['M60 0 H0 V100', 'M0 52 H50'] },
  A: { w: 100, d: ['M0 100 L50 0 L100 100'], finos: ['M15 77 H85'] },
  U: { w: 72, d: ['M0 0 V62 C0 87 14 100 36 100 C58 100 72 87 72 62 V0'] },
  N: { w: 74, d: ['M0 100 V0 L74 100 V0'] }
};

// largura = largura final na tela; escala = resolução interna da tela.
export function criarLogo(estilo, cfg, largura, escala) {
  const H = cfg.altura, T = H * cfg.traco, A = H * 0.75 - T;   // T = espessura do traço; A = altura do esqueleto
  const espaco = H * 0.34, entre = H * cfg.entreLetras + T, ea = A / 100;
  // glifo: caminhos prontos, centrados em x e com a base do traço em y = 0
  const glifos = {};
  const glifo = (s) => {
    if (glifos[s]) return glifos[s];
    const m = LETRAS[s], mover = new DOMMatrix([ea, 0, 0, ea, -m.w * ea / 2, -A - T / 2]);
    const fazer = (lista) => { const p = new Path2D(); for (const d of lista || []) p.addPath(new Path2D(d), mover); return p; };
    return (glifos[s] = { w: m.w * ea, grosso: fazer(m.d), fino: m.finos ? fazer(m.finos) : null,
      rebites: (m.rebites || []).map(([x, y]) => [x * ea - m.w * ea / 2, y * ea - A - T / 2]) });
  };
  // cada letra é posicionada à mão: leve sobe-e-desce e inclinação dão vida à palavra
  const letras = [];
  let x = 0;
  cfg.palavras.forEach((p, k) => {
    for (let i = 0; i < p.length; i++) {
      const w = glifo(p[i]).w;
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
    g.scale(k, k); g.lineJoin = g.lineCap = 'round';
    return [c, g];
  };
  const base = m + H * 0.83;   // linha de base
  // a letra inteira na cor dada: "mais" engorda o traço (contorno), "dy" desce (volume)
  const letra = (g, l, cor, mais, dy) => {
    const gl = glifo(l.s);
    g.translate(0, dy); g.strokeStyle = cor;
    g.lineWidth = T + mais; g.stroke(gl.grosso);
    if (gl.fino) { g.lineWidth = T * 0.62 + mais; g.stroke(gl.fino); }
    g.translate(0, -dy);
  };
  const cada = (g, fn) => { for (const l of letras) { g.save(); g.translate(m + l.x, base + l.dy); g.rotate(l.ang); fn(l); g.restore(); } };
  const [c, g] = novo();

  // 1) contorno de fora + volume (as letras "puxadas" para baixo)
  for (let d = cfg.volume; d >= 0; d -= 4) cada(g, (l) => letra(g, l, estilo.paleta.contorno, cfg.contorno * 2, d));
  for (let d = cfg.volume; d > 0; d -= 2) cada(g, (l) => letra(g, l, l.k ? cfg.volumeFauna : cfg.volumeAco, 0, d));
  // 2) face com faixas de metal 
  const grad = (cores) => {
    const r = g.createLinearGradient(0, -H * 0.72, 0, 0);
    r.addColorStop(0, cores[0]); r.addColorStop(0.46, cores[1]); r.addColorStop(0.54, cores[2]); r.addColorStop(1, cores[3]);
    return r;
  };
  const gr = [grad(cfg.aco), grad(cfg.fauna)];
  cada(g, (l) => letra(g, l, gr[l.k], 0, 0));
  // 3) máscara das faces (luz e brilho só aparecem dentro das letras)
  const [cm, gm] = novo();
  cada(gm, (l) => letra(gm, l, '#fff', 0, 0));
  // 4) luz na borda de cima: a face menos ela mesma um pouco mais abaixo. Sai um filete
  //    único que acompanha a borda de cada traço, sem riscar o meio da letra.
  const [cl, gl] = novo();
  gl.setTransform(1, 0, 0, 1, 0, 0); gl.drawImage(cm, 0, 0);
  gl.globalCompositeOperation = 'destination-out'; gl.drawImage(cm, 0, cfg.filete * k);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.6; g.drawImage(cl, 0, 0); g.restore();
  // 5) rebites
  cada(g, (l) => {
    if (l.k) return;
    for (const [a, b] of glifo(l.s).rebites) {
      g.beginPath(); g.arc(a, b, 6.5, 0, 7); g.fillStyle = cfg.volumeAco; g.fill();
      g.beginPath(); g.arc(a - 1.6, b - 1.8, 3.6, 0, 7); g.fillStyle = '#eef5f9'; g.fill();
    }
  });

  return animado(c, cm, cfg, largura, H0 * k / escala, escala);
}

// Logotipo a partir da imagem: copiado UMA vez no tamanho final, em boa qualidade.
export function criarLogoImagem(img, cfg, largura, escala) {
  const w = Math.round(largura * escala), h = Math.round(w * img.height / img.width);
  const novo = (op) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', op); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h); return [c, g]; };
  const [c] = novo(), [cm, gm] = novo({ willReadFrequently: true });
  // máscara do brilho: só a parte clara das letras (contorno e laterais ficam de fora)
  const d = gm.getImageData(0, 0, w, h), p = d.data, [de, ate] = cfg.brilho.claridade;
  for (let i = 0; i < p.length; i += 4) {
    const luz = Math.max(p[i], p[i + 1], p[i + 2]);
    p[i + 3] = p[i + 3] * Math.max(0, Math.min(1, (luz - de) / (ate - de)));
  }
  gm.putImageData(d, 0, 0);
  return animado(c, cm, cfg, largura, h / escala, escala);
}

// Salto ao aparecer + brilho que atravessa (c = desenho pronto; cm = onde o brilho aparece).
function animado(c, cm, cfg, largura, altura, escala) {
  const br = cfg.brilho, lb = Math.ceil(br.largura * escala);
  let faixa = null, gf = null;
  const listra = (a, b, inc) => { gf.beginPath(); gf.moveTo(a, 0); gf.lineTo(b, 0); gf.lineTo(b - inc, c.height); gf.lineTo(a - inc, c.height); gf.fill(); };
  return {
    largura, altura,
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

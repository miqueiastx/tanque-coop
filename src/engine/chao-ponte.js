// ============================================================================
// CHÃO DE PONTE (v0.30.0) — ligado pelo bloco "chao.ponte" da ficha do mapa.
// Em vez de terra até o fim da tela: um tabuleiro de concreto com asfalto por
// cima, faixa branca, juntas de dilatação e uma mureta baixa atrás da pista;
// embaixo aparecem os pilares (imagem) e a paisagem (a água do cenário).
// Explosões não cavam: deixam queimado, rachaduras e lascas (pintarMarcas).
// Tudo é pintado nos blocos prontos do cenário (src/engine/cenario.js): nada disto
// é redesenhado por quadro, só os pilares, que são uma imagem copiada.
// Medidas em metros, a partir da linha onde as rodas encostam (0 = essa linha).
// ============================================================================
import { imagem } from './imagens.js';
import { preRenderizar } from './desenho.js';

// Número pseudoaleatório fixo para cada posição inteira (o mesmo do chão de terra).
export function sorteioFixo(i, semente) {
  let h = (i * 374761393 + semente * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Relevo da ponte (terreno.ponte): sobe devagar até o meio e desce, com a rampa mais forte a 1/4 e a
// 3/4 do caminho. Nas juntas há um degrauzinho suave. p = { inicio, fim (m planos nas pontas), rampa (graus),
// junta (m entre juntas), ondulacao (m) }.
export function alturaDaPonte(p, x, comprimento) {
  const vao = comprimento - p.inicio - p.fim, u = Math.max(0, Math.min(1, (x - p.inicio) / vao));
  const altura = Math.tan(p.rampa * Math.PI / 180) * vao / Math.PI, s = Math.sin(Math.PI * u);
  const d = Math.abs(x - Math.round(x / p.junta) * p.junta);
  // v0.35.0: ondas largas e baixas (a orla): { altura (m), comprimento (m) }, sumindo nas pontas
  const o = p.ondas, w = o ? o.altura * (0.5 - 0.5 * Math.cos((x - p.inicio) / o.comprimento * Math.PI * 2)) * Math.min(1, u * vao / 30, (1 - u) * vao / 30) : 0;
  return w + altura * s * s + p.ondulacao * Math.max(0, 1 - d);
}

// Pinta o tabuleiro entre xi e xf (metros). o = { t: relevo, c: chao.ponte, est: estilo, px, py, ppm, passo, xi, xf, semente }
export function pintarPonte(g, o) {
  const { t, c, est, px, py, ppm, passo, xi, xf, semente } = o, K = est.paleta.contorno, h = (x) => t.alturaEm(x);
  const fino = Math.max(1.5, ppm * 0.05), grosso = est.contornoMundo * ppm;
  // faixa entre duas distâncias da linha das rodas (a = de cima, b = de baixo)
  const faixa = (a, b, cor) => {
    g.beginPath();
    g.moveTo(px(xi), py(h(xi) + a));
    for (let x = xi + passo; x <= xf + 0.01; x += passo) g.lineTo(px(x), py(h(x) + a));
    for (let x = xf; x >= xi - 0.01; x -= passo) g.lineTo(px(x), py(h(x) + b));
    g.closePath(); g.fillStyle = cor; g.fill();
  };
  const linha = (a, cor, larg, de = xi, ate = xf) => {
    g.beginPath(); g.moveTo(px(de), py(h(de) + a));
    for (let x = de + passo; x < ate; x += passo) g.lineTo(px(x), py(h(x) + a));
    g.lineTo(px(ate), py(h(ate) + a));
    g.strokeStyle = cor; g.lineWidth = larg; g.stroke();
  };
  // cada múltiplo de "cada" metros dentro da faixa
  const acada = (cada, f) => { for (let i = Math.floor(xi / cada) - 1; i <= Math.ceil(xf / cada) + 1; i++) f(i * cada, i); };
  const risco = (x, a, b, cor, larg) => { g.beginPath(); g.moveTo(px(x), py(h(x) + a)); g.lineTo(px(x), py(h(x) + b)); g.strokeStyle = cor; g.lineWidth = larg; g.stroke(); };
  g.lineJoin = 'round'; g.lineCap = 'butt';

  // mureta atrás da pista: parede, sombra embaixo, tampa clara e as emendas das placas
  const m = c.mureta, a0 = c.asfalto.atras, topo = a0 + m.altura, tampa = m.altura * 0.24;
  faixa(topo, a0, m.cor);
  faixa(a0 + m.altura * 0.3, a0, m.corEscura);
  acada(m.placa, (x) => { risco(x, topo - tampa, a0, K, fino); risco(x + fino / ppm, topo - tampa, a0, m.corClara, fino * 0.8); });
  faixa(topo, topo - tampa, m.corClara);
  linha(topo - tampa, est.paleta.contornoSuave, fino);
  linha(topo, K, grosso * 0.8);

  // tabuleiro: aba de cima, sombra da aba, viga e a beira de baixo
  const b = c.asfalto.frente, L = c.concreto, fundo = c.espessura;
  faixa(-b, -fundo, L.cor);
  faixa(-b - L.aba, -b - L.aba - 0.2, L.corEscura);
  faixa(-fundo + 0.42, -fundo, L.corEscura);
  acada(5, (x) => { risco(x, -b - L.aba - 0.2, -fundo + 0.42, L.corEscura, fino); });
  // manchas de água escorrida: poucas, sempre nos mesmos lugares
  acada(2.5, (x, i) => {
    if (sorteioFixo(i, semente + 3) > 0.3) return;
    const w = 0.12 + 0.2 * sorteioFixo(i, semente + 4), y0 = h(x) - b - L.aba - 0.1, d = 0.3 + 0.5 * sorteioFixo(i, semente + 5);
    g.globalAlpha = 0.45; g.fillStyle = L.corEscura;
    g.beginPath(); g.moveTo(px(x - w), py(y0)); g.lineTo(px(x + w), py(y0)); g.lineTo(px(x + w * 0.2), py(y0 - d)); g.lineTo(px(x - w * 0.3), py(y0 - d * 0.8)); g.closePath(); g.fill(); g.globalAlpha = 1;
  });
  faixa(-b, -b - L.aba, L.corClara);
  linha(-b - L.aba, est.paleta.contornoSuave, fino);
  linha(-fundo, K, grosso);

  // asfalto: mais claro no fundo, a faixa branca da beira e o tracejado do meio
  faixa(a0, -b, c.asfalto.cor);
  faixa(a0, a0 - (a0 + b) * 0.3, c.asfalto.corClara);
  linha(-b + 0.11, c.faixa.cor, Math.max(2, c.faixa.largura * ppm));
  acada(c.faixa.cada, (x) => { const de = Math.max(xi, x), ate = Math.min(xf, x + c.faixa.traco); if (ate > de) linha(0.04, c.faixa.cor, Math.max(1.5, c.faixa.largura * 0.75 * ppm), de, ate); });
  linha(a0, K, fino * 1.2);
  linha(-b, K, fino * 1.4);

  // juntas de dilatação: fenda escura com pente de metal, do asfalto até embaixo
  acada(c.junta.cada, (x) => {
    risco(x, a0, -b, c.junta.metal, 0.34 * ppm);
    risco(x - 0.17, a0, -b, K, fino); risco(x + 0.17, a0, -b, K, fino);
    g.beginPath();
    for (let k = 0; k <= 6; k++) { const y = h(x) + a0 - (a0 + b) * k / 6, d = k % 2 ? 0.07 : -0.07; if (k) g.lineTo(px(x + d), py(y)); else g.moveTo(px(x + d), py(y)); }
    g.strokeStyle = c.junta.cor; g.lineWidth = Math.max(1.5, 0.06 * ppm); g.stroke();
    risco(x, -b, -fundo, c.junta.cor, Math.max(2, 0.09 * ppm));
    risco(x, topo, a0, c.junta.cor, Math.max(1.5, 0.06 * ppm));
  });
}

// Marcas das explosões na pista: queimado no asfalto, rachaduras que descem pelo concreto e lascas na aba.
export function pintarMarcas(g, o, marcas, cr) {
  const { t, c, est, px, py, ppm } = o, a0 = c.asfalto.atras, b = c.asfalto.frente, meio = (a0 - b) / 2, h = (x) => t.alturaEm(x);
  for (const q of marcas) {
    const R = q.raio, s = (k) => sorteioFixo(q.semente + k * 17, 5), ang = -Math.atan2(h(q.x + 0.5) - h(q.x - 0.5), 1);
    const cx = px(q.x), cy = py(h(q.x) + meio), alto = (a0 + b) / 2;
    // lascas arrancadas da aba
    const n = c.areia ? 0 : Math.min(5, 1 + Math.round(R));   // areia não lasca nem racha
    for (let k = 0; k < n; k++) {
      const x = q.x + ((k + 0.5) / n * 2 - 1) * R * 0.8 + (s(k) - 0.5) * 0.4, w = 0.1 + 0.16 * s(k + 9), y = h(x) - b;
      g.beginPath(); g.moveTo(px(x - w), py(y)); g.lineTo(px(x - w * 0.4), py(y - w * 1.1)); g.lineTo(px(x + w * 0.3), py(y - w * 0.7)); g.lineTo(px(x + w), py(y)); g.closePath();
      g.fillStyle = cr.terra; g.fill(); g.strokeStyle = est.paleta.contorno; g.lineWidth = Math.max(1, ppm * 0.03); g.stroke();
    }
    // queimado: três manchas ovais deitadas na pista (só no asfalto)
    for (const [larg, alt, alfa] of [[1, 0.92, 0.3], [0.68, 0.7, 0.45], [0.36, 0.45, 0.55]]) {
      g.beginPath(); g.ellipse(cx + (s(3) - 0.5) * 0.2 * ppm, cy, R * larg * ppm, alto * alt * ppm, ang, 0, Math.PI * 2);
      g.globalAlpha = alfa; g.fillStyle = cr.queimado; g.fill();
    }
    g.globalAlpha = 1;
    // rachaduras: riscos quebrados que saem do meio, uns pelo asfalto, outros descendo pela viga
    g.strokeStyle = cr.rachadura; g.lineCap = 'round';
    const m = c.areia ? 0 : Math.round(3 + R * 1.5);
    for (let k = 0; k < m; k++) {
      const lado = k % 2 ? 1 : -1, desce = k % 3 === 0;
      let x = q.x + lado * R * (0.1 + 0.5 * s(k + 30)), y = desce ? -b : meio + (s(k + 40) - 0.5) * alto;
      g.beginPath(); g.moveTo(px(x), py(h(x) + y));
      for (let z = 0; z < 3; z++) {
        x += lado * (desce ? 0.1 + 0.16 * s(k * 5 + z) : R * (0.12 + 0.16 * s(k * 5 + z)));
        y = desce ? Math.max(-c.espessura + 0.1, y - 0.12 - 0.3 * s(k * 7 + z)) : Math.max(-b + 0.04, Math.min(a0 - 0.04, y + (s(k * 7 + z) - 0.5) * 0.3));
        g.lineTo(px(x), py(h(x) + y));
      }
      g.lineWidth = Math.max(1, ppm * 0.045); g.stroke();
    }
    g.lineCap = 'butt';
  }
}

// Pilares embaixo do tabuleiro: um a cada "cada" metros, desenhados antes dele. O topo da imagem fica logo
// abaixo do ponto mais alto da beira de baixo, em toda a largura do pilar: na rampa o tabuleiro cobre a
// sobra do outro lado, e não aparece fresta.
export class Pilares {
  constructor(cenario, cfg) {
    this.c = cenario; this.cfg = cfg; this.canvas = null;
    this.info = cenario.paisagem.objetos[cfg.imagem];
    this.largura = cfg.altura * this.info.largura / this.info.altura;
    this.topos = new Map();
  }
  topo(i) {
    let y = this.topos.get(i);
    if (y !== undefined) return y;
    const x = i * this.cfg.cada, t = this.c.terreno, m = this.largura / 2;
    y = -Infinity;
    for (let d = -m; d <= m + 0.01; d += 0.25) y = Math.max(y, t.alturaOriginal(x + d));
    y += this.cfg.encaixe - this.c.chao.ponte.espessura;
    this.topos.set(i, y);
    return y;
  }
  // Só a parte de cima é guardada ("visivel" metros): a de baixo nunca entra na tela.
  preparar() {
    if (this.canvas) return this.canvas;
    const im = imagem(this.info.arquivo), k = this.c.ppm * this.c.tela.escala, v = this.cfg.visivel / this.cfg.altura;
    if (!im.pronta) return null;
    return this.canvas = preRenderizar(this.largura * k, this.cfg.visivel * k, (g, w, h) => {
      g.imageSmoothingQuality = 'high';
      g.drawImage(im.img, 0, 0, this.info.largura, this.info.altura * v, 0, 0, w, h);
    });
  }
  desenhar(ctx, camera) {
    const c = this.preparar(), k = this.c.tela.escala, z = camera.ppm / this.c.ppm, m = this.largura / 2, cada = this.cfg.cada;
    if (!c) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = Math.ceil((camera.x - camera.meiaLargura - m) / cada); i * cada <= camera.x + camera.meiaLargura + m; i++) {
      ctx.drawImage(c, camera.telaX(i * cada - m) * k, camera.telaY(this.topo(i)) * k, c.width * z, c.height * z);
    }
  }
}

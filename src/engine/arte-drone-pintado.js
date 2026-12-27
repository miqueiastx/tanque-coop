// ============================================================================
// DRONE PINTADO (v0.19.0) — aparencia.modo = 'pintado' na ficha do drone (padrão da Abelha).
// Peças recortadas da arte por ferramentas/processar_drone_pintado.py: corpo, arma, suporte da
// arma e pás das hélices. Atlas: assets/suportes/<id>-pintado.webp; medidas:
// data/suportes/pecas-pintadas-<id>.js (tudo em pixels da arte; aqui vira metros).
//
// Cada peça é pré-pintada UMA vez por resolução (arte-veiculo.js, peca) e, por quadro, só copiada:
//   pás girando (a peça estica e encolhe) sobre o disco do giro, desenhado pelo jogo;
//   arma girando no suporte embaixo da barriga, com recuo e clarão na lente;
//   mangueira (2 traços curvos), pálpebras ao piscar e o brilho da lente ao curar.
// Opcionais da v0.21.0 (quem não tem o campo não muda nada):
//   asas (Coruja): cada asa gira no ombro, atrás ou na frente do corpo, com a chama do jatinho junto;
//   lanterna (Vaga-lume, v0.37.0; na ficha, aparencia.lanterna): luz macia da cauda, pulsando e mais forte ao atirar;
//   olhoMira (Beija-flor): um reflexo dentro do vidro que anda para onde a mira aponta;
//   suporte: só para a arma que fica atrás de alguma parte do corpo; arma.aumento: arma maior que na arte.
// Enquanto a imagem não chega, ou com a chave "Drones por código" do laboratório, vale o
// desenho por código (src/engine/arte-drones.js decide; este arquivo só desenha).
// ============================================================================
import { guardarPecas, peca, desenharPeca, contorno } from './arte-veiculo.js';
import { ArteDrone } from './arte-aereos.js';
import { imagem } from './imagens.js';
import { brilho } from './arte-imagem.js';

const RAD = Math.PI / 180, VOLTA = Math.PI * 2;

export class ArteDronePintado extends ArteDrone {
  constructor(ficha) {
    super(ficha);
    const P = this.P = this.ap.pintado, w = P.arma, e = this.e = P.escala;
    this.chave = 'dronep|' + ficha.id + '|';
    this.img = imagem(P.arquivo);
    // ponto da arte (px) -> metros a partir do centro do drone, y para cima
    this.m = (q) => ({ x: (q[0] - P.origem[0]) * e, y: (P.origem[1] - q[1]) * e });
    // pivô e lente ficam no eixo do cano: o tiro sai da lente, na direção da mira
    const pv = this.m(w.pivo), a = this.ap.arma, ka = this.ka = w.aumento || 1;
    this.arma = { x: pv.x, y: pv.y, cano: Math.hypot(w.boca[0] - w.pivo[0], w.boca[1] - w.pivo[1]) * e * ka, recuo: (a.recuo || 0) * this.t, tempoRecuo: a.tempoRecuo || 0.1 };
    this.portinha = P.portinha ? this.m(P.portinha) : null;
    // caixa do desenho: corpo e hélices; para baixo, a arma apontada para o chão
    const c = P.pecas.corpo, c0 = this.m(c.origem), c1 = this.m([c.origem[0] + c.tamanho[0], c.origem[1] + c.tamanho[1]]);
    const l = { hw: Math.max(-c0.x, c1.x), cima: c0.y, baixo: Math.max(-c1.y, this.arma.cano - this.arma.y) };
    for (const h of P.helices || []) {
      const q = this.m(h.disco), r = h.disco[2] * e;
      l.hw = Math.max(l.hw, Math.abs(q.x) + r); l.cima = Math.max(l.cima, q.y + r * 0.35);
    }
    // asas: ombro, para que lado sobem (1 = asa da direita da arte) e a boca do jatinho em relação ao ombro
    const A = this.ap;
    this.asas = (P.asas || []).map((w) => {
      const o = this.m(w.eixo), q = P.pecas[w.peca], c = w.chama;
      for (const x of [q.origem[0], q.origem[0] + q.tamanho[0]]) l.hw = Math.max(l.hw, Math.abs((x - P.origem[0]) * e));
      l.cima = Math.max(l.cima, this.m(q.origem).y + 0.1);
      return { peca: w.peca, eixo: w.eixo, x: o.x, y: o.y, frente: !!w.frente, lado: w.lado,
        chama: c ? { x: (c.boca[0] - w.eixo[0]) * e, y: (w.eixo[1] - c.boca[1]) * e, ang: -c.graus * RAD, larg: c.largura * e, comp: c.comprimento * e } : null };
    });
    this.bateAsas = (A.batidaAsas || 0) * VOLTA; this.ampAsas = (A.amplitudeAsas || 0) * RAD;
    this.forca = 0;                           // 0..1: quanto o drone está correndo (chama maior)
    this.olhoM = P.olhoMira ? { ...this.m(P.olhoMira.centro), anda: P.olhoMira.anda * e } : null;
    const lt = A.lanterna; this.lant = lt ? { ...lt, ...this.m(lt.centro), r: lt.raio * e, luz: 0 } : null;   // luz: 1 no tiro, apagando em ~0,4 s
    this.caixa = l;
    this.discos = (P.helices || []).map((h) => ({ ...this.m(h.disco), ang: -h.disco[4] * RAD, volta: h.volta }));
    this.nHelices = this.discos.length;
    if (P.mangueira) {
      const mg = P.mangueira, c2 = Math.cos(w.grausNaArte * RAD), s2 = Math.sin(w.grausNaArte * RAD), d = this.m(mg.ate);
      const dx = d.x - pv.x, dy = d.y - pv.y;   // traseira da arma com o cano na horizontal
      this.mang = { ...this.m(mg.de), fx: (dx * c2 - dy * s2) * ka, fy: (dx * s2 + dy * c2) * ka, larg: mg.largura * e, cor: mg.cor, claro: mg.claro };
    }
  }
  pronta() { return this.img.pronta; }
  get extensao() { return this.caixa; }

  // Peça do atlas com a âncora no ponto (ax, ay) da arte, girada "graus" (sentido anti-horário).
  daArte(nome, ax, ay, graus = 0, k = 1) {
    const p = this.P.pecas[nome], e = this.e * k, a = graus * RAD, c = Math.cos(a), s = Math.sin(a);
    const x0 = (p.origem[0] - ax) * e, x1 = x0 + p.tamanho[0] * e, y1 = (ay - p.origem[1]) * e, y0 = y1 - p.tamanho[1] * e;
    const xs = [], ys = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) { xs.push(x * c - y * s); ys.push(x * s + y * c); }
    return peca(this.chave + nome, { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }, (g) => {
      g.imageSmoothingQuality = 'high';
      g.rotate(a); g.scale(1, -1);
      g.drawImage(this.img.img, p.atlas[0], p.atlas[1], p.atlas[2], p.atlas[3], x0, -y1, x1 - x0, y1 - y0);
    });
  }
  get pecaCorpo() { return this.daArte('corpo', this.P.origem[0], this.P.origem[1]); }
  get pecaSuporte() { return this.daArte('suporte', this.P.origem[0], this.P.origem[1]); }
  get pecaArma() { const w = this.P.arma; return this.daArte('arma', w.pivo[0], w.pivo[1], w.grausNaArte, this.ka); }
  // v0.21.0: asa com o ombro no 0,0 (gira ali)
  pecaAsa(w) { return this.daArte(w.peca, w.eixo[0], w.eixo[1]); }
  // chama do jatinho, pintada uma vez com 1 m de comprimento por 1 m de largura (o quadro só estica a cópia)
  get pecaChama() {
    const [fora, meio, dentro] = this.ap.chama.cores;
    return peca(this.chave + 'chama', { x0: -0.5, y0: -1, x1: 0.5, y1: 0.04 }, (g) => {
      const gota = (l, c, cor) => {
        const d = g.createLinearGradient(0, 0, 0, -c); d.addColorStop(0, cor); d.addColorStop(0.45, cor); d.addColorStop(1, cor + '00');
        g.fillStyle = d; g.beginPath(); g.moveTo(-l, 0.03);
        g.bezierCurveTo(-l * 1.15, -c * 0.35, -l * 0.35, -c * 0.7, 0, -c); g.bezierCurveTo(l * 0.35, -c * 0.7, l * 1.15, -c * 0.35, l, 0.03); g.fill();
      };
      gota(0.42, 1, fora); gota(0.28, 0.72, meio); gota(0.14, 0.42, dentro);
    });
  }
  // reflexo claro dentro do vidro do olho-câmera (anda com a mira)
  get pecaOlhoMira() {
    const o = this.P.olhoMira, r = o.raio * this.e;
    return peca(this.chave + 'olhoMira', { x0: -r, y0: -r, x1: r, y1: r }, (g) => {
      const d = g.createRadialGradient(0, 0, 0, 0, 0, r);
      d.addColorStop(0, o.cor); d.addColorStop(0.35, o.cor + 'cc'); d.addColorStop(1, o.cor + '00');
      g.fillStyle = d; g.beginPath(); g.arc(0, 0, r, 0, VOLTA); g.fill();
    });
  }
  // pás da hélice i, deitadas (o disco delas é girado na hora de desenhar)
  pecaPas(i) { const h = this.P.helices[i]; return this.daArte(h.peca, h.disco[0], h.disco[1], h.disco[4]); }
  // borrão do giro: disco claro bem transparente com três riscos na borda
  pecaDisco(i) {
    const d = this.P.helices[i].disco, rx = d[2] * this.e, ry = d[3] * this.e;
    return peca(this.chave + 'disco' + i, { x0: -rx - 0.05, y0: -ry - 0.05, x1: rx + 0.05, y1: ry + 0.05 }, (g) => {
      g.fillStyle = 'rgba(255,255,255,0.26)';
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, VOLTA); g.fill();
      g.strokeStyle = 'rgba(90,90,100,0.4)'; g.lineWidth = 0.022;
      for (const [a, b, k] of [[0.08, 0.42, 1], [1.08, 1.42, 1], [0.6, 0.85, 0.72]]) { g.beginPath(); g.ellipse(0, 0, rx * k, ry * k, 0, a * Math.PI, b * Math.PI); g.stroke(); }
    });
  }
  // n = 1: olhos quase fechando; 2: fechados (só dentro do vidro, o aro continua)
  pecaPalpebra(n) {
    const P = this.P, e = this.e, l = P.palpebra;
    const q = P.olhos.map((o) => ({ ...this.m(o), rx: o[2] * e, ry: o[3] * e, a: -o[4] * RAD }));
    const cx = { x0: Math.min(...q.map((o) => o.x - o.rx)) - 0.05, x1: Math.max(...q.map((o) => o.x + o.rx)) + 0.05, y0: Math.min(...q.map((o) => o.y - o.ry)) - 0.05, y1: Math.max(...q.map((o) => o.y + o.ry)) + 0.05 };
    return peca(this.chave + 'palp' + n, cx, (g) => {
      for (const o of q) {
        const desce = n === 2 ? 0.45 : -0.1;   // até onde a pálpebra chega (x meia altura, para baixo)
        g.save(); g.translate(o.x, o.y); g.rotate(o.a);
        g.beginPath(); g.ellipse(0, 0, o.rx, o.ry, 0, 0, VOLTA); g.clip();
        g.fillStyle = l.sombra; g.fillRect(-o.rx, -o.ry * desce, o.rx * 2, o.ry * 2);
        g.fillStyle = l.cor; g.fillRect(-o.rx, -o.ry * desce + o.ry * 0.22, o.rx * 2, o.ry * 2);
        if (n === 2) { g.fillStyle = l.cor; g.fillRect(-o.rx, -o.ry, o.rx * 2, o.ry * 0.58); }
        g.lineWidth = o.ry * 0.16; g.strokeStyle = contorno();
        g.beginPath(); g.moveTo(-o.rx, -o.ry * (desce - 0.12)); g.quadraticCurveTo(0, -o.ry * (desce + 0.16), o.rx, -o.ry * (desce - 0.12)); g.stroke();
        g.restore();
      }
    });
  }
  // brilho da lente ao curar (luz macia, pintada uma vez)
  get pecaBrilho() {
    const R = this.ap.brilhoCura.raio, c = this.ap.brilhoCura.cor;
    return peca(this.chave + 'brilho', { x0: -R, y0: -R, x1: R, y1: R }, (g) => {
      const d = g.createRadialGradient(0, 0, 0, 0, 0, R);
      d.addColorStop(0, '#ffffff'); d.addColorStop(0.22, c); d.addColorStop(0.5, c + '88'); d.addColorStop(1, c + '00');
      g.fillStyle = d; g.beginPath(); g.arc(0, 0, R, 0, VOLTA); g.fill();
    });
  }

  // Tudo pronto antes da partida (as pálpebras e o brilho só aparecem às vezes).
  preaquecer(ctx) {
    for (const p of [...(this.P.olhos ? [this.pecaPalpebra(1), this.pecaPalpebra(2)] : []), ...(this.ap.brilhoCura ? [this.pecaBrilho] : [])]) desenharPeca(ctx, p, 0, 0, 0, null);
  }

  marcarTiro(arma) { super.marcarTiro(arma); if (this.lant) this.lant.luz = 1; }
  // luz por cima do vidro (o miolo) e em volta dele, sem clarão grande
  desenharLanterna(ctx, d, tempo) {
    const q = this.lant, onda = 0.5 + 0.5 * Math.sin(tempo * q.ritmo * VOLTA);
    const k = Math.max(q.fraca + (q.forte - q.fraca) * onda, q.tiro * q.luz, Math.min(1, d.lampejo * 2)), b = brilho(q.cor);
    for (const [r, a] of [[q.r * q.abertura, 0.75], [q.r * 1.05, 0.6]]) { ctx.globalAlpha = k * a; ctx.drawImage(b.canvas, b.x, b.y, b.w, b.h, q.x - r, q.y - r, r * 2, r * 2); }
    ctx.globalAlpha = 1;
  }

  // força da chama: sobe depressa quando o drone corre e volta macia
  atualizar(d, dt) {
    const x0 = this.xAnt;
    super.atualizar(d, dt);
    if (this.lant && this.lant.luz > 0) this.lant.luz = Math.max(0, this.lant.luz - dt / 0.4);
    if (!this.asas.length || !this.ap.chama || x0 === null || !(dt > 0)) return;
    const alvo = Math.min(1, Math.abs(d.x - x0) / dt / this.ap.chama.velocidadeCheia);
    this.forca += (alvo - this.forca) * Math.min(1, dt * (alvo > this.forca ? 8 : 3));
  }

  // asas de trás (frente = false) ou da frente do corpo, em sincronia; a chama sai por baixo da asa
  desenharAsas(ctx, frente, tempo, pisca) {
    const ch = this.ap.chama;
    for (let i = 0; i < this.asas.length; i++) {
      const w = this.asas[i], c = w.chama;
      if (w.frente !== frente) continue;
      const ang = w.lado * this.ampAsas * Math.sin(tempo * this.bateAsas);
      if (!c) { desenharPeca(ctx, this.pecaAsa(w), w.x, w.y, ang, pisca); continue; }
      const k = c.comp * (1 + ch.treme * (0.7 * Math.sin(tempo * 37 + i) + 0.3 * Math.sin(tempo * 23)) + ch.correndo * this.forca);
      ctx.save();
      ctx.translate(w.x, w.y); ctx.rotate(ang);
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.ang); ctx.scale(c.larg, k);
      desenharPeca(ctx, this.pecaChama, 0, 0, 0, null);
      ctx.restore();
      desenharPeca(ctx, this.pecaAsa(w), 0, 0, 0, pisca);
      ctx.restore();
    }
  }

  desenhar(ctx, d, x, y, tempo, escala) {
    const w = this.arma, pisca = d.piscar > 0 ? this.ap.piscar : null;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.inclina);
    if (escala !== 1) ctx.scale(escala, escala);
    ctx.scale(this.lado, 1);
    // daqui em diante tudo está espelhado junto com o corpo: o ângulo da arma também
    const loc = d.angulo - this.inclina, ang = this.lado === 1 ? loc : Math.PI - loc;
    const c = Math.cos(ang), s = Math.sin(ang), r = w.recuo * this.recuo, ax = w.x - c * r, ay = w.y - s * r;
    for (let i = 0; i < this.nHelices; i++) {
      const h = this.discos[i];
      desenharPeca(ctx, this.pecaDisco(i), h.x, h.y, h.ang, null);
      ctx.save();
      ctx.translate(h.x, h.y); ctx.rotate(h.ang);
      const k = Math.cos(tempo * h.volta + i);
      ctx.scale(Math.abs(k) < 0.12 ? 0.12 : k, 1);
      desenharPeca(ctx, this.pecaPas(i), 0, 0, 0, null);
      ctx.restore();
    }
    if (this.asas.length) this.desenharAsas(ctx, false, tempo, pisca);
    const mg = this.mang;
    if (mg) {
      const bx = ax + mg.fx * c - mg.fy * s, by = ay + mg.fx * s + mg.fy * c;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mg.x, mg.y); ctx.quadraticCurveTo(mg.x - 0.01, Math.min(mg.y, by), bx, by);
      ctx.lineWidth = mg.larg + 0.045; ctx.strokeStyle = contorno(); ctx.stroke();
      ctx.lineWidth = mg.larg; ctx.strokeStyle = mg.cor; ctx.stroke();
      ctx.lineWidth = mg.larg * 0.3; ctx.strokeStyle = mg.claro; ctx.stroke();
    }
    desenharPeca(ctx, this.pecaCorpo, 0, 0, 0, pisca);
    if (this.lant) this.desenharLanterna(ctx, d, tempo);
    const pi = this.ap.piscarOlhos;
    if (pi && this.P.olhos) {
      const f = tempo % pi.intervalo;
      if (f < pi.duracao) desenharPeca(ctx, this.pecaPalpebra(f < pi.duracao * 0.25 || f > pi.duracao * 0.75 ? 1 : 2), 0, 0, 0, pisca);
    }
    const om = this.olhoM;
    if (om) desenharPeca(ctx, this.pecaOlhoMira, om.x + c * om.anda, om.y + s * om.anda, 0, null);
    if (this.asas.length) this.desenharAsas(ctx, true, tempo, pisca);
    desenharPeca(ctx, this.pecaArma, ax, ay, ang, pisca);
    if (this.P.pecas.suporte) desenharPeca(ctx, this.pecaSuporte, 0, 0, 0, pisca);   // por cima: esconde o encaixe com a barriga
    if (d.curando > 0 && this.ap.brilhoCura) {
      ctx.globalAlpha = Math.min(1, d.curando * 3) * (0.62 + 0.25 * Math.sin(tempo * 9));
      desenharPeca(ctx, this.pecaBrilho, ax + c * w.cano, ay + s * w.cano, 0, null);
      ctx.globalAlpha = 1;
    }
    this.desenharClarao(ctx, w.x + c * w.cano, w.y + s * w.cano, ang);
    ctx.restore();
  }
}
guardarPecas(ArteDronePintado);

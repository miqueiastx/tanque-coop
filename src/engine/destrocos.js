// ============================================================================
// DESTROÇOS (motor) — peças que voam: partes de veículos destruídos, tábuas,
// galhos, bolas de neve... Física própria bem leve (não usa o Planck): cada peça
// é uma caixinha que cai, gira, quica no terreno, escorrega com atrito, deita e
// some. Não empurra nem bloqueia nada.
//
// Memória pré-alocada: o número máximo de peças é fixo (perfil de qualidade,
// data/ajustes.js -> limites.pecas). Se lotar, a peça mais perto de sumir dá lugar.
//
// FIGURA (o que uma peça desenha): { canvas, x, y, w, h  (onde está na imagem),
//   mpp (metros por pixel), cx, cy (centro em relação à âncora, metros, y para cima) }
//   figura()  -> a partir de um pedaço de imagem, cortando a sobra transparente;
//   quebrar() -> N cacos com bordas irregulares de uma figura (feito uma vez, guardado
//                no atlas de peças). As duas leem pixels: chame antes da ação (preaquecer).
// Números (força, vida, quique...): data/destruicao.js e o bloco "destruicao" das fichas.
// ============================================================================
import { preRenderizar } from './desenho.js';
import { guardar } from './atlas.js';
import { criarAleatorio } from './matematica.js';
import { FUMACA } from './particulas.js';

const LER = 24;       // lado da cópia pequena onde os pixels são lidos
let leitor = null;

// Caixa ocupada (frações 0..1) e fração preenchida de um pedaço de imagem.
function ocupacao(img, x, y, w, h) {
  if (!leitor) {
    const c = document.createElement('canvas');
    c.width = c.height = LER;
    leitor = c.getContext('2d', { willReadFrequently: true });
  }
  leitor.clearRect(0, 0, LER, LER);
  leitor.drawImage(img, x, y, w, h, 0, 0, LER, LER);
  let x0 = LER, y0 = LER, x1 = -1, y1 = -1, n = 0;
  try {
    const d = leitor.getImageData(0, 0, LER, LER).data;
    for (let j = 0; j < LER; j++) for (let i = 0; i < LER; i++) {
      if (d[(j * LER + i) * 4 + 3] < 70) continue;
      n++;
      if (i < x0) x0 = i; if (i > x1) x1 = i;
      if (j < y0) y0 = j; if (j > y1) y1 = j;
    }
  } catch (e) { return { x0: 0, y0: 0, x1: 1, y1: 1, cheio: 1 }; }   // sem acesso aos pixels
  if (!n) return null;
  return { x0: x0 / LER, y0: y0 / LER, x1: (x1 + 1) / LER, y1: (y1 + 1) / LER, cheio: n / (LER * LER) };
}

// ax, ay = âncora em pixels dentro do pedaço (padrão: o centro).
export function figura(img, x, y, w, h, mpp, ax = w / 2, ay = h / 2) {
  const o = ocupacao(img, x, y, w, h);
  if (!o) return null;
  const fx = Math.floor(o.x0 * w), fy = Math.floor(o.y0 * h), fw = Math.ceil((o.x1 - o.x0) * w), fh = Math.ceil((o.y1 - o.y0) * h);
  return { canvas: img, x: x + fx, y: y + fy, w: Math.min(fw, w - fx), h: Math.min(fh, h - fy), mpp,
    cx: (fx + fw / 2 - ax) * mpp, cy: (ay - fy - fh / 2) * mpp };
}

// Figura de uma peça do atlas (arte-veiculo.js), guardada por peça.
const porPeca = new WeakMap();
export function figuraDaPeca(p, res) {
  let f = porPeca.get(p);
  if (f === undefined) { f = figura(p.canvas, p.x, p.y, p.w, p.h, 1 / res, p.ox, p.oy); porPeca.set(p, f); }
  return f;
}

// Quebra a figura numa grade colunas x linhas de cacos com cantos e bordas tortos.
// res = pixels por metro do resultado. Os cacos guardam onde estavam (cx, cy da figura).
const quebradas = new WeakMap();
export function quebrar(f, colunas, linhas, res, semente = 1) {
  if (!f) return [];
  const chave = colunas + 'x' + linhas + '@' + res;
  let m = quebradas.get(f);
  if (!m) { m = new Map(); quebradas.set(f, m); }
  if (m.has(chave)) return m.get(chave);
  const rnd = criarAleatorio(semente + colunas * 7 + linhas * 13);
  const px = [], cw = f.w / colunas, ch = f.h / linhas;
  for (let j = 0; j <= linhas; j++) for (let i = 0; i <= colunas; i++) {
    const bi = i === 0 || i === colunas, bj = j === 0 || j === linhas;
    px.push([i * cw + (bi ? 0 : (rnd() - 0.5) * cw * 0.5), j * ch + (bj ? 0 : (rnd() - 0.5) * ch * 0.5)]);
  }
  const no = (i, j) => px[j * (colunas + 1) + i];
  // ponto torto no meio de cada lado (o mesmo para os dois cacos vizinhos)
  const meios = new Map();
  const meio = (a, b, borda) => {
    const k = Math.min(a[0] * 1e4 + a[1], b[0] * 1e4 + b[1]) + '|' + Math.max(a[0] * 1e4 + a[1], b[0] * 1e4 + b[1]);
    if (!meios.has(k)) {
      const t = 0.35 + rnd() * 0.3, d = borda ? 0 : (rnd() - 0.5) * 0.35;
      meios.set(k, [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) * d, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) * d]);
    }
    return meios.get(k);
  };
  const cacos = [], e = res * f.mpp;
  for (let j = 0; j < linhas; j++) for (let i = 0; i < colunas; i++) {
    const a = no(i, j), b = no(i + 1, j), c = no(i + 1, j + 1), d = no(i, j + 1);
    const pts = [a, meio(a, b, j === 0), b, meio(b, c, i === colunas - 1), c, meio(d, c, j === linhas - 1), d, meio(a, d, i === 0)];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(f.w, x1); y1 = Math.min(f.h, y1);
    const w = x1 - x0, h = y1 - y0;
    if (w * e < 2 || h * e < 2) continue;
    const tela = preRenderizar(w * e, h * e, (g) => {
      g.imageSmoothingQuality = 'high';
      g.scale(e, e); g.translate(-x0, -y0);
      g.beginPath();
      pts.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.closePath(); g.clip();
      g.drawImage(f.canvas, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
    });
    const o = ocupacao(tela, 0, 0, tela.width, tela.height);
    if (!o || o.cheio < 0.08) continue;
    const g = guardar(tela), r = figura(g.canvas, g.x, g.y, g.w, g.h, 1 / res);
    if (!r) continue;
    // centro do caco em relação à âncora da figura inteira
    r.cx += f.cx + (x0 + w / 2 - f.w / 2) * f.mpp;
    r.cy += f.cy - (y0 + h / 2 - f.h / 2) * f.mpp;
    cacos.push(r);
  }
  m.set(chave, cacos);
  return cacos;
}

// Recortes redondos de uma figura (boneco de neve -> bolas). lista: [x, y, raio] em frações.
export function bolas(f, lista, res) {
  if (!f) return [];
  let m = quebradas.get(f);
  if (!m) { m = new Map(); quebradas.set(f, m); }
  const chave = 'bolas@' + res;
  if (m.has(chave)) return m.get(chave);
  const e = res * f.mpp, l = lista.map(([fx, fy, fr]) => {
    const r = fr * f.h, x = fx * f.w, y = fy * f.h;
    const g0 = guardar(preRenderizar(r * 2 * e, r * 2 * e, (g) => {
      g.scale(e, e);
      g.beginPath(); g.arc(r, r, r, 0, Math.PI * 2); g.clip();
      g.fillStyle = '#e8f2fb'; g.fillRect(0, 0, r * 2, r * 2);
      g.drawImage(f.canvas, f.x, f.y, f.w, f.h, r - x, r - y, f.w, f.h);
      g.lineWidth = r * 0.16; g.strokeStyle = '#6f8db3';
      g.beginPath(); g.arc(r, r, r * 0.94, 0, Math.PI * 2); g.stroke();
    }));
    return { canvas: g0.canvas, x: g0.x, y: g0.y, w: g0.w, h: g0.h, mpp: 1 / res, redondo: true,
      cx: f.cx + (x - f.w / 2) * f.mpp, cy: f.cy - (y - f.h / 2) * f.mpp };
  });
  m.set(chave, l);
  return l;
}

// Comportamento: caixa deita, redondo rola, robô sai pulando em pé.
export const CAIXA = 0, REDONDO = 1, ROBO = 2;

export class Destrocos {
  constructor(limite) {
    const f = () => new Float32Array(limite);
    this.n = limite;
    this.fig = new Array(limite).fill(null);
    this.x = f(); this.y = f(); this.vx = f(); this.vy = f(); this.ang = f(); this.giro = f();
    this.sx = f(); this.esc = f(); this.ha = f(); this.hb = f();     // espelho, escala, meia largura/altura (m)
    this.vida = f(); this.sumir = f(); this.quique = f(); this.atrito = f();
    this.fumaca = f(); this.fumacaCada = f();
    this.modo = new Uint8Array(limite); this.parado = new Uint8Array(limite);
    this.ativas = 0;
    this.corFumaca = '#3b3b3b';
  }

  limpar() { this.vida.fill(0); this.fig.fill(null); this.ativas = 0; }

  // Solta uma peça. o: { vida, sumir, quique, atrito, fumacaCada, modo, escala }
  soltar(fig, x, y, ang, sx, vx, vy, giro, o) {
    if (!fig || !this.n) return -1;
    let i = -1, menor = Infinity;
    for (let k = 0; k < this.n; k++) {
      if (this.vida[k] <= 0) { i = k; break; }
      if (this.vida[k] < menor) { menor = this.vida[k]; i = k; }
    }
    const e = o.escala || 1;
    this.fig[i] = fig;
    this.x[i] = x; this.y[i] = y; this.vx[i] = vx; this.vy[i] = vy; this.ang[i] = ang; this.giro[i] = giro;
    this.sx[i] = sx < 0 ? -1 : 1; this.esc[i] = e;
    this.ha[i] = fig.w * fig.mpp * e * 0.46; this.hb[i] = fig.h * fig.mpp * e * 0.46;
    this.vida[i] = o.vida; this.sumir[i] = o.sumir || 0.8;
    this.quique[i] = o.quique; this.atrito[i] = o.atrito;
    this.fumacaCada[i] = o.fumacaCada || 0; this.fumaca[i] = 0;
    this.modo[i] = o.modo || (fig.redondo ? REDONDO : CAIXA); this.parado[i] = 0;
    return i;
  }

  // terreno: { alturaEm(x), comprimento }; particulas: para a fumaça das peças grandes.
  atualizar(dt, gravidade, terreno, particulas) {
    let n = 0;
    for (let i = 0; i < this.n; i++) {
      if (this.vida[i] <= 0) continue;
      this.vida[i] -= dt;
      if (this.vida[i] <= 0) { this.fig[i] = null; continue; }
      n++;
      const modo = this.modo[i];
      if (this.fumacaCada[i] > 0 && this.vida[i] > this.sumir[i]) {
        this.fumaca[i] -= dt;
        if (this.fumaca[i] <= 0) {
          this.fumaca[i] = this.fumacaCada[i];
          particulas.emitir(this.x[i], this.y[i], this.vx[i] * 0.15, 0.8 + Math.random() * 0.8, 0.9 + Math.random() * 0.4,
            0.16 + Math.min(0.35, this.hb[i] * 0.5), this.corFumaca, 0.8, FUMACA);
        }
      }
      let x = this.x[i], chao = terreno.alturaEm(x);
      if (this.parado[i]) {
        // o chão pode ter afundado embaixo dela (cratera): volta a cair
        if (this.y[i] - this.apoio(i, 0) > chao + 0.12) { this.parado[i] = 0; this.vy[i] = 0; } else continue;
      }
      this.vy[i] -= gravidade * dt;
      x += this.vx[i] * dt;
      if (x < 0.5 || x > terreno.comprimento - 0.5) { this.vx[i] *= -0.5; x = this.x[i]; }
      this.x[i] = x;
      this.y[i] += this.vy[i] * dt;
      this.ang[i] += this.giro[i] * dt;
      chao = terreno.alturaEm(x);
      // longe do chão: só voa (o robô vai se endireitando no ar)
      if (modo === ROBO) this.giro[i] += (-Math.sin(this.ang[i]) * 30 - this.giro[i] * 2.2) * dt;
      const maior = Math.max(this.ha[i], this.hb[i]);
      if (this.y[i] - maior * 1.5 > chao) continue;
      const decl = (terreno.alturaEm(x + 0.3) - terreno.alturaEm(x - 0.3)) / 0.6;
      const inc = Math.atan(decl), ap = this.apoio(i, inc), fundo = this.y[i] - ap - chao;
      if (fundo > 0) continue;
      this.y[i] = chao + ap;
      // velocidade na direção do chão (t) e para fora dele (n)
      const c = Math.cos(inc), s = Math.sin(inc);
      let vt = this.vx[i] * c + this.vy[i] * s, vn = -this.vx[i] * s + this.vy[i] * c;
      if (vn < 0) {
        const forte = vn < -1.2;
        vn = forte ? -vn * this.quique[i] : 0;
        if (modo === REDONDO) {
          vt *= 1 - this.atrito[i] * dt * 0.9;
          this.giro[i] = -vt / Math.max(0.05, this.ha[i]);
        } else {
          vt *= forte ? 1 - this.atrito[i] * 0.25 : Math.max(0, 1 - this.atrito[i] * 6 * dt);
          if (forte) this.giro[i] = this.giro[i] * 0.55 - vt * 0.5 * (0.5 + Math.random());
        }
        if (modo === ROBO && this.vida[i] > this.sumir[i] && vn < 2.6) {
          // foge pulando: cada pulinho empurra para o lado em que já ia
          vn = 2.6 + Math.random() * 1.6; vt = (vt < 0 ? -1 : 1) * (1.4 + Math.random() * 1.4);
          this.giro[i] = (Math.random() - 0.5) * 5;
        }
        this.vx[i] = vt * c - vn * s; this.vy[i] = vt * s + vn * c;
      }
      if (modo === CAIXA) {
        // deita no lado mais comprido, acompanhando a inclinação do chão
        const rel = this.ang[i] - inc, k = (this.ha[i] - this.hb[i]) / (this.ha[i] + this.hb[i]);
        this.giro[i] += -Math.sin(2 * rel) * (k >= 0 ? Math.max(0.25, k) : Math.min(-0.25, k)) * 60 * dt;
        this.giro[i] *= 1 - 5 * dt;
        if (Math.abs(vt) < 0.25 && vn < 0.2 && Math.abs(this.giro[i]) < 0.35 && Math.abs(decl) < 0.9) this.parado[i] = 1;
      } else if (modo === REDONDO) {
        this.vx[i] -= gravidade * s * c * 0.5 * dt;   // rola morro abaixo
      }
    }
    this.ativas = n;
  }

  // Distância do centro até o chão com a caixa no ângulo atual (inc = inclinação do chão).
  apoio(i, inc) {
    if (this.modo[i] === REDONDO) return this.ha[i];
    const r = this.ang[i] - inc;
    return Math.abs(Math.sin(r)) * this.ha[i] + Math.abs(Math.cos(r)) * this.hb[i];
  }

  // k = pixels por metro; ox, oy = onde a origem do mundo cai na tela interna.
  desenhar(ctx, camera, escala) {
    if (!this.ativas) return;
    const k = escala * camera.ppm, ox = escala * camera.telaX(0), oy = escala * camera.telaY(0);
    const x0 = camera.x - camera.meiaLargura - 3, x1 = camera.x + camera.meiaLargura + 3;
    for (let i = 0; i < this.n; i++) {
      const f = this.fig[i], x = this.x[i];
      if (this.vida[i] <= 0 || !f || x < x0 || x > x1) continue;
      const m = k * f.mpp * this.esc[i], c = Math.cos(this.ang[i]) * m, s = Math.sin(this.ang[i]) * m, sx = this.sx[i];
      ctx.globalAlpha = Math.min(1, this.vida[i] / this.sumir[i]);
      ctx.setTransform(c * sx, -s * sx, s, c, ox + x * k, oy - this.y[i] * k);
      ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, -f.w / 2, -f.h / 2, f.w, f.h);
    }
    ctx.globalAlpha = 1;
  }
}

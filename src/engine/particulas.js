import { preRenderizar } from './desenho.js';
import { guardar } from './atlas.js';
import { aoLimparGraficos, guardaGraficos } from './graficos.js';
import { efeitosProntos, bolha, gomos, grao, risco as riscoFino, explosoes, estrelas, corViva, telasEfeitos } from './figuras-efeitos.js';

// Partículas e ondas de choque com memória pré-alocada (nada é criado por quadro).
// Tipos de partícula (último parâmetro de emitir):
//   0 = BRASA     bolinha que encolhe (poeira, cacos, brilho)
//   1 = FAISCA    risco fino na direção do movimento
//   2 = FUMACA    bola que cresce, sobe e some
//   3 = CLARAO    bola clara e rápida (início da explosão)
//   4 = FOGO      bola de fogo que encolhe
//   5 = POEIRA    como a fumaça, mais transparente (cor do chão)
//   6 = ESCURA    como a fumaça, sempre com a figura escura (escapamento, dano, destroços)
//   7 = BOLHA     anel de ar que sobe (v0.55.0). Debaixo d'água (this.agua) toda fumaça vira bolha
// v0.25.0: as figuras são gomos desenhados (figuras-efeitos.js) e a explosão é UMA figura animada
// (lista própria: ex*). "antigos" = as bolinhas de até a v0.24.0 (chave do laboratório).
// Os círculos antigos são pré-desenhados uma vez por cor (cache) e só copiados.
export const BRASA = 0, FAISCA = 1, FUMACA = 2, CLARAO = 3, FOGO = 4, POEIRA = 5, ESCURA = 6, BOLHA = 7;
const RAD = Math.PI / 180, entre = (l) => l[0] + Math.random() * (l[1] - l[0]);

const LADO_BOLA = 64, RISCO_W = 64, RISCO_H = 16;
const bolas = new Map(), riscos = new Map();   // cor -> figura na folha das partículas
// v0.22.0: folha só das partículas (antes as cores ficavam espalhadas pelas folhas do atlas do jogo,
// e trocar de folha a cada bolinha quebra o lote da placa de vídeo). Lotou: volta para o atlas.
const FOLHA_W = 1056, FOLHA_H = 1152, VAO = 2;   // 16 bolinhas por linha; cabem ~200 cores
let folha = null;
function naFolha(canvas) {
  if (!folha) {
    const c = document.createElement('canvas');
    c.width = FOLHA_W; c.height = FOLHA_H;
    folha = { canvas: c, g: c.getContext('2d'), linhas: {}, fim: 0 };
  }
  const w = canvas.width, h = canvas.height;
  let l = folha.linhas[h];
  if (!l || l.x + w > FOLHA_W) {
    if (folha.fim + h > FOLHA_H) return guardar(canvas);
    l = folha.linhas[h] = { x: 0, y: folha.fim };
    folha.fim += h + VAO;
  }
  folha.g.drawImage(canvas, l.x, l.y);
  const f = { canvas: folha.canvas, x: l.x, y: l.y, w, h };
  l.x += w + VAO;
  return f;
}
function bola(cor) {
  let c = bolas.get(cor);
  if (!c) {
    c = naFolha(preRenderizar(LADO_BOLA, LADO_BOLA, (g) => {
      g.fillStyle = cor;
      g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.28)';
      g.beginPath(); g.arc(24, 22, 13, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 4;
      g.beginPath(); g.arc(32, 32, 28, 0.2, Math.PI * 0.9); g.stroke();
    }));
    bolas.set(cor, c);
  }
  return c;
}
// Faísca: risco de pontas redondas, esticado e girado na hora de desenhar.
function risco(cor) {
  let c = riscos.get(cor);
  if (!c) {
    c = naFolha(preRenderizar(RISCO_W, RISCO_H, (g) => {
      g.strokeStyle = cor; g.lineCap = 'round'; g.lineWidth = RISCO_H - 2;
      g.beginPath(); g.moveTo(RISCO_H / 2, RISCO_H / 2); g.lineTo(RISCO_W - RISCO_H / 2, RISCO_H / 2); g.stroke();
    }));
    riscos.set(cor, c);
  }
  return c;
}
export function coresNaFolha() { return [bolas.size, riscos.size, folha ? folha.fim : 0]; }
// O atlas foi refeito (resolução nova): as figuras das partículas também precisam ser.
export function limparFigurasParticulas() { bolas.clear(); riscos.clear(); folha = null; }
aoLimparGraficos(limparFigurasParticulas);

// Separa as cores da ficha em quentes (fogo) e acinzentadas (fumaça). Cache por lista.
const separadas = new WeakMap();
function separar(cores) {
  let r = separadas.get(cores);
  if (!r) {
    const quentes = [], cinzas = [];
    for (const c of cores) {
      const n = parseInt(c.slice(1), 16), R = n >> 16, G = (n >> 8) & 255, B = n & 255;
      (Math.max(R, G, B) - Math.min(R, G, B) < 50 && Math.max(R, G, B) < 200 ? cinzas : quentes).push(c);
    }
    r = { quentes: quentes.length ? quentes : cores, cinzas: cinzas.length ? cinzas : ['#6d645d', '#544c47'] };
    separadas.set(cores, r);
  }
  return r;
}

export class Particulas {
  constructor(limite, limiteAneis, ficha, limiteExplosoes = 24) {
    this.f = ficha;       // data/efeitos.js
    this.antigos = false;
    this.n = limite;
    this.x = new Float32Array(limite); this.y = new Float32Array(limite);
    this.vx = new Float32Array(limite); this.vy = new Float32Array(limite);
    this.vida = new Float32Array(limite); this.vidaMax = new Float32Array(limite);
    this.tam = new Float32Array(limite); this.grav = new Float32Array(limite);
    this.tipo = new Uint8Array(limite);
    this.cor = new Array(limite).fill('#fff');
    this.ang = new Float32Array(limite); this.giro = new Float32Array(limite); this.qual = new Uint8Array(limite);
    this.cursor = 0;
    this.densidade = 1;   // fração das partículas de cada explosão (perfil de qualidade)
    this.maximo = 0;      // raio máximo (m) de uma partícula na tela; 0 = sem limite (perfil de qualidade)

    this.na = limiteAneis;
    this.ax = new Float32Array(limiteAneis); this.ay = new Float32Array(limiteAneis);
    this.araio = new Float32Array(limiteAneis); this.avida = new Float32Array(limiteAneis);
    this.acor = new Array(limiteAneis).fill('#fff'); this.afino = new Uint8Array(limiteAneis);
    this.acursor = 0;
    // explosões e estrelas (figuras animadas): t < 0 = ainda vai começar
    const m = this.ne = limiteExplosoes, lista = () => new Float32Array(m);
    this.ex = lista(); this.ey = lista(); this.et = lista(); this.edur = lista(); this.eraio = lista(); this.eang = lista();
    this.eesp = new Int8Array(m); this.evar = new Uint8Array(m); this.eestrela = new Uint8Array(m); this.ecor = new Array(m).fill('');
    this.ecursor = 0;
    const q = ficha.explosao.quadros, soma = q.reduce((a, b) => a + b, 0);
    let ac = 0;
    this.fins = q.map((v) => (ac += v / soma));      // fração da duração em que cada quadro acaba
    this.camadas = [];    // ver usarCamadas
    this.vez = 0;
    guardaGraficos(this);
  }

  // n = 1: tudo é desenhado em todo quadro. n > 1 (perfil de qualidade): as partículas se dividem em
  // n camadas do tamanho da tela; cada quadro redesenha uma e copia as outras, acompanhando a câmera.
  usarCamadas(n) { this.camadas = Array.from({ length: n > 1 ? n : 0 }, () => ({ canvas: null, g: null, cheia: false, x0: 0, y0: 0, x1: 0, y1: 0, ox: 0, oy: 0, ppm: 0 })); }
  esquecerGraficos() { for (const c of this.camadas) { c.canvas = c.g = null; c.cheia = false; } }
  telas() { return [folha && folha.canvas, ...telasEfeitos(), ...this.camadas.map((c) => c.canvas)].filter(Boolean); }

  // Usa sempre a próxima posição do anel circular: se lotar, substitui a mais antiga.
  emitir(x, y, vx, vy, vida, tam, cor, grav, tipo = BRASA) {
    if (this.agua && (tipo === FUMACA || tipo === ESCURA)) { tipo = BOLHA; tam = Math.min(0.3, tam * (0.2 + Math.random() * 0.35)); grav = 1.8; }
    const i = this.cursor;
    this.cursor = (i + 1) % this.n;
    this.x[i] = x; this.y[i] = y; this.vx[i] = vx; this.vy[i] = vy;
    this.vida[i] = vida; this.vidaMax[i] = vida; this.tam[i] = tam; this.cor[i] = cor; this.grav[i] = grav;
    this.tipo[i] = tipo;
    this.ang[i] = tipo === BRASA || tipo === FAISCA || tipo === BOLHA ? 0 : Math.random() * 6.283;
    this.giro[i] = tipo === FOGO ? (Math.random() * 2 - 1) * this.f.fogo.giro * RAD : (Math.random() * 2 - 1) * this.f.fumaca.giro * RAD;
    this.qual[i] = Math.random() * 4;
  }

  // Uma explosão (ou estrela) na lista das figuras animadas. raio = do desenho, em metros.
  figura(x, y, raio, dur, atraso, cor, estrela) {
    const i = this.ecursor;
    this.ecursor = (i + 1) % this.ne;
    this.ex[i] = x; this.ey[i] = y; this.eraio[i] = raio; this.edur[i] = dur; this.et[i] = -atraso; this.ecor[i] = cor || '';
    this.eang[i] = estrela ? Math.random() * 6.283 : (Math.random() * 2 - 1) * this.f.explosao.giro * RAD;
    this.eesp[i] = Math.random() < 0.5 ? -1 : 1; this.evar[i] = Math.random() * 2; this.eestrela[i] = estrela ? 1 : 0;
  }
  // Clarão em estrela na boca de um canhão grande (disparo.estrela na ficha da arma).
  estrela(x, y, raio) { if (!this.antigos) this.figura(x, y, raio, this.f.estrelaTiro.duracao, 0, '', true); }

  // "n" baforadas de poeira saindo do ponto (x, y) para os dois lados. d = bloco de efeitos.poeira.
  poeira(x, y, n, d, cor, larg = 0.4, vel = 2) {
    if (this.antigos) return;
    n = Math.max(1, Math.round(n * this.densidade));
    for (let k = 0; k < n; k++) {
      const u = n > 1 ? (k + 0.2 + Math.random() * 0.6) / n * 2 - 1 : Math.random() - 0.5;
      this.emitir(x + u * larg, y + d.tamanho * 0.4, u * vel, 0.3 + Math.random() * 0.7, d.vida * (0.8 + Math.random() * 0.4), d.tamanho * (0.75 + Math.random() * 0.5), cor, 0.3, POEIRA);
    }
  }

  anel(x, y, raio, cor, fino) {
    const i = this.acursor;
    this.acursor = (i + 1) % this.na;
    this.ax[i] = x; this.ay[i] = y; this.araio[i] = raio; this.avida[i] = 1; this.acor[i] = cor; this.afino[i] = fino ? 1 : 0;
  }

  // Explosão a partir de uma descrição de ficha (explosao: { particulas, tamanho, cores }):
  // uma figura animada, poucas faíscas e poucos gomos soltos. Números: data/efeitos.js.
  explosao(x, y, def, raio, chefe) {
    if (this.antigos) { this.explosaoAntiga(x, y, def, raio); return; }
    const E = this.f.explosao, d = this.densidade, cor = def.corFigura || '', quente = cor || '#ff9f43';
    const quantas = (b) => Math.max(1, Math.round(Math.min(b.maximo, b.porMetro * raio) * d));
    const faiscas = raio <= E.pequena ? Math.max(1, Math.round(def.particulas * 0.5)) : quantas(E.faiscas);
    for (let k = 0; k < faiscas; k++) {
      const a = Math.random() * Math.PI * 2, vel = (0.5 + Math.random()) * (5 + raio * 4);
      this.emitir(x, y, Math.cos(a) * vel, Math.sin(a) * vel + 2, 0.22 + Math.random() * 0.3, 0.06 + def.tamanho * 0.25, cor ? (k % 2 ? cor : '#ffffff') : k % 3 ? '#ffd23f' : '#fff3b0', -12, FAISCA);
    }
    if (raio <= E.pequena) {
      const b = E.labareda;
      this.emitir(x, y, 0, 0.4, b.vida, Math.max(b.minimo, raio * b.tamanho), cor || corViva(def.cores), 0, FOGO);
      return;
    }
    const k01 = Math.max(0, Math.min(1, (raio - E.raios[0]) / (E.raios[1] - E.raios[0]))), dur = E.duracao[0] + (E.duracao[1] - E.duracao[0]) * k01;
    const R = Math.min(chefe ? E.maximoChefe : E.maximo, raio * E.tamanho);
    if (raio >= E.grande || chefe) {
      this.figura(x, y, R * E.estrela.tamanho, E.estrela.duracao, 0, cor, true);
      const X = E.extras, n = chefe ? X.chefe : X.quantidade, a0 = Math.random() * 6.283;
      for (let k = 0; k < n; k++) {
        const a = a0 + k * 6.283 / n + (Math.random() - 0.5), D = R * X.distancia;
        this.figura(x + Math.cos(a) * D, y + Math.abs(Math.sin(a)) * D * 0.8, R * entre(X.tamanho), dur * 0.85, entre(X.atraso), cor);
      }
    }
    this.figura(x, y, R, dur, 0, cor);
    for (let k = quantas(E.fogo); k > 0; k--) {
      const a = Math.random() * Math.PI * 2, vel = (0.7 + Math.random() * 0.6) * (2 + raio * 2);
      this.emitir(x + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5, Math.cos(a) * vel, Math.sin(a) * vel + 1.5, entre(E.fogo.vida), raio * E.fogo.tamanho * (0.7 + Math.random() * 0.6), quente, -4, FOGO);
    }
    for (let k = quantas(E.fumaca); k > 0; k--) {
      const a = Math.random() * Math.PI, vel = 0.5 + Math.random() * (1 + raio * 0.6);
      this.emitir(x + Math.cos(a) * R * 0.6, y + Math.sin(a) * R * 0.4, Math.cos(a) * vel, 1 + Math.random() * 1.5, entre(E.fumaca.vida), raio * E.fumaca.tamanho * (0.7 + Math.random() * 0.6), cor || '#5a5a5a', 1, cor ? FUMACA : ESCURA);
    }
    if (raio > 0.8) this.anel(x, y, raio, cor || '#ffb347', true);
    if (this.agua) {   // v0.55.0: debaixo d'água a explosão solta uma nuvem de bolhas
      this.anel(x, y, raio * 1.25, '#e1faff', true);
      for (let k = Math.round(Math.min(12, 4 + raio * 2.5) * d); k > 0; k--) { const a = Math.random() * 6.283, v = 1 + Math.random() * (1.5 + raio); this.emitir(x + Math.cos(a) * R * 0.4, y + Math.sin(a) * R * 0.4, Math.cos(a) * v, Math.sin(a) * v + 1, 0.9 + Math.random() * 0.9, 0.09 + Math.random() * 0.2, '#ffffff', 2.2, BOLHA); }
    }
  }

  // Até a v0.24.0: clarão + bola de fogo + fumaça + faíscas. O total respeita "particulas" (+1 do clarão).
  explosaoAntiga(x, y, def, raio) {
    const { quentes, cinzas } = separar(def.cores), n = Math.max(4, Math.round(def.particulas * this.densidade)), r = Math.max(0.3, raio);
    const fogo = Math.max(2, Math.round(n * 0.3));
    const fumaca = Math.max(1, Math.round(n * 0.25));
    const faiscas = Math.max(2, n - fogo - fumaca);
    this.emitir(x, y, 0, 0, 0.1, r * 0.75 + 0.2, '#fff6c8', 0, CLARAO);
    for (let k = 0; k < fogo; k++) {
      const a = Math.random() * Math.PI * 2, vel = (0.5 + Math.random()) * (1 + r * 2);
      this.emitir(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.25, Math.cos(a) * vel, Math.sin(a) * vel + 1,
        0.3 + Math.random() * 0.3, Math.max(def.tamanho * 1.5, r * 0.32) * (0.7 + Math.random() * 0.6),
        quentes[k % quentes.length], 0, FOGO);
    }
    for (let k = 0; k < fumaca; k++) {
      const a = Math.random() * Math.PI * 2, vel = 0.5 + Math.random() * (1 + r);
      this.emitir(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, Math.cos(a) * vel, 0.8 + Math.random() * 1.5,
        0.8 + Math.random() * 0.8, Math.max(def.tamanho * 1.5, r * 0.3) * (0.7 + Math.random() * 0.5),
        cinzas[k % cinzas.length], 1.2, FUMACA);
    }
    for (let k = 0; k < faiscas; k++) {
      const a = Math.random() * Math.PI * 2, vel = (0.5 + Math.random()) * (5 + r * 5);
      this.emitir(x, y, Math.cos(a) * vel, Math.sin(a) * vel + 2, 0.25 + Math.random() * 0.35,
        0.05 + def.tamanho * 0.25, k % 3 ? '#ffd23f' : '#fff3b0', -12, FAISCA);
    }
    if (raio > 0.8) this.anel(x, y, raio, quentes[0]);
  }

  atualizar(dt) {
    const freio = 1 - 1.8 * dt;
    for (let i = 0; i < this.n; i++) {
      if (this.vida[i] <= 0) continue;
      this.vida[i] -= dt;
      this.vy[i] += this.grav[i] * dt;
      if (this.tipo[i] !== BRASA && this.tipo[i] !== FAISCA) { this.vx[i] *= freio; this.vy[i] *= freio; this.ang[i] += this.giro[i] * dt; }
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
    }
    for (let i = 0; i < this.na; i++) if (this.avida[i] > 0) this.avida[i] -= dt * 3;
    for (let i = 0; i < this.ne; i++) if (this.et[i] < this.edur[i]) { this.et[i] += dt; if (this.et[i] > 0 && !this.eestrela[i]) this.ey[i] += this.f.explosao.sobe * dt; }
  }

  // Desenha em coordenadas de mundo. Tudo sai da mesma folha, sem traços nem caminhos: a placa
  // de vídeo junta as partículas num lote só. camera, escala: só para as camadas (e o que está fora da vista).
  desenhar(ctx, camera, escala) {
    const novos = !this.antigos && efeitosProntos();
    if (!novos && this.camadas.length && camera) this.emCamadas(ctx, camera, escala);
    else if (novos) { const base = ctx.getTransform(); this.pintarGomos(ctx, base, true); this.pintarFiguras(ctx, base); this.pintarGomos(ctx, base, false); ctx.setTransform(base); }
    else this.pintar(ctx, ctx.getTransform(), 0, 1, null);
    const A = this.f.explosao.anel;
    for (let i = 0; i < this.na; i++) {
      const v = this.avida[i];
      if (v <= 0) continue;
      const fino = this.afino[i];
      ctx.globalAlpha = v * (fino ? A.opacidade : 0.8);
      ctx.strokeStyle = this.acor[i];
      ctx.lineWidth = fino ? A.espessura * (0.4 + 0.6 * v) : 0.25 * v + 0.05;
      ctx.beginPath();
      ctx.arc(this.ax[i], this.ay[i], this.araio[i] * (1.15 - v * 0.85), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Explosões e estrelas: um drawImage cada, no quadro da vez.
  pintarFiguras(ctx, base) {
    const W = ctx.canvas.width, H = ctx.canvas.height, px = Math.hypot(base.a, base.b), op = this.f.explosao.opacidade, fins = this.fins;
    for (let passada = 1; passada >= 0; passada--) for (let i = 0; i < this.ne; i++) {      // estrelas por baixo
      const t = this.et[i];
      if (t < 0 || t >= this.edur[i] || !(this.edur[i] > 0) || this.eestrela[i] !== passada) continue;
      const k = t / this.edur[i];
      let R = this.eraio[i] * px, f, alfa;
      if (passada) { f = estrelas(this.ecor[i])[this.evar[i]]; R *= 0.65 + 0.35 * Math.min(1, k * 2.5); alfa = Math.min(1, (1 - k) * 2); }
      else {
        let q = 0;
        while (q < fins.length - 1 && k >= fins[q]) q++;
        f = explosoes(this.ecor[i])[this.evar[i]][q]; alfa = op[q];
      }
      const cx = base.a * this.ex[i] + base.e, cy = base.d * this.ey[i] + base.f, m = R * 1.5;
      if (cx + m < 0 || cx - m > W || cy + m < 0 || cy - m > H) continue;
      const c = Math.cos(this.eang[i]) * R, s = Math.sin(this.eang[i]) * R, e = this.eesp[i];
      ctx.globalAlpha = alfa;
      ctx.setTransform(c * e, s * e, -s, c, cx, cy);
      ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, f.l, f.t, f.lw, f.lh);
    }
  }

  // Gomos, grãos e riscos: fumaça e fogo por baixo das explosões, faíscas e grãos por cima (câmera sem giro: base.b = base.c = 0).
  pintarGomos(ctx, base, fumaca) {   // fumaca = true: a passada de baixo
    const max = this.maximo || Infinity, W = ctx.canvas.width, H = ctx.canvas.height, px = base.a, F = this.f.fumaca, opPo = this.f.poeira.opacidade;
    for (let i = 0; i < this.n; i++) {
      if (this.vida[i] <= 0) continue;
      const k = this.vida[i] / this.vidaMax[i], t = this.tipo[i], nuvem = t === FUMACA || t === ESCURA || t === POEIRA;
      if ((nuvem || t === FOGO || t === CLARAO) !== fumaca || (nuvem && this.semFumaca)) continue;
      const cx = px * this.x[i] + base.e, cy = base.d * this.y[i] + base.f;
      if (t === FAISCA) {
        const dx = -this.vx[i] * 0.04, dy = this.vy[i] * 0.04, L = Math.sqrt(dx * dx + dy * dy) || 1e-4, s = this.tam[i], r = (L + s) * px, alfa = Math.min(1, k * 1.5);
        if (alfa < 0.02 || cx + r < 0 || cx - r > W || cy + r < 0 || cy - r > H) continue;
        const c = dx / L * px, q = dy / L * px, f = riscoFino(this.cor[i])[0];
        ctx.globalAlpha = alfa; ctx.setTransform(c, q, -q, c, cx, cy);
        ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, -s / 2, -s / 2, L + s, s);
        continue;
      }
      let s, alfa, l;
      if (nuvem) { s = this.tam[i] * (F.nasce + (F.cresce - F.nasce) * (1 - k)); alfa = Math.min(1, k * 1.6) * (t === POEIRA ? opPo : F.opacidade); }
      else if (t === FOGO || t === CLARAO) { s = this.tam[i] * (0.45 + 0.65 * k); alfa = Math.min(1, k * 2.5); }
      else { s = this.tam[i] * (0.4 + 0.6 * k); alfa = Math.min(1, k * 1.5); }
      if (s > max) s = max;
      const r = s * px * 1.6;
      if (alfa < 0.02 || cx + r < 0 || cx - r > W || cy + r < 0 || cy - r > H) continue;
      if (t === BOLHA) { s = this.tam[i] * (0.8 + 0.4 * (1 - k)); alfa = Math.min(0.85, k * 4); l = bolha(); }
      else if (nuvem) l = gomos(t === ESCURA ? 'escura' : t === POEIRA ? 'poeira' : 'fumaca', this.cor[i]);
      else l = t === FOGO || t === CLARAO ? gomos('fogo', this.cor[i]) : grao(this.cor[i]);
      const f = l[this.qual[i] % l.length], c = Math.cos(this.ang[i]) * s * px, q = Math.sin(this.ang[i]) * s * px;
      ctx.globalAlpha = alfa; ctx.setTransform(c, q, -q, c, cx, cy);
      ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, f.l, f.t, f.lw, f.lh);
    }
  }

  emCamadas(ctx, camera, escala) {
    const base = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height, n = this.camadas.length;
    const ox = camera.telaX(0) * escala, oy = camera.telaY(0) * escala, ppm = camera.ppm;
    this.vez = (this.vez + 1) % n;
    for (let j = 0; j < n; j++) {
      const c = this.camadas[j];
      if (c.canvas && c.canvas.width === W && c.canvas.height === H && j !== this.vez && Math.abs(c.ppm / ppm - 1) < 0.05) continue;
      if (!c.canvas || c.canvas.width !== W || c.canvas.height !== H) {
        c.canvas = document.createElement('canvas'); c.canvas.width = W; c.canvas.height = H; c.g = c.canvas.getContext('2d');
      } else if (c.cheia) { c.g.setTransform(1, 0, 0, 1, 0, 0); c.g.clearRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0); }
      c.x0 = W; c.y0 = H; c.x1 = 0; c.y1 = 0; c.ox = ox; c.oy = oy; c.ppm = ppm;
      c.g.setTransform(base);
      this.pintar(c.g, base, j, n, c);
      c.x0 = Math.max(0, Math.floor(c.x0) - 1); c.y0 = Math.max(0, Math.floor(c.y0) - 1); c.x1 = Math.min(W, Math.ceil(c.x1) + 1); c.y1 = Math.min(H, Math.ceil(c.y1) + 1);
      c.cheia = c.x1 > c.x0 && c.y1 > c.y0;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const c of this.camadas) {
      if (!c.cheia) continue;
      const w = c.x1 - c.x0, h = c.y1 - c.y0, z = ppm / c.ppm, solto = Math.abs(z - 1) > 1e-4;
      const x = ox + (c.x0 - c.ox) * z, y = oy + (c.y0 - c.oy) * z;
      ctx.drawImage(c.canvas, c.x0, c.y0, w, h, solto ? x : Math.round(x), solto ? y : Math.round(y), w * z, h * z);
    }
    ctx.setTransform(base);
  }

  // Desenha uma a cada "passo" partículas, a partir de "ini". base = transformação do mundo.
  // caixa: aumenta para caber o que foi desenhado (px da tela interna).
  pintar(ctx, base, ini, passo, caixa) {
    const max = this.maximo || Infinity, W = ctx.canvas.width, H = ctx.canvas.height;
    const ma = base.a, mb = base.b, mc = base.c, md = base.d, me = base.e, mf = base.f, px = Math.hypot(ma, mb);
    let girado = false;
    for (let i = ini; i < this.n; i += passo) {
      if (this.vida[i] <= 0) continue;
      const k = this.vida[i] / this.vidaMax[i], t = this.tipo[i] >= POEIRA && this.tipo[i] !== BOLHA ? FUMACA : this.tipo[i], x = this.x[i], y = this.y[i];
      if (t === FUMACA && this.semFumaca) continue;   // teste de desempenho (modo laboratório)
      let s, alfa, L = 0, dx = 0, dy = 0;
      if (t === FAISCA) {
        // risco da posição atual até um pouco atrás, na direção do movimento
        dx = -this.vx[i] * 0.035; dy = -this.vy[i] * 0.035; L = Math.sqrt(dx * dx + dy * dy) || 1e-4;
        s = this.tam[i]; alfa = Math.min(1, k * 1.5);
      } else {
        if (t === FUMACA) { s = this.tam[i] * (0.5 + 1.1 * (1 - k)); alfa = Math.min(1, k * 1.4) * 0.75; }
        else if (t === CLARAO) { s = this.tam[i] * (1.25 - 0.35 * k); alfa = k * 0.9; }
        else if (t === FOGO) { s = this.tam[i] * (0.35 + 0.75 * k); alfa = Math.min(1, k * 2); }
        else { s = this.tam[i] * (0.4 + 0.6 * k); alfa = k; }
        if (s > max) s = max;
      }
      if (alfa < 0.02) continue;                       // não dá para ver
      const cx = ma * x + mc * y + me, cy = mb * x + md * y + mf, r = (s + L) * px + 1;
      if (cx + r < 0 || cx - r > W || cy + r < 0 || cy - r > H) continue;   // fora da vista
      if (caixa) {
        if (cx - r < caixa.x0) caixa.x0 = cx - r; if (cx + r > caixa.x1) caixa.x1 = cx + r;
        if (cy - r < caixa.y0) caixa.y0 = cy - r; if (cy + r > caixa.y1) caixa.y1 = cy + r;
      }
      ctx.globalAlpha = alfa;
      if (L) {
        const c = dx / L, q = dy / L, f = risco(this.cor[i]);
        ctx.setTransform(ma * c + mc * q, mb * c + md * q, mc * c - ma * q, md * c - mb * q, cx, cy);
        girado = true;
        ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, -s / 2, -s / 2, L + s, s);
        continue;
      }
      if (girado) { ctx.setTransform(ma, mb, mc, md, me, mf); girado = false; }
      const f = bola(this.cor[i]);
      ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, x - s, y - s, s * 2, s * 2);
    }
    if (girado) ctx.setTransform(ma, mb, mc, md, me, mf);
  }

  limpar() { this.vida.fill(0); this.avida.fill(0); this.edur.fill(0); for (const c of this.camadas) if (c.cheia) { c.g.setTransform(1, 0, 0, 1, 0, 0); c.g.clearRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0); c.cheia = false; } }

  // Cria (e manda para a GPU, desenhando em ctx) as figuras destas cores e das cores fixas da
  // explosão, para não criá-las no meio da ação (ver preaquecer.js).
  // o: { fumaca, fogo, poeira, explosao } = cores que também precisam da figura grande.
  preparar(ctx, cores, o = {}) {
    if (!this.antigos && efeitosProntos()) {
      const ver = (l) => { for (const f of l) ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, 0, 0, 1, 1); };
      for (const c of ['#ffd23f', '#fff3b0', '#ffffff', ...cores]) { ver(grao(c)); ver(riscoFino(c)); }
      for (const c of o.fumaca || []) ver(gomos('fumaca', c));
      for (const c of o.poeira || []) ver(gomos('poeira', c));
      for (const c of o.fogo || []) ver(gomos('fogo', c));
      for (const c of o.explosao || []) { ver(estrelas(c)); ver(riscoFino(c)); }
      for (const c of o.explosao || []) for (const l of explosoes(c)) ver(l);
      for (const l of [...explosoes(''), gomos('escura'), gomos('fogo', '#ff9f43'), estrelas()]) ver(l);
      return;
    }
    for (const c of ['#fff6c8', '#ffd23f', '#fff3b0', '#6d645d', '#544c47', ...cores]) {
      const f = bola(c), r = risco(c);
      ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, 0, 0, 1, 1);
      ctx.drawImage(r.canvas, r.x, r.y, r.w, r.h, 0, 0, 1, 1);
    }
  }
}

import { preRenderizar } from './desenho.js';

// Partículas e ondas de choque com memória pré-alocada (nada é criado por quadro).
// Tipos de partícula (último parâmetro de emitir):
//   0 = BRASA     bolinha que encolhe (poeira, cacos, brilho)
//   1 = FAISCA    risco fino na direção do movimento
//   2 = FUMACA    bola que cresce, sobe e some
//   3 = CLARAO    bola clara e rápida (início da explosão)
//   4 = FOGO      bola de fogo que encolhe
// Os círculos são pré-desenhados uma vez por cor (cache) e só copiados.
export const BRASA = 0, FAISCA = 1, FUMACA = 2, CLARAO = 3, FOGO = 4;

const bolas = new Map();
function bola(cor) {
  let c = bolas.get(cor);
  if (!c) {
    c = preRenderizar(64, 64, (g) => {
      g.fillStyle = cor;
      g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.28)';
      g.beginPath(); g.arc(24, 22, 13, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 4;
      g.beginPath(); g.arc(32, 32, 28, 0.2, Math.PI * 0.9); g.stroke();
    });
    bolas.set(cor, c);
  }
  return c;
}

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
  constructor(limite, limiteAneis) {
    this.n = limite;
    this.x = new Float32Array(limite); this.y = new Float32Array(limite);
    this.vx = new Float32Array(limite); this.vy = new Float32Array(limite);
    this.vida = new Float32Array(limite); this.vidaMax = new Float32Array(limite);
    this.tam = new Float32Array(limite); this.grav = new Float32Array(limite);
    this.tipo = new Uint8Array(limite);
    this.cor = new Array(limite).fill('#fff');
    this.cursor = 0;
    this.densidade = 1;   // fração das partículas de cada explosão (perfil de qualidade)

    this.na = limiteAneis;
    this.ax = new Float32Array(limiteAneis); this.ay = new Float32Array(limiteAneis);
    this.araio = new Float32Array(limiteAneis); this.avida = new Float32Array(limiteAneis);
    this.acor = new Array(limiteAneis).fill('#fff');
    this.acursor = 0;
  }

  // Usa sempre a próxima posição do anel circular: se lotar, substitui a mais antiga.
  emitir(x, y, vx, vy, vida, tam, cor, grav, tipo = BRASA) {
    const i = this.cursor;
    this.cursor = (i + 1) % this.n;
    this.x[i] = x; this.y[i] = y; this.vx[i] = vx; this.vy[i] = vy;
    this.vida[i] = vida; this.vidaMax[i] = vida; this.tam[i] = tam; this.cor[i] = cor; this.grav[i] = grav;
    this.tipo[i] = tipo;
  }

  anel(x, y, raio, cor) {
    const i = this.acursor;
    this.acursor = (i + 1) % this.na;
    this.ax[i] = x; this.ay[i] = y; this.araio[i] = raio; this.avida[i] = 1; this.acor[i] = cor;
  }

  // Explosão a partir de uma descrição de ficha (explosao: { particulas, tamanho, cores }):
  // clarão + bola de fogo + fumaça + faíscas. O total respeita "particulas" (+1 do clarão).
  explosao(x, y, def, raio) {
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
      if (this.tipo[i] === FUMACA || this.tipo[i] === FOGO) { this.vx[i] *= freio; this.vy[i] *= freio; }
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
    }
    for (let i = 0; i < this.na; i++) if (this.avida[i] > 0) this.avida[i] -= dt * 3;
  }

  // Desenha em coordenadas de mundo.
  desenhar(ctx) {
    let corTraco = null;
    ctx.lineCap = 'round';
    for (let i = 0; i < this.n; i++) {
      if (this.vida[i] <= 0) continue;
      const k = this.vida[i] / this.vidaMax[i], t = this.tipo[i];
      let s;
      if (t === FAISCA) {
        ctx.globalAlpha = Math.min(1, k * 1.5);
        if (corTraco !== this.cor[i]) ctx.strokeStyle = corTraco = this.cor[i];
        ctx.lineWidth = this.tam[i];
        ctx.beginPath();
        ctx.moveTo(this.x[i], this.y[i]);
        ctx.lineTo(this.x[i] - this.vx[i] * 0.035, this.y[i] - this.vy[i] * 0.035);
        ctx.stroke();
        continue;
      }
      if (t === FUMACA) { s = this.tam[i] * (0.5 + 1.1 * (1 - k)); ctx.globalAlpha = Math.min(1, k * 1.4) * 0.75; }
      else if (t === CLARAO) { s = this.tam[i] * (1.25 - 0.35 * k); ctx.globalAlpha = k * 0.9; }
      else if (t === FOGO) { s = this.tam[i] * (0.35 + 0.75 * k); ctx.globalAlpha = Math.min(1, k * 2); }
      else { s = this.tam[i] * (0.4 + 0.6 * k); ctx.globalAlpha = k; }
      ctx.drawImage(bola(this.cor[i]), this.x[i] - s, this.y[i] - s, s * 2, s * 2);
    }
    ctx.lineCap = 'butt';
    ctx.globalAlpha = 1;
    for (let i = 0; i < this.na; i++) {
      const v = this.avida[i];
      if (v <= 0) continue;
      ctx.globalAlpha = v * 0.8;
      ctx.strokeStyle = this.acor[i];
      ctx.lineWidth = 0.25 * v + 0.05;
      ctx.beginPath();
      ctx.arc(this.ax[i], this.ay[i], this.araio[i] * (1.15 - v * 0.85), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  limpar() { this.vida.fill(0); this.avida.fill(0); }

  // Cria (e manda para a GPU, desenhando em ctx) as bolinhas destas cores e das
  // cores fixas da explosão, para não criá-las no meio da ação (ver preaquecer.js).
  preparar(ctx, cores) {
    for (const c of ['#fff6c8', '#ffd23f', '#fff3b0', '#6d645d', '#544c47', ...cores]) ctx.drawImage(bola(c), 0, 0, 1, 1);
  }
}

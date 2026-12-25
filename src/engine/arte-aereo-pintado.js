// ============================================================================
// APOIO AÉREO PINTADO (v0.23.0) — aparencia.modo = 'pintado' no especial do tanque (padrão dos três).
// Um desenho só para as três aeronaves; cada uma usa os campos que tem (data/apoio/pecas-pintadas-<id>.js):
//   rotor e cauda (helicóptero), helices e porta (bombardeiro), chama (jato), olhos do piloto (todos).
// O corpo é uma peça parada; por quadro só se movem as pás, a porta, a chama e as pálpebras.
// A "saida" da arte é encaixada no ponto de disparo da ficha (aparencia.casulo ou aparencia.baia): os
// tiros continuam saindo do mesmo lugar. Para a esquerda, tudo é espelhado junto.
// Enquanto a imagem não chega, com aparencia.modo 'codigo' ou com a chave "Apoio aéreo por código" do
// laboratório, vale o desenho por código (src/engine/arte-aereos.js).
// ============================================================================
import { guardarPecas, peca, desenharPeca } from './arte-veiculo.js';
import { pecaDoAtlas, pecaLuz } from './arte-pintada.js';
import { imagem, soltarImagens } from './imagens.js';

const VOLTA = Math.PI * 2;
let POR_CODIGO = false;
export function apoioPorCodigo(sim) { POR_CODIGO = !!sim; }

const artes = new Map();     // imagem e tamanho -> desenho
const chaveDe = (ap) => ap.pintado.arquivo + '|' + ap.tamanho;
export const temApoioPintado = (ap) => !!ap && ap.modo === 'pintado' && !!ap.pintado;
// Desenho pintado da ficha (null = a ficha não tem). Só aqui a imagem é pedida.
export function apoioPintado(def) {
  const ap = def.aparencia;
  if (!temApoioPintado(ap)) return null;
  let a = artes.get(chaveDe(ap));
  if (!a) artes.set(chaveDe(ap), a = new ArteAereoPintado(def));
  return a;
}
// O que vale agora: o pintado, se já chegou; senão null (desenho por código).
export function apoioEmUso(def) { const a = POR_CODIGO ? null : apoioPintado(def); return a && a.pronta() ? a : null; }
// Só a aeronave do tanque escolhido fica na memória: solta as imagens das outras (menos = os especiais em jogo).
export function soltarApoios(menos) {
  const fica = menos.map((d) => d.aparencia).filter(temApoioPintado).map(chaveDe);
  for (const [k, a] of artes) if (!fica.includes(k)) { artes.delete(k); soltarImagens([a.P.arquivo]); }
}

class ArteAereoPintado {
  constructor(def) {
    const a = this.a = def.aparencia, P = this.P = a.pintado, s = a.tamanho, e = this.e = P.escala * s;
    this.chave = 'aereop|' + P.arquivo + '|' + s + '|';
    this.img = imagem(P.arquivo);
    const q = a.casulo || a.baia || { x: 0, y: 0 };
    this.saida = { x: q.x * s, y: q.y * s };
    this.m = (p) => ({ x: (p[0] - P.saida[0]) * e, y: (P.saida[1] - p[1]) * e });      // ponto da arte -> metros a partir da saída
    this.incl = a.inclinacao === undefined ? 0 : a.inclinacao * Math.PI / 180;
    if (P.rotor) this.rotor = this.m(P.rotor.cubo);
    if (P.cauda) this.cauda = this.m(P.cauda.cubo);
    if (P.chama) this.boca = this.m(P.chama.boca);
    this.helices = (P.helices || []).map((h) => ({ ...h, ...this.m(h.cubo) }));
    if (P.porta) this.yPorta = this.m([P.saida[0], P.porta.y]).y;
  }
  pronta() { return this.img.pronta; }

  recorte(nome, ax = this.P.saida[0], ay = this.P.saida[1], graus = 0) { return pecaDoAtlas(this.chave, this.P, this.img.img, nome, ax, ay, this.e, this.e, graus); }
  get pecaCorpo() { return this.recorte('corpo'); }
  get pecaPa() { const r = this.P.rotor; return r ? this.recorte('pa', r.cubo[0], r.cubo[1], r.graus) : this.recorte('pa', ...this.P.helices[0].cubo); }
  get pecaCauda() { return this.recorte('cauda', ...this.P.cauda.cubo); }
  get pecaBandeja() { return this.recorte('bandeja', this.P.saida[0], this.P.porta.y); }
  get pecaTampa() { return this.recorte('tampa', this.P.saida[0], this.P.porta.y); }
  pecaCone(i) { return this.recorte(this.P.helices[i].cone); }

  // discos do giro: 0 = rotor; 1 = cauda; 2 em diante = hélices
  pecaDisco(i) {
    const P = this.P, e = this.e, h = i > 1 ? P.helices[i - 2] : null;
    const rx = (h ? h.rx : i ? P.cauda.raio : P.rotor.raio) * e, ry = (h ? h.ry : i ? P.cauda.raio : P.rotor.raio * P.rotor.altura) * e;
    return peca(this.chave + 'disco' + i, { x0: -rx - 0.05, y0: -ry - 0.05, x1: rx + 0.05, y1: ry + 0.05 }, (g) => {
      g.fillStyle = 'rgba(235,242,246,0.15)';
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, VOLTA); g.fill();
      g.strokeStyle = 'rgba(70,74,80,0.4)'; g.lineWidth = 0.025;
      for (const [a, b, k] of [[0.08, 0.42, 1], [1.08, 1.42, 1], [0.6, 0.85, 0.74]]) { g.beginPath(); g.ellipse(0, 0, rx * k, ry * k, 0, a * Math.PI, b * Math.PI); g.stroke(); }
    });
  }
  // olhos do piloto fechados: o visor por cima e um risco aceso
  get pecaOlhos() {
    const e = this.e, l = this.P.olhos.map((o) => ({ ...this.m(o), rx: o[2] * e, ry: o[3] * e }));
    const cx = { x0: Math.min(...l.map((o) => o.x - o.rx)), x1: Math.max(...l.map((o) => o.x + o.rx)), y0: Math.min(...l.map((o) => o.y - o.ry)), y1: Math.max(...l.map((o) => o.y + o.ry)) };
    return peca(this.chave + 'olhos', cx, (g) => {
      for (const o of l) {
        g.fillStyle = this.P.visor; g.beginPath(); g.ellipse(o.x, o.y, o.rx, o.ry, 0, 0, VOLTA); g.fill();
        g.fillStyle = this.a.corOlhos; g.fillRect(o.x - o.rx * 0.75, o.y - o.ry * 0.28, o.rx * 1.5, o.ry * 0.24);
      }
    });
  }
  get pecaClarao() { return pecaLuz(this.chave + 'clarao', 0.34, 0.27, [[0, '#ffffff'], [0.35, '#fff1a8'], [0.65, '#ffc23fcc'], [1, '#ff8a2a00']]); }
  // chama da turbina, 1 m x 1 m (o quadro só estica a cópia); a boca fica em x = 0
  get pecaChama() {
    return peca(this.chave + 'chama', { x0: -1, y0: -0.5, x1: 0.06, y1: 0.5 }, (g) => {
      const gota = (c, l, cor) => {
        const d = g.createLinearGradient(0, 0, -c, 0); d.addColorStop(0, cor); d.addColorStop(0.45, cor); d.addColorStop(1, cor + '00');
        g.fillStyle = d; g.beginPath(); g.moveTo(0.06, l);
        g.bezierCurveTo(-c * 0.35, l * 1.15, -c * 0.7, l * 0.35, -c, 0); g.bezierCurveTo(-c * 0.7, -l * 0.35, -c * 0.35, -l * 1.15, 0.06, -l); g.fill();
      };
      gota(1, 0.44, '#ff7b39'); gota(0.72, 0.3, '#ffd23f'); gota(0.42, 0.17, '#d9fbff');
    });
  }

  // Tudo pronto antes da partida: o que só aparece às vezes (porta, clarão, pálpebras).
  preaquecer(ctx) {
    const P = this.P;
    for (const p of [this.pecaOlhos, ...(P.porta ? [this.pecaBandeja, this.pecaTampa] : []), ...(P.rotor ? [this.pecaClarao] : [])]) desenharPeca(ctx, p, 0, 0, 0, null);
  }

  // pás do rotor de cima: as do lado de lá (atras = true) vão antes do corpo, as de cá depois
  pas(ctx, giro, atras) {
    const r = this.P.rotor, q = this.rotor;
    for (let k = 0; k < r.pas; k++) {
      const a = giro + k * VOLTA / r.pas, s = Math.sin(a);
      if (s < 0 !== atras || Math.abs(Math.cos(a)) < 0.08) continue;      // de ponta para a tela: some atrás do cubo
      ctx.save();
      ctx.transform(Math.cos(a), r.altura * s, 0, 1, q.x, q.y);      // visto de lado: o comprimento encurta, a altura quase não muda
      desenharPeca(ctx, this.pecaPa, 0, 0, 0, null);
      ctx.restore();
    }
  }
  helice(ctx, i, giro) {
    const h = this.helices[i], r0 = this.helices[0].ry, op = this.a.opacidade;
    desenharPeca(ctx, this.pecaDisco(i + 2), h.x, h.y, 0, null);
    ctx.globalAlpha = 0.8 * op;
    for (let k = 0; k < 3; k++) {
      const a = giro + k * VOLTA / 3, vx = h.rx * Math.sin(a), vy = h.ry * Math.cos(a);
      ctx.save();
      ctx.translate(h.x, h.y); ctx.rotate(Math.atan2(vy, vx) - Math.PI / 2); ctx.scale(h.ry / r0, Math.hypot(vx, vy) / r0);
      desenharPeca(ctx, this.pecaPa, 0, 0, 0, null);
      ctx.restore();
    }
    ctx.globalAlpha = op;
    desenharPeca(ctx, this.pecaCone(i), 0, 0, 0, null);
  }

  desenhar(ctx, h, tempo) {
    const a = this.a, P = this.P, vel = a.velocidadeRotor || 22;
    ctx.save();
    ctx.globalAlpha = a.opacidade;
    ctx.translate(h.x, h.y);
    ctx.scale(h.direcao, 1);
    ctx.translate(this.saida.x, this.saida.y);
    ctx.rotate(this.incl + Math.sin(tempo * 1.5) * 0.012);     // balança de leve no ar
    if (P.chama) {
      const treme = Math.sin(tempo * 37) * 0.6 + Math.sin(tempo * 23 + 1) * 0.4;
      ctx.save();
      ctx.translate(this.boca.x, this.boca.y);
      ctx.scale(P.chama.comprimento * this.e * (1 + 0.13 * treme), P.chama.meia * 2 * this.e * (1 + 0.05 * treme));
      desenharPeca(ctx, this.pecaChama, 0, 0, 0, null);
      ctx.restore();
    }
    if (P.rotor) { desenharPeca(ctx, this.pecaDisco(0), this.rotor.x, this.rotor.y, 0, null); this.pas(ctx, tempo * vel, true); }
    desenharPeca(ctx, this.pecaCorpo, 0, 0, 0, null);
    if ((tempo + h.x * 0.017 + 50) % 3.4 < 0.14) desenharPeca(ctx, this.pecaOlhos, 0, 0, 0, null);
    if (P.porta) {
      // metade do tempo a porta fechada encolhe até a dobradiça; na outra a porta aberta cresce dela
      const k = Math.max(0, Math.min(1, h.baia || 0)) * 2, s = k < 1 ? 1 - k : k - 1;
      if (s > 0.02) {
        ctx.save(); ctx.translate(0, this.yPorta); ctx.scale(1, s);
        desenharPeca(ctx, k < 1 ? this.pecaTampa : this.pecaBandeja, 0, 0, 0, null);
        ctx.restore();
      }
    }
    for (let i = 0; i < this.helices.length; i++) this.helice(ctx, i, tempo * (38 + i * 3) + i);
    if (P.rotor) this.pas(ctx, tempo * vel, false);
    if (P.cauda) {
      desenharPeca(ctx, this.pecaDisco(1), this.cauda.x, this.cauda.y, 0, null);
      desenharPeca(ctx, this.pecaCauda, this.cauda.x, this.cauda.y, tempo * vel * 1.6, null);
    }
    if (P.rotor && h.clarao > 0) {
      ctx.globalAlpha = Math.min(1, h.clarao * 9) * a.opacidade;
      desenharPeca(ctx, this.pecaClarao, 0.12, 0, 0, null);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
guardarPecas(ArteAereoPintado);

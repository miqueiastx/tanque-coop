// ============================================================================
// TORRE PINTADA (v0.23.0) — aparencia.modo = 'pintado' na ficha da torre (padrão das duas).
// Peças: base (concreto, sacos e colar), cúpula, lâmpada acesa e cano. Medidas geradas em
// data/torres/pecas-pintadas-<id>.js; o recorte é explicado em data/torres/partes/.
//   O cano gira no centro da cúpula (t.topo, o mesmo eixo da mira) e fica ATRÁS dela; a boca pintada cai
//   em corpo.comprimentoCano, de onde o tiro sai.
//   A cúpula tem frente e costas: quando a mira passa da vertical (com folga, para não ficar trocando),
//   ela se aperta e abre virada para o outro lado (aparencia.virar). O cano vira junto, no meio do giro.
//   Lâmpada: pisca com a torre ativa, fica fraca dormindo; a seteira ganha um brilho com a torre ativa.
// Enquanto a imagem não chega, com aparencia.modo 'codigo' ou com a chave "Torres por código" do
// laboratório, vale o desenho por código (src/engine/arte-torre.js).
// ============================================================================
import { guardarPecas, desenharPeca, configVisual, soltaDe, resolucao } from './arte-veiculo.js';
import { figuraDaPeca, quebrar } from './destrocos.js';
import { ArteTorre, arteTorre } from './arte-torre.js';
import { pecaDoAtlas, pecaLuz } from './arte-pintada.js';
import { imagem } from './imagens.js';

const RAD = Math.PI / 180;

export class ArteTorrePintada extends ArteTorre {
  constructor(ficha) {
    super(ficha);
    const P = this.P = this.ap.pintado, e = this.e = P.escala;
    this.chave = 'torrep|' + ficha.id + '|';
    this.img = imagem(P.arquivo);
    this.dBase = (P.meia - P.pivo[1]) * e;                                                // do eixo até o alto da base
    this.eCano = this.c.comprimentoCano / (P.boca[0] - P.pivo[0]);                         // a boca cai em cima da saída do tiro
    this.lamp = { x: (P.lampada[0] - P.pivo[0]) * e, y: (P.pivo[1] - P.lampada[1]) * e };
    this.set = { x: (P.seteira[0] - P.pivo[0]) * e, y: -this.dBase - (P.seteira[1] - P.meia) * e * P.escalaBaseY };
    this.virar = { margem: 8, tempo: 0.24, aperto: 0.24, ...(this.ap.virar || {}) };
  }
  pronta() { return this.img.pronta; }

  get pecaBase() { const P = this.P; return pecaDoAtlas(this.chave, P, this.img.img, 'base', P.pivo[0], P.meia, this.e, this.e * P.escalaBaseY); }
  get pecaCabeca() { return this.recorte('cupula', this.e); }
  get pecaLampada() { return this.recorte('lampada', this.e); }
  get pecaCano() { return this.recorte('cano', this.eCano); }
  recorte(nome, e) { const P = this.P; return pecaDoAtlas(this.chave, P, this.img.img, nome, P.pivo[0], P.pivo[1], e); }
  get pecaBrilhoLampada() {
    const r = this.P.lampada[3] * this.e * 2.6, c = this.ap.corLuz;
    return pecaLuz(this.chave + 'luz', r, r, [[0, c + 'aa'], [0.35, c + '66'], [1, c + '00']]);
  }
  get pecaBrilhoSeteira() {
    const s = this.P.seteira, e = this.e, c = this.ap.corLuz;
    return pecaLuz(this.chave + 'seteira', s[2] * e, s[3] * e * this.P.escalaBaseY, [[0, c], [0.4, c + '88'], [1, c + '00']]);
  }

  // Para que lado a cúpula está virada (1 = direita) e quanto do giro já andou. Mora na torre (t.cupula).
  lado(t, tempo) {
    const v = this.virar, k = t.cupula || (t.cupula = { lado: 1, de: 1, f: 1, tempo });
    const dt = Math.max(0, Math.min(0.1, tempo - k.tempo));
    k.tempo = tempo;
    if (k.f < 1) k.f = Math.min(1, k.f + dt / v.tempo);
    else {
      const passou = (t.anguloCano - Math.PI / 2) / RAD * k.lado;      // graus além da vertical, para o lado de trás
      if (passou > v.margem) { k.de = k.lado; k.lado = -k.lado; k.f = 0; }
    }
    this.largura = 1 - v.aperto * Math.sin(Math.PI * k.f);
    return k.f < 0.5 ? k.de : k.lado;
  }

  preaquecer(ctx) { for (const p of [this.pecaLampada, this.pecaBrilhoLampada, this.pecaBrilhoSeteira, this.pecaClarao]) desenharPeca(ctx, p, 0, 0, 0, null); }

  // Destruição: ver pecasDoVeiculo em arte-veiculo.js.
  pecasDoVeiculo(t, cfg) {
    const l = [], R = resolucao(), lado = t.cupula ? t.cupula.lado : 1;
    for (const f of quebrar(figuraDaPeca(this.pecaBase, R), cfg.pedacos[0], cfg.pedacos[1], R, 9)) soltaDe(l, 'casco', f, t.x, t.topo - this.dBase, 0, 1);
    soltaDe(l, 'torre', figuraDaPeca(this.pecaCabeca, R), t.x, t.topo, 0, lado);
    soltaDe(l, 'cano', figuraDaPeca(this.pecaCano, R), t.x, t.topo, t.anguloCano, 1);
    return l;
  }

  desenhar(ctx, t, tempo, corDano) {
    const c = this.c, flash = t.piscar > 0 ? corDano : null, an = configVisual() ? configVisual().animacao : { recuo: 0.22, tempoClarao: 0.09 };
    const lado = this.lado(t, tempo), ang = lado === 1 ? t.anguloCano : Math.PI - t.anguloCano, co = Math.cos(ang), se = Math.sin(ang);
    const recuo = (t.recuo || 0) * an.recuo * Math.min(1, c.comprimentoCano / 2);
    desenharPeca(ctx, this.pecaBase, t.x, t.topo - this.dBase, 0, flash);
    if (t.ativa) {
      ctx.globalAlpha = 0.34 + 0.16 * Math.sin(tempo * 5);
      desenharPeca(ctx, this.pecaBrilhoSeteira, t.x + this.set.x, t.topo + this.set.y, 0, null);
      ctx.globalAlpha = 1;
    }
    ctx.save();
    ctx.translate(t.x, t.topo); ctx.scale(lado, 1);
    desenharPeca(ctx, this.pecaCano, -co * recuo, -se * recuo, ang, flash);
    ctx.save();
    ctx.scale(this.largura, 1);
    desenharPeca(ctx, this.pecaCabeca, 0, 0, 0, flash);
    const acesa = t.ativa && Math.sin(tempo * 12) > -0.3;
    ctx.globalAlpha = acesa ? 1 : 0.3;
    desenharPeca(ctx, this.pecaLampada, 0, 0, 0, null);
    if (acesa) desenharPeca(ctx, this.pecaBrilhoLampada, this.lamp.x, this.lamp.y, 0, null);
    ctx.globalAlpha = 1;
    ctx.restore();
    if (t.clarao > 0) {
      const k = t.clarao / an.tempoClarao;
      ctx.translate(co * c.comprimentoCano, se * c.comprimentoCano);
      ctx.rotate(ang);
      ctx.scale(0.6 + 0.6 * k, 0.6 + 0.6 * k);
      ctx.globalAlpha = Math.min(1, k * 1.6);
      desenharPeca(ctx, this.pecaClarao, 0, 0, 0, null);
    }
    ctx.restore();
  }
}
guardarPecas(ArteTorrePintada);

// Qual desenho vale agora: o pintado, se a ficha pede e a imagem já chegou; senão o por código.
let POR_CODIGO = false;
export function torresPorCodigo(sim) { POR_CODIGO = !!sim; }
const pintadas = new Map();
export function torrePintada(ficha) {
  const ap = ficha.aparencia;
  if (ap.modo !== 'pintado' || !ap.pintado) return null;
  let a = pintadas.get(ficha);
  if (!a) pintadas.set(ficha, a = new ArteTorrePintada(ficha));
  return a;
}
export function torreEmUso(ficha) { const a = POR_CODIGO ? null : torrePintada(ficha); return a && a.pronta() ? a : arteTorre(ficha); }

// ============================================================================
// ROBÔ AO VIVO (v0.42.0): o boneco 3D que se mexe na oficina do robô. O WebGL nasce em trazer() e morre em soltar().
// quadro(...) devolve a foto do instante, quadrada, com fundo transparente; a tela a desenha por cima do hangar.
//   pronto = já tem o que mostrar; caiu = sem WebGL, ou a placa de vídeo desistiu (a tela passa para as fotos).
// Poses e comemorações: do protótipo aprovado (vendor/robo-3d/LEIA-ME.md).
// ============================================================================
import { fichaVisual, listasRobo } from '../engine/robo.js';
import { palco, usarListas } from '../engine/robo-gerar.js';
import { tem3dVivo } from '../engine/tem-3d.js';
import { BPM } from '../engine/audio/sons-robo.js';

const PERNA = 1.38, SEM_FELIZ = ['coracao', 'estrela'], T10 = Math.tan(10 * Math.PI / 180);
export const DURA_FESTA = 2.4;

export class RoboVivo {
  constructor() { this.pronto = false; this.caiu = false; this.P = null; this.pedido = 0; this.nitido(); }
  nitido() { this.qualidade = 1; this.soma = this.quadros = this.antes = this.pesado = 0; this.fixa = false; }

  async trazer(visual, lado) {
    if (!tem3dVivo) { this.caiu = true; return; }
    const eu = ++this.pedido;
    try {
      const m = await import('../../vendor/robo-3d/robo-3d.min.js');
      if (eu !== this.pedido) return;
      usarListas(m, listasRobo());
      this.P = palco(m);
      this.tela = this.P.E.r.domElement;
      this.aoCair = (e) => { e.preventDefault(); this.derrubar('a placa de vídeo caiu'); };
      this.tela.addEventListener('webglcontextlost', this.aoCair);
      this.bot = m.robo(fichaVisual(visual)); this.visual = JSON.stringify(visual); this.cabY = this.bot.cab.position.y; this.olhosAntes = '';
      this.medida(lado); this.pronto = true;
    } catch (e) { if (eu === this.pedido) this.derrubar(e); }
  }
  derrubar(e) { console.warn('Robô ao vivo: ' + e); this.soltar(); this.caiu = true; }
  soltar() {
    this.pedido++; this.pronto = false;
    if (!this.P) return;
    this.tela.removeEventListener('webglcontextlost', this.aoCair);
    try { this.P.soltar(); } catch (e) { /* o contexto já tinha caído */ }
    this.P = this.bot = this.tela = null; this.lado = 0;
  }
  // lado = px que a foto ocupa na tela. Aparelho que não dá conta recebe uma foto menor (qualidade).
  medida(lado) {
    const l = Math.round(Math.min(1080, lado) * this.qualidade / 8) * 8;
    if (l !== this.lado) { this.lado = l; this.P.tamanho(l, l, 4.2 * l / 1080); }
  }
  // Tempo entre dois quadros desenhados, em blocos de 30. Bloco devagar (menos de 40 por segundo) diminui a foto; se isso não
  // adiantou (tela presa em 30 quadros, por exemplo), a nitidez volta e fica. Três blocos travando muito: desiste.
  ritmo(ms) {
    if (ms > 400) return;   // voltou de outra aba
    this.soma += ms;
    if (++this.quadros < 30) return;
    const media = this.soma / 30; this.soma = this.quadros = 0;
    this.pesado = media > 150 ? this.pesado + 1 : 0;
    if (this.pesado > 2) { this.derrubar('devagar demais neste aparelho'); return; }
    if (this.fixa) return;
    if (this.antes && media > this.antes * 0.92) { this.qualidade = Math.min(1, this.qualidade + 0.2); this.fixa = media < 60; this.antes = 0; return; }
    this.antes = 0;
    if (media > 25 && this.qualidade > 0.6) { this.antes = media; this.qualidade = Math.max(0.6, this.qualidade - 0.2); }
  }
  vestir(visual) { const k = JSON.stringify(visual); if (this.bot && k !== this.visual) { this.visual = k; this.bot.veste(fichaVisual(visual)); this.olhosAntes = ''; } }

  // cam = { y, d } (altura e distância); giro em radianos; e = estado das reações (oficina-robo.js)
  quadro(cam, giro, e, lado, sentado) {
    this.medida(lado);
    this.pose(e, sentado); this.olhos(e); this.bot.anda(e.t); this.bot.g.rotation.y = giro;
    const c = this.P.E.c, sobe = sentado ? 0 : 0.055 * cam.d;
    c.position.set(0, cam.y + sobe, cam.d); c.lookAt(0, cam.y, 0);
    return this.P.E.foto(this.bot.g);
  }
  static distancia(alto) { return alto / (2 * T10); }   // de onde a foto mostra "alto" unidades

  olhos(e) {
    const o = e.visual.olho, troca = !SEM_FELIZ.includes(o), k = [e.triste > 0, e.feliz > 0 && troca, e.pisca.toFixed(1), e.dx.toFixed(1), e.dy.toFixed(1), o, e.visual.luz].join();
    if (k === this.olhosAntes) return;
    this.olhosAntes = k;
    this.bot.olhos({ pisca: e.pisca, dx: +e.dx.toFixed(1), dy: +e.dy.toFixed(1), ...(e.triste > 0 ? { forma: 'serios', pisca: 0.25 } : e.feliz > 0 && troca ? { forma: 'felizes' } : {}) });
  }

  pose(e, sentado) {
    const b = this.bot, t = e.t, sin = Math.sin, r = sin(t * 1.7), PI = Math.PI;
    b.corpo.position.y = sentado ? 0 : 0.02 * r; b.corpo.rotation.set(0, 0, 0); b.cab.position.y = this.cabY;
    b.cab.rotation.set(e.inclina, e.vira, 0.03 * sin(t * 1.1) + (e.tomba || 0));
    for (const q of b.br) {
      q.o.rotation.set(sentado ? -0.95 : 0.04 * r, 0, q.s * (sentado ? 0.05 : 0.07 + 0.02 * r));
      q.c.rotation.set(sentado ? -0.55 : -0.12, 0, 0); q.m.rotation.set(sentado ? 0.3 : 0, 0, 0);
    }
    for (const q of b.pn) { q.o.visible = !sentado; q.o.rotation.x = q.k.rotation.x = 0; q.o.position.y = PERNA; }
    b.corpo.position.x = 0; for (const q of b.pn) { if (q.x0 === undefined) q.x0 = q.o.position.x; q.o.position.x = q.x0; q.o.position.z = 0; q.o.rotation.z = q.o.rotation.y = 0; }
    if (sentado) return;
    if (e.danca >= 0) { this.danca(b, e.danca); return; }
    if (e.aceno > 0) {
      const q = b.br[1], k = Math.min(1, e.aceno * 3, (1.6 - Math.min(1.6, e.aceno)) * 5 + 0.2);
      q.o.rotation.z = 0.07 + 2.35 * k; q.c.rotation.z = (0.35 + 0.38 * sin(t * 11)) * k;
    }
    // peça nova: olha para onde ela entrou
    if (e.pego > 0) {
      const q = sin((1 - e.pego) * PI);
      if (e.pegoItem === 'cabeca') {
        b.cab.rotation.x -= 0.16 * q; b.cab.position.y = this.cabY - 0.09 * sin((1 - e.pego) * PI * 3) * e.pego;
        for (const a of b.br) { a.o.rotation.z = a.s * (0.07 + 0.5 * q); a.c.rotation.z = a.s * -0.9 * q; }
      } else if (e.pegoItem === 'ades') b.cab.rotation.x += 0.34 * q;
      else if (e.pegoItem === 'pad') { b.cab.rotation.x += 0.18 * q; b.cab.rotation.y += 0.3 * sin((1 - e.pego) * PI * 2); for (const a of b.br) a.o.rotation.z = a.s * (0.07 + 0.75 * q); }
    }
    if (e.balanca > 0) b.corpo.rotation.set(0, 0.16 * sin(e.balanca * 22) * e.balanca, 0.05 * sin(e.balanca * 18) * e.balanca);
    if (e.cosquinha > 0) {
      b.corpo.rotation.z = 0.07 * sin(e.cosquinha * 38) * e.cosquinha; b.corpo.position.y += 0.05 * Math.abs(sin(e.cosquinha * 24));
      for (const a of b.br) { a.o.rotation.z = a.s * 0.28; a.c.rotation.z = -a.s; a.c.rotation.x = -0.9; }
    }
    if (e.triste > 0) {
      const k = Math.min(1, e.triste * 2, (1.5 - e.triste) * 5);
      b.cab.rotation.x += 0.3 * k; b.cab.rotation.y += 0.22 * sin(e.triste * 9) * k;
      for (const a of b.br) a.o.rotation.z = a.s * (0.07 - 0.05 * k);
    }
    if (e.gesto > 0 && !(e.festa > 0) && !(e.triste > 0)) this.gesto(b, e);
    if (e.festa > 0) this.comemora(b, e, t);
    else if (e.pulo > 0) {
      const u = 1 - e.pulo, h = sin(u * PI);
      b.corpo.position.y += 0.34 * h - 0.12 * Math.max(0, sin(u * PI * 2 + PI) * 0.6);
      for (const q of b.pn) q.o.position.y = PERNA + 0.34 * h;
      for (const q of b.br) q.o.rotation.z = q.s * (0.07 + 0.9 * h);
    }
  }
  // v0.52.0: o que ele faz com a peça ou a cor nova (e.qualGesto), um gesto por escolha.
  gesto(b, e) {
    const sin = Math.sin, PI = Math.PI, u = 1 - e.gesto, w = Math.min(1, u * 6, e.gesto * 5), d = b.br[1], c = b.br[0], t = e.t;
    switch (e.qualGesto) {
      case 'joia':        // braço para a frente, de punho fechado, e a cabeça concorda
        d.o.rotation.x = -1.25 * w; d.o.rotation.z = 0.07 + 0.2 * w; d.c.rotation.x = -0.75 * w; b.cab.rotation.x += 0.13 * sin(t * 12) * w; b.cab.rotation.z -= 0.1 * w; break;
      case 'olhaBraco':   // levanta um braço, depois o outro, e olha a pintura nova
        { const l = sin(u * PI * 2), a = l > 0 ? d : c, k = Math.abs(l) * w; a.o.rotation.x = -1.15 * k; a.o.rotation.z = a.s * (0.07 + 0.35 * k); a.c.rotation.x = -0.95 * k; b.cab.rotation.y += a.s * 0.42 * k; b.cab.rotation.x += 0.3 * k; } break;
      case 'forca':       // mostra os músculos
        for (const a of b.br) { a.o.rotation.z = a.s * (0.07 + 1.4 * w); a.c.rotation.z = a.s * (1.45 + 0.18 * sin(t * 13)) * w; } b.corpo.rotation.y = 0.14 * sin(t * 6.5) * w; b.cab.rotation.x -= 0.1 * w; break;
      case 'pensa':       // mão no queixo, cabeça de lado
        d.o.rotation.x = -0.95 * w; d.o.rotation.z = -0.12 * w + 0.07; d.c.rotation.x = -1.75 * w; b.cab.rotation.z += 0.2 * w; b.cab.rotation.y += 0.16 * sin(t * 2.4) * w; c.o.rotation.x = -0.55 * w; c.c.rotation.x = -1.2 * w; break;
      case 'peito':       // bate no peito, em cima do adesivo
        d.o.rotation.x = -0.75 * w; d.o.rotation.z = -0.25 * w; d.c.rotation.x = (-1.35 + 0.35 * Math.abs(sin(t * 10))) * w; b.cab.rotation.x += 0.2 * w; break;
      case 'costas':      // tenta ver o que tem nas costas, para um lado e para o outro
        b.corpo.rotation.y = 0.34 * sin(u * PI * 2) * w; b.cab.rotation.y += 0.55 * sin(u * PI * 2) * w; for (const a of b.br) a.o.rotation.z = a.s * (0.07 + 0.35 * w); break;
      case 'uau':         // mãos na cabeça
        for (const a of b.br) { a.o.rotation.z = a.s * (0.07 + 1.75 * w); a.c.rotation.z = a.s * -0; a.c.rotation.x = -0.5 * w; a.c.rotation.z = -a.s * -1.5 * w; } b.corpo.position.y += 0.08 * Math.abs(sin(t * 11)) * w; break;
    }
  }
  // v0.52.0: a dança. s = segundos de música (BPM de sons-robo.js); quatro passos de 4 tempos, um depois do outro.
  danca(b, s) {
    const sin = Math.sin, PI = Math.PI, B = s * BPM / 60, parte = Math.floor(B / 4) % 4, q = B % 4, bat = B % 1, n = Math.floor(B), d = b.br[1], c = b.br[0], entre = (v) => Math.max(0, Math.min(1, v)), macio = (v) => { v = entre(v); return v * v * (3 - 2 * v); };
    const w = macio(Math.min(s * 3, Math.min(q, 4 - q) * 6 + 0.35)), quica = Math.abs(sin(B * PI));
    let x = 0, baixo = 0.1 * (1 - quica), alto = 0;
    if (parte === 0) {            // passo de lado: o corpo vai e volta, os braços balançam
      x = 0.34 * sin(B * PI / 2 * 1); const g = sin(B * PI / 2);
      b.corpo.rotation.z = -0.11 * g; b.cab.rotation.z = 0.2 * g; b.corpo.rotation.y = 0.22 * g;
      for (const a of b.br) { a.o.rotation.x = -0.75 * sin(B * PI / 2 + (a.s > 0 ? 0 : PI)) * w; a.o.rotation.z = a.s * (0.22 + 0.16 * quica); a.c.rotation.x = -0.95 * w; }
    } else if (parte === 1) {     // robô: braços em ângulo reto, trocando seco a cada tempo
      const k = macio(bat * 5), P = (i) => [[1, -1], [-1, 1], [1, 1], [-1, -1]][((i % 4) + 4) % 4], a0 = P(n - 1), a1 = P(n);
      [c, d].forEach((a, i) => { const v = a0[i] + (a1[i] - a0[i]) * k; a.o.rotation.z = a.s * 1.42 * w; a.o.rotation.x = 0; a.c.rotation.z = a.s * 1.5 * v * w; });
      const y0 = (n - 1) % 2 ? 1 : -1, y1 = n % 2 ? 1 : -1; b.cab.rotation.y = 0.45 * (y0 + (y1 - y0) * k); b.corpo.rotation.y = 0.12 * (y0 + (y1 - y0) * k); baixo = 0.09 * (1 - k);
    } else if (parte === 2) {     // onda: passa de uma mão à outra e volta
      const f = B * PI; for (const a of b.br) { const p = f - (a.s > 0 ? 1.1 : -1.1); a.o.rotation.z = a.s * (1.3 + 0.36 * sin(p)) * w; a.c.rotation.z = a.s * 0.75 * sin(p - a.s * 0.9) * w; a.m.rotation.z = a.s * 0.6 * sin(p - a.s * 1.7) * w; }
      b.corpo.rotation.z = 0.1 * sin(f); b.cab.rotation.z = -0.17 * sin(f - 0.4); x = 0.12 * sin(f / 2);
    } else {                      // roda uma volta inteira, abaixa e termina no pulo
      const g = macio((q - 0.2) / 1.9); b.corpo.rotation.y = PI * 2 * g; for (const p of b.pn) p.o.rotation.y = 0;
      const des = macio((q - 2.1) / 0.5) * (1 - macio((q - 2.65) / 0.2)), pulo = q > 2.7 ? sin(entre((q - 2.7) / 0.8) * PI) : 0;
      baixo += 0.3 * des; alto = 0.5 * pulo;
      for (const a of b.br) { a.o.rotation.z = a.s * (0.5 + 0.55 * g * (1 - des) + 1.45 * macio((q - 2.7) / 0.25) * (1 - macio((q - 3.7) / 0.3))) * w; a.c.rotation.z = a.s * 0.35 * w; a.c.rotation.x = -0.5 * des; }
      b.cab.rotation.x = 0.22 * des - 0.12 * pulo;
    }
    b.corpo.position.x = x; b.corpo.position.y = alto - baixo;
    // os pés ficam no chão: o quadril acompanha o corpo, o joelho dobra, e as pernas inclinam o contrário
    const L = PERNA, ang = Math.acos(Math.max(0.6, 1 - baixo / L));
    for (const p of b.pn) {
      const giro = parte === 3 ? b.corpo.rotation.y : 0, ox = p.x0 * Math.cos(giro);
      p.o.position.set(ox + x, L + alto - baixo, -p.x0 * Math.sin(giro)); p.o.rotation.set(-ang, giro, Math.atan2(-x, L)); p.k.rotation.x = 2 * ang;
      if (parte === 0 && alto === 0) { const sobe = Math.max(0, sin(B * PI / 2) * (p.x0 > 0 ? -1 : 1)) * Math.max(0, sin(B * PI)); p.k.rotation.x += 0.7 * sobe; p.o.rotation.x -= 0.4 * sobe; }
    }
  }
  // Quatro comemorações da compra: 0 pula e dá um giro, 1 dancinha, 2 soco no ar, 3 bate palmas.
  comemora(b, e, t) {
    const sin = Math.sin, PI = Math.PI, u = 1 - e.festa, w = Math.min(1, u * 8, e.festa * 6), h = Math.abs(sin(u * DURA_FESTA * PI * 1.25)) * (0.62 - 0.4 * u);
    let sobe = 0;
    if (e.qual === 0) {
      for (const a of b.br) { a.o.rotation.z = a.s * (0.07 + 1.75 * w); a.o.rotation.x = -0.3 * w; a.c.rotation.z = a.s * (0.42 + 0.25 * sin(t * 16)) * w; }
      b.corpo.position.y += h; sobe = h; b.corpo.rotation.y = PI * 2 * Math.min(1, Math.max(0, (u - 0.08) / 0.5));
    } else if (e.qual === 1) {
      b.corpo.position.y += 0.1 * Math.abs(sin(t * 9)); b.corpo.rotation.z = 0.16 * sin(t * 9) * w; b.cab.rotation.z -= 0.2 * sin(t * 9) * w;
      for (const a of b.br) { const q = sin(t * 9 + (a.s > 0 ? 0 : PI)); a.o.rotation.z = a.s * (1.25 + 0.65 * q) * w + a.s * 0.07; a.c.rotation.z = a.s * 0.9 * q * w; }
    } else if (e.qual === 2) {
      b.corpo.position.y += h * 0.6; sobe = h * 0.6;
      const a = b.br[1], c = b.br[0];
      a.o.rotation.z = 0.07 + 1.95 * w; a.o.rotation.x = -0.35 * w; a.c.rotation.z = 0.45 * w; c.o.rotation.z = -0.07 - 0.45 * w; c.c.rotation.z = 1.3 * w;
      b.cab.rotation.z -= 0.14 * w; b.cab.rotation.x -= 0.1 * w;
    } else {
      for (const a of b.br) { a.o.rotation.z = a.s * (0.5 + 0.15 * sin(t * 20)) * w; a.o.rotation.x = -1.35 * w; a.c.rotation.z = -a.s * (1 + 0.28 * sin(t * 22)) * w; }
      sobe = e.calmo ? 0 : 0.13 * Math.abs(sin(t * 11)) * w; b.corpo.position.y += sobe; b.cab.rotation.z += 0.12 * sin(t * 6) * w;
    }
    for (const q of b.pn) q.o.position.y = PERNA + sobe;
  }
}

// ============================================================================
// TOQUE NA PARTIDA (v0.40.0) — os botões desenhados na tela do celular e o que cada dedo faz.
//   Polegar esquerdo: alavanca (anda). Botão grande: atira; segurar e arrastar mira na mão.
//   Toque simples no tiro: mira sozinho no inimigo mais perto e atira quando o cano chega.
//   Habilidades do tanque: segurar, arrastar para mirar, soltar para usar; soltar no X cancela.
//   Habilidades do drone e pausa: na hora em que encosta.
// Tudo vira botão do controle virtual (src/engine/toque.js): a partida não sabe que é toque.
// Posições, raios, cores e tempos: data/toque.js. Coordenadas da tela lógica (altura 1080).
// ============================================================================
import { toque, pxPorCss } from '../engine/toque.js';
import { desenharIcone } from './icones.js';

const PI = Math.PI, H = 1080, FOGO = 7, ESPECIAL = 3;
const PODERES = ['lb', 'rb', 'especial'];
const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class ToquePartida {
  constructor(p) {
    this.p = p; this.c = p.f.toque.partida;
    this.dedos = new Map(); this.botoes = []; this.solta = null; this.ativa = false; this.pt = { x: 0, y: 0 };
  }
  // Os botões valem agora?
  vale() { return toque.botoes && this.p.estado === 'jogando' && !this.p.semControle; }
  soltar() { this.dedos.clear(); this.solta = null; toque.soltarTudo(); }

  // ------------------------------------------------------------ onde fica cada botão
  montar() {
    const c = this.c, p = this.p, R = c.referencia, v = H / R.altura, W = p.tela.W, l = this.botoes;
    l.length = 0;
    this.alavanca = { x: c.alavanca.x * v, y: c.alavanca.y * v, r: c.alavanca.raio * v };
    const novo = (nome, onde, op) => { const q = c.direita[onde]; l.push({ nome, x: W - (R.largura - q.x) * v, y: q.y * v, r: q.raio * v, ...op }); };
    const de = (acao) => p.f.controles.botoes[acao][0], defs = p.habTanque.defs, dr = p.modoSolo() ? p.drone.nomesHabilidades : [];
    novo('fogo', 'fogo', { i: FOGO, fogo: true });
    if (defs.lb) novo('lb', 'lb', { i: de('habilidadeLb'), poder: true });
    if (defs.rb) novo('rb', 'rb', { i: de('habilidadeRb'), poder: true });
    if (defs.especial) novo('especial', 'especial', { i: ESPECIAL, poder: true });
    for (let k = 0; k < Math.min(3, dr.length); k++) novo(dr[k], 'drone' + (k + 1), { i: de(dr[k]), drone: true });
    novo('pausa', 'pausa', { i: de('pausa') });
    if (this.mirandoPoder()) novo('cancelar', 'cancelar', { cancela: true });
    return l;
  }
  // Botão embaixo do dedo: o mais perto pela borda, com folga e com pelo menos "minimo" px CSS de diâmetro.
  achar(x, y) {
    const k = pxPorCss(); let m = null, dm = 1e9;
    for (const b of this.botoes) {
      if (b.cancela) continue;
      const d = Math.hypot(b.x - x, b.y - y), sobra = Math.max(b.r + this.c.folga * k, this.c.minimo / 2 * k);
      if (d <= sobra && d - b.r < dm) { dm = d - b.r; m = b; }
    }
    return m;
  }
  mirandoPoder() { let r = null; for (const d of this.dedos.values()) if (d.poder) r = d; return r; }
  mirando() { let r = this.mirandoPoder(); if (!r) for (const d of this.dedos.values()) if (d.fogo) r = d; return r; }

  // ------------------------------------------------------------ dedos (id = número do dedo; x, y da tela do jogo)
  comecou(id, x, y) {
    this.montar();
    const b = this.achar(x, y), c = this.c, A = this.alavanca, W = this.p.tela.W;
    if (b) {
      const d = { b, x0: x, y0: y, x, y }, t = this.p.tanque;
      this.dedos.set(id, d); this.vibrar(c.vibrar);
      if (b.fogo) { d.fogo = true; d.espera = c.mira.espera; }
      else if (b.poder && !(b.nome === 'especial' && (t.capotado || t.precisaDesvirar))) d.poder = true;
      else { d.i = b.i; toque.apertar(b.i, c.segurar); }   // drone, pausa, e o especial segurado para desvirar
      return true;
    }
    if (x < W * c.area.largura && y > H * c.area.topo) {
      for (const [k, d] of this.dedos) if (d.anda) this.dedos.delete(k);   // um polegar só manda na alavanca
      this.dedos.set(id, { anda: true, x0: Math.max(A.r * 0.8, Math.min(A.x, x)), y0: Math.max(A.r, Math.min(H - A.r * 0.7, y)), x, y });
      return true;
    }
    return false;
  }
  moveu(id, x, y) {
    const d = this.dedos.get(id);
    if (!d) return false;
    d.x = x; d.y = y;
    if (d.anda) {   // a base acompanha o polegar, mas não passa do lugar dela para a direita
      const A = this.alavanca, dx = x - d.x0, R = A.r * 1.15;
      if (Math.abs(dx) > R) d.x0 = Math.max(A.r * 0.8, Math.min(A.x, x - Math.sign(dx) * R));
      const dy = y - d.y0; if (this.p.tanque.voa && Math.abs(dy) > R) d.y0 = Math.max(A.r, Math.min(H - A.r * 0.7, y - Math.sign(dy) * R));
    } else if (Math.hypot(x - d.x0, y - d.y0) > this.c.mira.arrastar * pxPorCss()) d.arrastou = true;
    return true;
  }
  // cancelado = o aparelho interrompeu o toque (ligação, gesto do sistema): habilidade não sai
  acabou(id, cancelado) {
    const d = this.dedos.get(id);
    if (!d) return false;
    if (d.fogo && !d.atirando && !cancelado) { d.solto = true; return true; }   // toque curto: o tiro sai quando o cano chegar
    this.dedos.delete(id);
    if (d.atirando) toque.largar(FOGO);
    if (d.i !== undefined) toque.largar(d.i);
    if (d.poder && !cancelado && !this.noCancelar(d)) {
      if (this.solta) toque.pulsar(this.solta.i, this.c.segurar);
      this.solta = { i: d.b.i, alvo: d.arrastou ? this.angulo(d) : null, espera: this.c.mira.espera };
      this.vibrar(this.c.vibrar * 2);
    }
    return true;
  }
  noCancelar(d) { const q = this.botoes.find((b) => b.cancela); return !!q && Math.hypot(q.x - d.x, q.y - d.y) < q.r * 1.5; }
  vibrar(ms) { try { if (ms && navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* sem vibração */ } }

  // ------------------------------------------------------------ a cada passo, antes de a entrada ser lida
  passo() {
    const vale = this.vale();
    if (vale !== this.ativa) { this.ativa = vale; this.soltar(); }
    if (!vale) return;
    const c = this.c; let x = 0, y = 0;
    const eixo = (v) => { const q = v / this.alavanca.r, a = Math.abs(q); return a < c.zonaMorta ? 0 : Math.sign(q) * Math.min(1, c.partida + a * c.ganho); };
    for (const d of this.dedos.values()) if (d.anda) {
      x = eixo(d.x - d.x0);
      if (this.p.tanque.voa) y = eixo(d.y - d.y0);   // v0.54.0: a alavanca do Pelicano também sobe e desce
    }
    toque.pad.axes[0] = x; toque.pad.axes[1] = y;
  }

  // ------------------------------------------------------------ mira (dentro do passo da partida)
  angulo(d) { const dx = d.x - d.x0, dy = d.y - d.y0; return Math.hypot(dx, dy) > this.c.mira.manter * pxPorCss() ? Math.atan2(-dy, dx) : null; }
  mirar(t, dt) {
    const m = this.c.mira, d = this.mirando(), s = this.solta, deitado = t.capotado;
    let alvo = null, sozinho = false, falta = 0;
    if (!deitado) {
      if (s) alvo = s.alvo;
      else if (d && d.arrastou) alvo = this.angulo(d);
      else if (d && d.fogo) { alvo = this.automatica(t); sozinho = true; }
    }
    if (alvo !== null) {
      const a = t.anguloMundoCano(), dif = volta(alvo - a), passo = (sozinho ? m.giroSozinho : m.giro) * dt;
      t.mirarAngulo(a + Math.max(-passo, Math.min(passo, dif)));
      falta = Math.abs(dif);
    }
    if (s && ((s.espera -= dt) <= 0 || falta < m.folga)) { toque.pulsar(s.i, this.c.segurar); this.solta = null; }
    for (const [id, f] of this.dedos) {
      if (!f.fogo || f.atirando) continue;
      f.espera -= dt;
      if (f !== d || f.arrastou || falta < m.folga || f.espera <= 0) {
        if (f.solto) { toque.pulsar(FOGO, this.c.segurar); this.dedos.delete(id); } else { f.atirando = true; toque.apertar(FOGO, this.c.segurar); }
      }
    }
  }
  // Ângulo para acertar o inimigo mais perto à frente do tanque (com a curva da gravidade), ou null.
  automatica(t) {
    const p = this.p, b = t.pontaCano(this.pt);
    let m = null, dm = this.c.mira.alcance;
    for (const q of p.alvos) { const dx = (q.x - b.x) * t.direcao, d = Math.hypot(q.x - b.x, q.y - b.y); if (dx > 0.5 && d < dm) { dm = d; m = q; } }
    if (!m) return null;
    const v = t.arma.velocidade, g = Math.abs(p.mapa.gravidade) * (t.arma.gravidadeMult ?? 1), x = Math.abs(m.x - b.x), y = m.y - b.y;
    let el = Math.atan2(y, x);
    if (g > 0.01 && v) { const q = v ** 4 - g * (g * x * x + 2 * y * v * v); if (q > 0) el = Math.atan((v * v - Math.sqrt(q)) / (g * x)); }
    return t.direcao === 1 ? el : PI - el;
  }

  // ------------------------------------------------------------ desenho
  // Disco escuro com aro dourado, pronto numa peça. r = raio total, com o contorno.
  disco(ctx, x, y, r, esc = 1, aro = this.c.cores.aro) {
    const ui = this.p.hud.telas.ui, C = this.c.cores;
    ui.colar(ctx, ui.peca('tq|' + Math.round(r * 10) + aro, r * 2, r * 2, 2, (g) => {
      const q = r / 1.065, h = g.createRadialGradient(r, r - q * 0.4, q * 0.1, r, r, q);
      h.addColorStop(0, C.fundo[0]); h.addColorStop(1, C.fundo[1]);
      g.fillStyle = h; g.beginPath(); g.arc(r, r, q, 0, 7); g.fill();
      g.strokeStyle = C.contorno; g.lineWidth = q * 0.13; g.stroke();
      g.strokeStyle = aro; g.lineWidth = q * 0.065; g.beginPath(); g.arc(r, r, q * 0.96, 0, 7); g.stroke();
    }), x - r, y - r, esc);
  }
  anel(ctx, x, y, r, largura, cor, alfa = 1) { ctx.globalAlpha = alfa; ctx.strokeStyle = cor; ctx.lineWidth = largura; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }

  desenhar(ctx) {
    if (!this.vale()) return;
    this.montar();
    ctx.save(); ctx.lineCap = 'butt';
    this.desenharAlavanca(ctx);
    for (const b of this.botoes) {
      let press = false, meu = null;
      for (const d of this.dedos.values()) if (d.b && d.b.nome === b.nome) { press = true; meu = d; }
      if (b.fogo) this.desenharFogo(ctx, b, press, meu);
      else if (b.poder || b.drone) this.desenharPoder(ctx, b, press, meu);
      else if (b.cancela) this.desenharCancelar(ctx, b);
      else {
        this.disco(ctx, b.x, b.y, b.r, press ? 0.93 : 1); ctx.fillStyle = '#e9d9ad';
        for (const s of [-1, 1]) ctx.fillRect(b.x + s * b.r * 0.24 - b.r * 0.1, b.y - b.r * 0.38, b.r * 0.2, b.r * 0.76);
      }
    }
    this.linhaMira(ctx);
    ctx.restore();
  }
  desenharAlavanca(ctx) {
    const C = this.c.cores, R = this.alavanca.r; let a = null;
    for (const d of this.dedos.values()) if (d.anda) a = d;
    const voa = this.p.tanque.voa, x = a ? a.x0 : this.alavanca.x, y = a ? a.y0 : this.alavanca.y, dx = a ? Math.max(-1, Math.min(1, (a.x - x) / R)) : 0, anda = a && Math.abs(dx) > this.c.zonaMorta;
    const ui = this.p.hud.telas.ui;
    ui.colar(ctx, ui.peca('tq-alavanca', R * 2, R * 2, 2, (g) => {
      const h = g.createRadialGradient(R, R, R * 0.2, R, R, R); h.addColorStop(0, 'rgba(10,14,20,.12)'); h.addColorStop(1, 'rgba(10,14,20,.42)');
      g.fillStyle = h; g.beginPath(); g.arc(R, R, R - 2, 0, 7); g.fill();
      this.anel(g, R, R, R - 2.5, 5, C.aro, 0.75); this.anel(g, R, R, R * 0.72, 3, C.aro, 0.3);
    }), x - R, y - R);
    const dy = a && voa ? Math.max(-1, Math.min(1, (a.y - y) / R)) : 0;
    if (voa) for (const s of [-1, 1]) {
      const vai = a && Math.abs(dy) > this.c.zonaMorta && Math.sign(dy) === s; ctx.globalAlpha = vai ? 1 : 0.55; ctx.fillStyle = vai ? C.claro : C.aro;
      ctx.beginPath(); ctx.moveTo(x, y + s * R * 0.93); ctx.lineTo(x - R * 0.13, y + s * R * 0.79); ctx.lineTo(x + R * 0.13, y + s * R * 0.79); ctx.fill();
    }
    for (const s of [-1, 1]) {
      const vai = anda && Math.sign(dx) === s; ctx.globalAlpha = vai ? 1 : 0.55; ctx.fillStyle = vai ? C.claro : C.aro;
      ctx.beginPath(); ctx.moveTo(x + s * R * 0.93, y); ctx.lineTo(x + s * R * 0.79, y - R * 0.13); ctx.lineTo(x + s * R * 0.79, y + R * 0.13); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (anda) { const c = dx > 0 ? 0 : PI; ctx.strokeStyle = C.claro; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y, R - 4.5, c - 0.5, c + 0.5); ctx.stroke(); }
    ctx.globalAlpha = a ? 0.95 : 0.7; this.disco(ctx, x + dx * R * 0.6, y + dy * R * 0.6, R * 0.32); ctx.globalAlpha = 1;
  }
  desenharFogo(ctx, b, press, d) {
    const C = this.c.cores; let x = b.x, y = b.y;
    if (d && d.arrastou) {   // o botão acompanha o dedo
      const dx = d.x - d.x0, dy = d.y - d.y0, m = Math.max(1, Math.hypot(dx, dy)), q = Math.min(m, b.r * 0.75);
      x += dx / m * q; y += dy / m * q; this.anel(ctx, b.x, b.y, b.r * 1.5, 5, C.mira, 0.8);
    }
    ctx.globalAlpha = press ? 1 : 0.88; this.disco(ctx, x, y, b.r, press ? 0.93 : 1); ctx.globalAlpha = 1;
    if (press) this.anel(ctx, x, y, b.r * 0.97, 8, C.mira, 0.9);
    this.bala(ctx, x, y, b.r * 0.58, press ? '#ffffff' : C.bala);
  }
  // Projétil de canhão na diagonal, com três riscos de vento.
  bala(ctx, x, y, s, cor) {
    const ui = this.p.hud.telas.ui, L = s * 2.6;
    ui.colar(ctx, ui.peca('tq-bala|' + Math.round(s) + cor, L, L, 2, (g) => {
      g.translate(L / 2, L / 2); g.rotate(-PI / 4); g.fillStyle = cor; g.strokeStyle = '#0d1a24'; g.lineWidth = s * 0.09;
      g.beginPath(); g.moveTo(-s * 0.2, -s * 0.34); g.lineTo(s * 0.3, -s * 0.34); g.quadraticCurveTo(s * 0.82, -s * 0.24, s, 0);
      g.quadraticCurveTo(s * 0.82, s * 0.24, s * 0.3, s * 0.34); g.lineTo(-s * 0.2, s * 0.34); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = this.c.cores.aro; g.beginPath(); g.rect(-s * 0.36, -s * 0.38, s * 0.16, s * 0.76); g.fill(); g.stroke();
      g.globalAlpha = 0.8; g.lineCap = 'round'; g.lineWidth = s * 0.12; g.strokeStyle = cor;
      for (const [a, l] of [[-0.24, 0.42], [0, 0.6], [0.24, 0.42]]) { g.beginPath(); g.moveTo(-s * 0.52, a * s); g.lineTo(-s * (0.52 + l * 0.75), a * s); g.stroke(); }
    }), x - L / 2, y - L / 2);
  }
  // Habilidade do tanque ou do drone: ícone colorido, recarga em "pizza" com o tempo (ou a carga do especial).
  desenharPoder(ctx, b, press, d) {
    const p = this.p, C = this.c.cores, e = b.poder ? p.hud.estadoBotaoTanque(p, b.nome) : null, hd = b.drone ? p.drone.ficha.habilidades[b.nome] : null;
    if (!e && !hd) return;
    const ic = p.hud.cfg.icones, pode = e ? e.pode : p.drone.podeUsar(b.nome), icone = e ? e.def.icone || ic[e.def.tipo] : hd.icone || ic[b.nome];
    const falta = e ? 1 - p.habTanque.prontidao(b.nome) : Math.max(0, (p.drone.recargas[b.nome] || 0) / hd.recarga);
    const cor = C[b.nome] || C.drone, r = b.r * (press ? 0.93 : 1), q = r / 1.065;
    this.disco(ctx, b.x, b.y, b.r, press ? 0.93 : 1);
    if (pode || (e && e.ativo)) { ctx.globalAlpha = 0.24; ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(b.x, b.y, q * 0.93, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    if (icone) { ctx.globalAlpha = pode ? 1 : 0.38; desenharIcone(ctx, icone, b.x, b.y, q * 0.56, pode ? cor : C.apagado); ctx.globalAlpha = 1; }
    if (falta > 0.01) {
      ctx.fillStyle = 'rgba(6,9,14,.66)'; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.arc(b.x, b.y, q * 0.93, -PI / 2 + PI * 2 * (1 - Math.min(1, falta)), PI * 1.5); ctx.fill();
      const s = b.nome === 'especial' ? Math.floor((1 - falta) * 100) + '%' : String(Math.ceil(e ? p.habTanque.recargas[b.nome] : p.drone.recargas[b.nome]));
      p.hud.escrever(ctx, s, b.x, b.y + 2, Math.round(q * (s.length > 2 ? 0.62 : 0.86)), 'center', '#ffffff');
    }
    if (pode) this.anel(ctx, b.x, b.y, r - 3, 6, e && e.piscar ? C.claro : cor, e && e.piscar ? 0.55 + 0.45 * Math.sin(p.tempo * 7) : 0.9);
    if (!d || !d.poder) return;
    const R = b.r * 1.9, dx = d.x - d.x0, dy = d.y - d.y0, m = Math.max(1, Math.hypot(dx, dy)), k = d.arrastou ? Math.min(m, R * 0.8) : 0;
    ctx.fillStyle = 'rgba(80,190,240,.16)'; ctx.beginPath(); ctx.arc(b.x, b.y, R, 0, 7); ctx.fill();
    this.anel(ctx, b.x, b.y, R, 5, C.mira, 0.85);
    if (k) this.disco(ctx, b.x + dx / m * k, b.y + dy / m * k, b.r * 0.42, 1, C.mira);
  }
  desenharCancelar(ctx, b) {
    const d = this.mirandoPoder(), perto = d && this.noCancelar(d), r = b.r * (perto ? 1.15 : 1), s = r * 0.36;
    ctx.fillStyle = perto ? '#e53935' : 'rgba(120,30,24,.85)'; ctx.beginPath(); ctx.arc(b.x, b.y, r - 3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke();
    ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b.x - s, b.y - s); ctx.lineTo(b.x + s, b.y + s); ctx.moveTo(b.x + s, b.y - s); ctx.lineTo(b.x - s, b.y + s); ctx.stroke();
  }
  // Pontos saindo do cano enquanto o dedo mira.
  linhaMira(ctx) {
    const p = this.p, t = p.tanque, d = this.mirando();
    if (!d || !t.vivo || !t.chassi || !(d.arrastou || d.fogo)) return;
    const q = t.pontaCano(this.pt), a = t.anguloMundoCano(), x = p.camera.telaX(q.x), y = p.camera.telaY(q.y);
    ctx.fillStyle = 'rgba(255,240,190,.85)';
    for (let i = 1; i < 9; i++) { ctx.globalAlpha = 1 - i / 9.5; ctx.beginPath(); ctx.arc(x + Math.cos(a) * i * 45, y - Math.sin(a) * i * 45, 6.6, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
}

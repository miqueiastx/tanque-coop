// ============================================================================
// ATORES DOS FILMES (v0.34.0) — os personagens da história em cena: robozinhos ajudantes (olhos azuis; vermelhos
// quando o Vórtex manda neles), Aurora, a nave do Vórtex, exércitos de inimigos de verdade, ondas de luz e a
// viagem do tanque pelo mapa das fases. Estende src/game/filme.js; os roteiros ficam em data/historia/.
// ============================================================================
import { Filme, suave, mist, passo30 } from './filme.js';
import { imagem } from '../engine/imagens.js';
import { Veiculo } from '../engine/veiculo.js';
import { FUMACA, FOGO } from '../engine/particulas.js';
import { desenharArara } from '../engine/arte-arara.js';
import { Viagem, viagemPronta, abrirFolha, folhas, soltarViagem } from './viagem.js';

const A = 'assets/historia/atores/';
const MAPA1 = 'assets/cenarios/mapa/panorama.webp';
export const IMAGENS_ATORES = ['robo-regador', 'robo-alegre', 'robo-caixa', 'robo-regador-mau', 'robo-alegre-mau', 'robo-caixa-mau', 'vortex-nave', 'vortex-cabeca', 'vortex-corpo', 'vortex-braco', 'vortex-antebraco'].map((n) => A + n + '.webp')
  .concat('assets/historia/retratos/aurora-feliz.webp', 'assets/historia/retratos/aurora-preocupada.webp', 'assets/cenarios/mapa/panorama.webp', 'assets/logo/logo.webp');
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

// Estrada da pintura do mapa das fases (1920 x 1080), de fase em fase. "tras" = trecho escondido: o tanque anda por
// tras das arvores e do morro (OCULTA redesenha a pintura por cima dele) e so o drone e a Aurora aparecem, no ar.
// Metro do palco -> pixel da pintura: quanto mais longe (mais alto na pintura), menor.
const escalaMapa = (y) => 14 + 9 * lim((y - 478) / 330, 0, 1);

export class FilmeAtores extends Filme {
  constructor(rot, p, rec) { super(rot, p, rec); this.calmo = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; this.comViagem = !!rot.viagem; if (this.comViagem) abrirFolha(p, rot.viagem); this.robos = []; this.exercito = []; this.ondas = []; this.aurora = null; this.nave = null; this.tom = null; this.via = null; }

  // O filme acontece no mapa sem marcas de luta: sem crateras e com casas e árvores em pé (soltar devolve tudo).
  limparChao(q) {
    const t = q.terreno, cen = q.cenario, marcas = t.crateras.map((c) => [c.x - c.raio - 1, c.x + c.raio + 1]);
    this.guardado.amostras = t.amostras.slice();
    t.restaurar(); for (const [a, b] of marcas) cen.terrenoMudou(a, b);
    cen.destrutiveis.restaurar(); for (const o of cen.objetos) { o.y = o.yAlvo = cen.alturaObjeto(o); o.descendo = false; }
  }
  // v0.43.0: espera (com o limite de sempre) a folha do veículo da viagem.
  pronto() { return super.pronto() && !(this.comViagem && ['baixando', 'guardada', 'abrindo'].includes(folhas.estado)); }
  get viajando() { return this.estado === 'tocando' && !!this.via; }
  get motor() { const n = this.via && this.via.nova; return n ? (n.oculto || n.tita ? 0.05 : lim(n.v / 3.4, 0, 1) * 0.8 + 0.1) : null; }
  soltar() {
    if (this.solto) return;
    super.soltar(); if (this.comViagem) soltarViagem();
    this.robos = []; this.exercito = []; this.ondas = []; this.aurora = this.nave = this.via = this.arara = null; this.penas = []; this.caminhos = null;
  }
  // Com a tela preta: as figuras (uma por quadro, pelo roteiro.aquecer) e depois o chão em volta do palco.
  aquecer() {
    if (!super.aquecer()) return false;
    const cen = this.partida.cenario, cam = this.p.camera;
    if (cen.sujos.length) { cen.repintar(cen.sujos.shift()); return false; }
    if (!this.preparaChao) { cam.x = this.rot.palco; this.preparaChao = cen.passosPreparar(cam); }
    if (!this.preparaChao.next().done) return false;
    if (this.ensaiou) return true;
    const p = this.p; this.camera(cam.x, 1.3, 0.8); this.comTanque = true;
    if (this.rot.tiro) this.disparar();
    this.desenharMundo(p.tela.ctx); this.enviar(p.tela.ctx); p.particulas.limpar(); cam.trauma = 0; this.comTanque = false; this.ensaiou = true; return false;
  }
  // Uma figura pintada uma vez, minúscula (já vai para a placa de vídeo).
  aquecerFigura(ctx, url) { const im = imagem(url); if (im.pronta) ctx.drawImage(im.img, 0, 0); }
  // O tanque do palco atira (só o efeito: o som vem da lista "sons" do roteiro).
  disparar() { const p = this.p, v = p.tanque, b = v.pontaCano({ x: 0, y: 0 }); v.marcarTiro(); p.efeitoDisparo(b.x, b.y, v.anguloMundoCano(), v.arma); p.particulas.estrela(b.x, b.y, 2.2); p.camera.tremer(0.9); }
  // Ensaio: desenha um instante de um plano em tamanho real antes de o filme abrir (a tela preta cobre), para a
  // placa de vídeo já conhecer tudo quando ele chegar. Só para planos que são pintura; viagem: ensaiarViagem.
  ensaiar(ctx, plano, t) { this.p.tela.modoTela(); ctx.globalAlpha = 1; this.rot.planos[plano].desenhar(this, ctx, t); this.enviar(ctx); }
  // Copiar a tela obriga o navegador a desenhar já: senão ele joga fora o que vai ficar embaixo do preto.
  enviar(ctx) { this.p.tela.modoTela(); this.tela('enviar', 1, 1, () => {}).getContext('2d').drawImage(ctx.canvas, 0, 0, 1, 1); }
  ensaiarViagem(ctx, o, t) {
    this.p.tela.modoTela(); ctx.globalAlpha = 1; this.prepararVia(o); const vi = this.via; vi.t = t;
    if (t < 3) vi.n = 0.5; else vi.olho = this.naVia(vi.total);
    this.desenharViagem(ctx, t); this.via = null; this.enviar(ctx);
  }
  ensaiarTitulo(ctx, titulo) { this.p.tela.modoTela(); ctx.globalAlpha = 1; for (const t of [-0.02, -0.07, -0.14, -0.22, -1]) { this.desenharTitulo(ctx, { ...titulo, t }); this.enviar(ctx); } }   // o título entra crescendo: cada tamanho é uma letra nova
  // Um de cada inimigo do exército, com as peças que mudam andando.
  aquecerInimigo(ctx, tipo) { const e = this.inimigo(tipo, this.rot.palco); if (e.arte.preaquecer) e.arte.preaquecer(); e.desenhar(ctx, 0, null); e.destruir(); this.exercito.length = 0; }
  drone(dx, dy, dt) { const d = this.p.drone, v = this.p.tanque, k = passo30(5 / 30, dt); d.x += (v.x + dx - d.x) * k; d.y += (v.y + dy + Math.sin(this.T * 2.3) * 0.22 - d.y) * k; }
  // Uma bola de luz (gradiente redondo) feita uma vez e só esticada: cores = [[parada, cor], ...].
  clarao(ctx, chave, cores, x, y, r, alfa = 1) {
    const c = this.tela('luz|' + chave, 256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [k, cor] of cores) q.addColorStop(k, cor); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
    const a = ctx.globalAlpha; ctx.globalAlpha = a * lim(alfa, 0, 1); ctx.drawImage(c, x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = a;
  }
  // Desenho (Path2D) que se repete: feito uma vez por chave.
  caminho(chave, fazer) { const m = this.caminhos || (this.caminhos = new Map()); let p = m.get(chave); if (!p) { p = new Path2D(); fazer(p); m.set(chave, p); } return p; }

  // Lugar mais plano entre x0 e x1 (metros), com "larg" de largura. Os roteiros já trazem o valor fixo
  // (palco); para um mapa novo, rode no console: tanqueCoop.cena.lugarPlano(150, 420, 32).
  lugarPlano(x0, x1, larg) {
    let melhor = x0, nota = 1e9;
    for (let x = x0; x <= x1; x += 2) { let a = 1e9, b = -1e9; for (let d = -larg / 2; d <= larg / 2; d += 2) { const h = this.altura(x + d); a = Math.min(a, h); b = Math.max(b, h); } if (b - a < nota) { nota = b - a; melhor = x; } }
    return melhor;
  }
  robo(tipo, x, o = {}) { const r = { tipo, x, v: 0, alvo: 0, mau: 0, y: 0, vy: 0, dir: 1, alto: 2.4, danca: false, f: this.rnd() * 6, faixa: 'frente', ...o }; this.robos.push(r); return r; }
  imagemDe(url) { return imagem(url).img; }
  inimigo(tipo, x) {
    const p = this.p, fi = p.f.veiculos[tipo], e = new Veiculo(p.mundo, fi, p.f.armas[fi.canhao.arma], x, this.altura(x) + 0.6, -1, 2); e.gas = 0; this.exercito.push(e); return e;
  }
  onda(x, y, cor, v, ate, efeito) { this.ondas.push({ x, y, cor, v, ate, r: 0.2, efeito }); }

  passoAtores(dt) {
    const p = this.p;
    for (const r of this.robos) {
      r.v += lim(r.alvo - r.v, -6 * dt, 5 * dt); r.x += r.v * dt; if (Math.abs(r.v) > 0.3) r.dir = Math.sign(r.v);
      if (r.danca && r.y === 0) r.vy = 3.6 + this.rnd() * 1.6;
      r.vy -= 13 * dt; r.y = Math.max(0, r.y + r.vy * dt); if (r.y === 0) r.vy = 0;
      if (r.rega && Math.sin(this.T * 1.4 + r.f) > -0.3) for (r.agua = (r.agua || 0) + dt * 60 * this.fator; r.agua >= 1; r.agua--) this.gotas.push({ x: r.x + r.dir * r.alto * 0.33, y: this.altura(r.x) + r.y + r.alto * 0.27, vx: r.dir * (0.8 + Math.random() * 0.7), vy: 0.3, r: 0.035, cor: '#9fdcef', t: 0.2, chao: true });
    }
    for (const w of this.ondas) { w.r += w.v * dt; if (w.efeito) for (const r of this.robos) if (!r.marcas?.has(w) && Math.hypot(r.x - w.x, this.altura(r.x) + 1 - w.y) < w.r) { (r.marcas || (r.marcas = new Set())).add(w); w.efeito(r); } }
    this.ondas = this.ondas.filter((w) => w.r < w.ate);
    const n = this.nave;
    if (n && n.x !== undefined) {
      if (this.chance(dt, (n.fumaca ?? 26) * this.fator)) p.particulas.emitir(n.x - Math.cos(n.ang || 0) * n.dir * 3.2 * n.esc, n.y - 0.7 * n.esc, -n.dir * 3 + (Math.random() - 0.5), (Math.random() - 0.5) * 1.2, 1.3, 0.45 * n.esc + Math.random() * 0.4, n.pane ? '#3b3532' : '#b9b0a8', 0.5, FUMACA);
      if (this.chance(dt, 40 * this.fator)) p.particulas.emitir(n.x - Math.cos(n.ang || 0) * n.dir * 3 * n.esc, n.y - 0.65 * n.esc, -n.dir * 6, (Math.random() - 0.5) * 1.5, 0.22, 0.5 * n.esc, '#ffb03a', 0, FOGO);
    }
  }
  passoMundo(dt, mover) {
    for (const e of this.exercito) { e.acelerar(e.gas); e.atualizar(dt, 0); }
    this.passoAtores(dt); this.passoPenas(dt);
    super.passoMundo(dt, mover);
    for (let i = this.gotas.length - 1; i >= 0; i--) if (this.gotas[i].chao && this.gotas[i].y < this.altura(this.gotas[i].x)) this.gotas.splice(i, 1);
  }

  // Atores do chão entram junto com os carros (mesmas faixas); os do ar, por cima de tudo.
  desenharCarros(ctx, faixa) {
    super.desenharCarros(ctx, faixa);
    if (faixa === 'frente') this.desenharPenas(ctx, true);
    if (faixa === 'frente' && this.arara && this.arara.meio) this.desenharAraraNoMundo(ctx);   // no chão: os robôs da frente passam por cima dela
    const p = this.p; p.camera.aplicar(ctx, p.tela.escala);
    if (faixa === 'atras') for (const e of this.exercito) e.desenhar(ctx, p.tempo, null);
    for (const r of this.robos) if (r.faixa === faixa) this.desenharRobo(ctx, r);
  }
  desenharRobo(ctx, r) {
    const im = imagem(A + 'robo-' + r.tipo + '.webp'), ma = imagem(A + 'robo-' + r.tipo + '-mau.webp'); if (!im.pronta) return;
    const h = r.alto, w = h * im.img.width / im.img.height, ch = this.altura(r.x), incl = Math.atan2(this.altura(r.x + 0.5) - this.altura(r.x - 0.5), 1), t = this.T;
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.ellipse(r.x, ch, w * 0.36 * (1 - Math.min(0.5, r.y * 0.3)), 0.09, incl, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.translate(r.x, ch + r.y - 0.03); ctx.rotate(incl * 0.6 + (r.y > 0 ? Math.sin(t * 11 + r.f) * 0.1 : -r.v * 0.018) + (r.treme ? Math.sin(t * 60 + r.f) * 0.05 : 0));
    const q = 1 + (r.y === 0 ? 0.018 * Math.sin(t * 4 + r.f) + (Math.abs(r.v) > 0.3 ? 0.014 * Math.sin(t * 23 + r.f) : 0) : 0.04); ctx.scale(r.dir / Math.sqrt(q), -q);
    ctx.drawImage(im.img, -w / 2, -h, w, h);
    if (r.mau > 0) { ctx.globalAlpha = r.mau; ctx.drawImage(ma.img, -w / 2, -h, w, h); }
    ctx.restore();
  }
  desenharAr(ctx) {
    const p = this.p, t = this.T; p.camera.aplicar(ctx, p.tela.escala);
    for (const w of this.ondas) for (const [d, g, a] of [[0, 0.5, 0.75], [0.7, 0.2, 0.5], [-0.7, 1.4, 0.16]]) { if (w.r + d <= 0) continue; ctx.globalAlpha = a * (1 - w.r / w.ate); ctx.strokeStyle = w.cor; ctx.lineWidth = g; ctx.beginPath(); ctx.arc(w.x, w.y, w.r + d, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
    const n = this.nave;
    if (n && n.x !== undefined) { const im = imagem(A + 'vortex-nave.webp'); if (im.pronta) { const w = 7 * n.esc, h = w * im.img.height / im.img.width; ctx.save(); ctx.translate(n.x, n.y + Math.sin(t * 5) * 0.12); ctx.rotate((n.ang || 0) + Math.sin(t * 7) * 0.03); ctx.scale(n.dir, -1); ctx.drawImage(im.img, -w / 2, -h * 0.62, w, h); this.rostoNaNave(ctx, w / 766, -w / 2, -h * 0.62, n.pane ? 'zonzo' : 'bravo'); if (n.neve) { ctx.fillStyle = '#f6fbff'; ctx.strokeStyle = '#9db8d0'; ctx.lineWidth = 0.05; for (const [a, b, r] of [[0.115, -0.36, 0.085], [0.05, -0.31, 0.05], [0.18, -0.3, 0.055], [0.12, -0.24, 0.045], [0.02, -0.4, 0.035]]) { ctx.beginPath(); ctx.arc(a * w, b * w, r * w, 0, 7); ctx.fill(); } } ctx.restore(); } }
    if (this.aurora) this.desenharAurora(ctx, this.aurora);
    p.tela.modoTela();
  }
  desenharAurora(ctx, a) {
    const im = imagem('assets/historia/retratos/aurora-' + (a.cara || 'feliz') + '.webp'); if (!im.pronta) return;
    const t = this.T, w = 2.3 * a.esc, h = w * im.img.height / im.img.width, y = a.y + Math.sin(t * 2.2) * 0.16, falando = this.i >= 0 && this.rot.falas[this.i].quem === 'aurora';
    this.clarao(ctx, 'aurora', [[0, 'rgba(190,245,255,0.75)'], [0.45, 'rgba(120,220,255,0.28)'], [1, 'rgba(120,220,255,0)']], a.x, y, w * 1.25);
    ctx.save(); ctx.translate(a.x, y); ctx.rotate(Math.sin(t * 1.7) * 0.06 + (a.incl || 0)); const q = falando ? 1 + 0.035 * Math.sin(t * 17) : 1; ctx.scale(1 / q, -q); ctx.drawImage(im.img, -w / 2, -h / 2, w, h); ctx.restore();
    for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1, an = i * 2.4 + t * 0.6; this.estrelinha(ctx, a.x + Math.cos(an) * w * (0.5 + 0.35 * u), y + Math.sin(an) * w * (0.42 + 0.3 * u), 0.13 * a.esc * Math.sin(Math.PI * u), '#fff6c0'); }
  }
  estrelinha(ctx, x, y, r, cor) { if (r <= 0) return; ctx.fillStyle = cor; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? r * 0.32 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.fill(); }
  desenharMundo(ctx) { super.desenharMundo(ctx); this.desenharPenas(ctx, false); if (this.arara && !this.arara.meio) this.desenharAraraNoMundo(ctx); this.desenharAr(ctx); if (this.tom) { const { W, H } = this.r; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = this.tom; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; } }

  // Festa: robôs pulando, fogos e confete.
  festa(x, dt, ritmo) { if (this.chance(dt, ritmo)) this.fogos(x + (Math.random() - 0.5) * 24, this.altura(x) + 6 + Math.random() * 5, ['#ffd91f', '#6fe4ff', '#ff7a66', '#8fe36a', '#ffffff'][Math.random() * 5 | 0]); }

  // ------------------------------------------------------------ o Vortex
  // Quanto a boca abre agora (0 a 1): vem do volume da propria gravacao (campo "boca" da fala, 15 numeros por segundo).
  boca(quem) {
    const f = this.i >= 0 && this.rot.falas[this.i]; if (!f || f.quem !== quem || !f.boca) return 0;
    const u = (this.T - f.t) * 15, i = Math.floor(u), v = (k) => +(f.boca[k] || 0) / 9; return u < 0 ? 0 : mist(v(i), v(i + 1), u - i);
  }
  espiral(g, r, voltas, giro) {   // a mesma espiral (raio 1), girada e esticada
    const p = this.caminho('espiral' + voltas, (q) => { const n = Math.ceil(voltas * 18); for (let i = 0; i <= n; i++) { const k = i / n, a = k * voltas * 6.283; q.lineTo(Math.cos(a) * k, Math.sin(a) * k); } });
    g.save(); g.rotate(giro); g.scale(r, r); g.lineWidth /= r; g.stroke(p); g.restore();
  }
  // Espiral grande e parada no lugar (só gira): uma figura pronta em vez de um traço longo a cada quadro.
  redemoinho(g, x, y, r, giro) {
    const c = this.tela('redemoinho', 220, 220, (q) => { q.translate(110, 110); q.strokeStyle = 'rgba(255,96,78,0.8)'; q.lineCap = 'round'; q.lineWidth = 12; this.espiral(q, 100, 3, 0); }), k = r / 100;
    g.save(); g.translate(x, y); g.rotate(giro); g.scale(k, k); g.drawImage(c, -110, -110); g.restore();
  }
  // Cara de luz vermelha numa tela de 100 x 80 centrada em 0,0. humor: 'rindo' | 'bravo' | 'zonzo'
  rosto(g, boca, humor) {
    const t = this.T, pisca = (t * 0.37 % 1) < 0.035 ? 0.12 : 1; g.lineCap = g.lineJoin = 'round';
    for (const [cor, m, a] of [['#ff2a1c', 5.5, 0.32], ['#ff5a45', 0, 1]]) {
      g.strokeStyle = cor; g.globalAlpha = a;
      for (const l of [-1, 1]) {
        g.save(); g.translate(l * 21, -10); g.scale(1, pisca); g.lineWidth = 2.7 + m; this.espiral(g, 11.5, humor === 'zonzo' ? 3.2 : 2.4, t * (humor === 'zonzo' ? 9 : 3.4) * l); g.restore();
        const s = humor === 'zonzo' ? Math.sin(t * 9 + l) * 5 : humor === 'rindo' ? -4 - 3 * boca : 0; g.lineWidth = 3.6 + m; g.beginPath(); g.moveTo(l * 37, -29 + s); g.lineTo(l * 9, -21 + s * 0.6 + (humor === 'zonzo' ? 0 : 2)); g.stroke();
      }
      const w = humor === 'rindo' ? 29 : 25, b = Math.round((3 + 21 * boca) * 2) / 2; g.lineWidth = 2.8 + m;
      if (humor === 'zonzo' || (humor === 'bravo' && boca < 0.08)) { g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(-w + i * w / 4, 21 + (i % 2 ? -5 : 4) + Math.sin(t * 20 + i)); g.stroke(); }
      else {   // sorriso de dentes que abre e fecha
        const c = humor === 'rindo' ? 8 : -5, p = this.caminho('boca' + humor + b, (q) => { q.moveTo(-w, 14); q.quadraticCurveTo(0, 14 + c, w, 14); q.quadraticCurveTo(w * 0.72, 16 + b + c, 0, 16 + b + c * 0.9); q.quadraticCurveTo(-w * 0.72, 16 + b + c, -w, 14); q.closePath(); });
        if (!m) { g.fillStyle = '#5a0a08'; g.fill(p); g.save(); g.clip(p); g.fillStyle = '#ffd9cf'; for (let i = -4; i < 4; i++) { g.fillRect(i * w / 4 + 0.7, 8, w / 4 - 1.4, 9 + c * 0.6); g.fillRect(i * w / 4 + 0.7, 13 + b + c * 0.5, w / 4 - 1.4, 12); } g.restore(); }
        g.stroke(p);
      }
    }
    g.globalAlpha = 1;
  }
  // A tela da TV na figura da nave (quadrilatero em pixels da figura) recebe a cara animada.
  rostoNaNave(ctx, k, x0, y0, humor) {
    ctx.save(); ctx.translate(x0, y0); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(349, 130); ctx.lineTo(474, 121); ctx.lineTo(480, 240); ctx.lineTo(354, 252); ctx.closePath(); ctx.fillStyle = '#191417'; ctx.fill();
    ctx.translate(414, 186); ctx.transform(1.22, -0.09, 0.05, 1.42, 0, 0); this.rosto(ctx, this.boca('vortex'), humor); ctx.restore();
  }
  // Boneco articulado: corpo, cabeca com a cara, bracos com ombro e cotovelo. (x, y) = base do pescoco.
  // o = { rindo 0..1, bracos: [ombroE, cotoveloE, ombroD, cotoveloD] em radianos, inclina, humor }
  vortex(g, x, y, esc, o) {
    const im = (n) => imagem(A + 'vortex-' + n + '.webp'), t = this.T, b = this.boca('vortex'), ri = o.rindo || 0, P = ['cabeca', 'corpo', 'braco', 'antebraco'].map(im); if (P.some((q) => !q.pronta)) return;
    const pulo = ri * Math.abs(Math.sin(t * 13)) * 9, resp = Math.sin(t * 2.1) * 2;
    g.save(); g.translate(x, y - pulo * 0.6 - resp); g.scale(esc, esc); g.rotate((o.inclina || 0) * 0.35);
    g.save(); g.scale(1 + 0.006 * Math.sin(t * 2.1), 1); g.drawImage(P[1].img, -192, -20); g.restore();
    for (const l of [0, 1]) {   // os dois bracos sao a mesma arte, um espelhado
      const [a1, a2] = [o.bracos[l * 2], o.bracos[l * 2 + 1]];
      g.save(); if (l) g.scale(-1, 1); g.translate(-131, 95); g.rotate(a1 + ri * Math.sin(t * 26 + l) * 0.03);
      g.drawImage(P[2].img, 330 - 467, 335 - 400); g.translate(323 - 467, 483 - 400); g.rotate(a2 + Math.sin(t * 3 + l * 2) * 0.03); g.drawImage(P[3].img, 40 - 323, 330 - 483); if (!l && o.vassoura !== undefined) this.vassouraNaMao(g, a1 + a2, o.vassoura); g.restore();
    }
    g.translate(0, 8 - pulo * 0.5); g.rotate((o.inclina || 0) + Math.sin(t * 1.9) * 0.025 + ri * Math.sin(t * 13) * 0.035); g.translate(0, -b * 5);
    g.drawImage(P[0].img, -172, -335);
    g.save(); g.beginPath(); g.roundRect(-103, -197, 206, 152, 20); g.fillStyle = 'rgba(60,4,4,0.35)'; g.fill(); g.translate(0, -121); g.scale(1.75, 1.75); this.rosto(g, b, o.humor || (ri > 0.3 ? 'rindo' : 'bravo')); g.restore();
    g.globalCompositeOperation = 'lighter'; this.clarao(g, 'antena', [[0, 'rgba(255,90,60,1)'], [1, 'rgba(255,60,40,0)']], 65, -307, 42, 0.35 + 0.35 * Math.sin(t * 8));
    g.restore();
  }
  // Robo de olhos vermelhos numa pintura: (x, y) = pes, h = altura em pixels.
  roboPintura(g, tipo, x, y, h, dir, pulo, incl) {
    const im = imagem(A + 'robo-' + tipo + '-mau.webp'); if (!im.pronta) return; const w = h * im.img.width / im.img.height;
    g.fillStyle = 'rgba(12,6,10,0.38)'; g.beginPath(); g.ellipse(x, y, w * 0.4 * (1 - pulo / h), h * 0.055, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y - pulo); g.rotate(incl); g.scale(dir, 1); g.drawImage(im.img, -w / 2, -h, w, h); g.restore();
  }

  // ------------------------------------------------------------ viagem pelo mapa
  // O tanque do palco anda DE VERDADE (motor, rodas, suspensao e freio) e o quanto ele andou, em metros, e o quanto
  // avanca na estrada da pintura. o = { rota, dur (segundos), zoom, zoomFim, nave (segundo em que ela passa), dx, extra }
  iniciarViagem(o) {
    const X = this.rot.palco; this.limparPista(X - 14, X + 60); this.colocar(this.p.tanque, X - 8); this.nave = null; this.aurora = null; this.comTanque = true;
    this.prepararVia(o);
  }
  // v0.43.0: o veículo do jogador em 3D (src/game/viagem.js). Sem a folha dele, vale o tanque de lado, como antes.
  veiculoNaVia(o) {
    const id = this.p.tanque.ficha.id; if (!viagemPronta(id)) return null;
    const n = new Viagem(this.partida, { rota: o.rota, id, dur: o.dur, leve: this.leve, calmo: this.calmo });
    n.aoPisar = () => { if (this.estado === 'tocando') this.r.sons.tocar(n.f.somDoPe || this.p.tanque.ficha.sons.passos); };
    return n;
  }
  prepararVia(o) {
    const R = this.p.f.mapaFases.estradas[o.rota], q = R.pontos, L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const X = this.rot.palco, v = this.p.tanque;
    const vi = this.via = { ...o, R, L, total: L[L.length - 1], s: 0, xAnt: X - 8, lado: 1, po: [], marcas: [], tPo: 0, tNave: 0, pt: null };
    vi.pt = this.naVia(0); vi.n = null; vi.lado = vi.pt.dir; const e = this.escMapa(vi.pt.y); vi.olho = { x: vi.pt.x + 40, y: vi.pt.y - 60 }; vi.drone = { x: vi.pt.x - 3 * e, y: vi.pt.y - 4 * e, a: 0 }; vi.aurora = { x: vi.pt.x + 3 * e, y: vi.pt.y - 4.6 * e };
    // metros que o caminho tem, para sair e chegar na hora certa
    // tabela: quantos metros o tanque já andou em cada 2 pixels de estrada (a posição sai dela, igual em qualquer passo)
    vi.nova = this.veiculoNaVia(o); if (vi.nova) { const n = vi.nova; vi.pt = n; vi.lado = n.dir; vi.olho = { x: n.x + 40 * n.dir, y: n.y - 60 }; const sobe = n.tita ? 1.5 : 0; vi.drone = { x: n.x - 3 * n.e * n.dir, y: n.y - (4 + sobe) * n.e, a: 0 }; vi.aurora = { x: n.x + 3 * n.e * n.dir, y: n.y - (4.6 + sobe) * n.e }; }
    let m = 0; const tab = vi.tab = [0]; for (let d = 0; d < vi.total; d += 2) tab.push(m += 2 / this.pxPorMetro(this.naVia(d + 1)));
    // tanque mais lento que a viagem pede (Robô Titã): cada metro dele vale mais estrada, para chegar antes do título
    const mt = v.ficha.motor, cabe = 0.9 * mt.velocidade * v.ficha.rodas.raio * (o.dur - 1.3); vi.passada = Math.max(1, m / cabe); vi.metros = m / vi.passada; vi.metrosAndados = 0; vi.it = 0;
  }
  pxPorMetro(pt) { return this.escMapa(pt.y) * (pt.tras ? 3.4 : 1); }
  escMapa(y) { return escalaMapa(y) * (this.via.R.escala || 1); }
  naVia(s) {
    const { R, L } = this.via, q = R.pontos; let i = 1; while (i < q.length - 1 && L[i] < s) i++;
    const a = q[i - 1], b = q[i], k = lim((s - L[i - 1]) / (L[i] - L[i - 1]), 0, 1), h = (j) => { const c = q[Math.max(0, j - 1)], d = q[Math.min(q.length - 1, j + 1)]; return [d[0] - c[0], d[1] - c[1]]; }, u = h(i - 1), w = h(i), tx = mist(u[0], w[0], k), ty = mist(u[1], w[1], k);
    const tr = R.tras && i >= R.tras[0] && i <= R.tras[1];
    return { x: mist(a[0], b[0], k), y: mist(a[1], b[1], k), dir: b[0] - a[0] >= -14 ? 1 : -1, ang: lim(Math.atan2(ty, Math.abs(tx) + 30), -0.55, 0.55), tras: tr, alto: tr ? Math.sin(Math.PI * lim((s - L[R.tras[0] - 1]) / (L[R.tras[1]] - L[R.tras[0] - 1]), 0, 1)) : 0 };
  }
  // Reserva: o tanque do palco, de lado, escorregando pela estrada.
  andarDeLado(dt, t, vi, v) {
    const e0 = this.escMapa(vi.pt.y);
    // velocidade: arranca, cruza e freia no fim
    const cruz = vi.metros / Math.max(1, vi.dur - 1.3), resta = vi.metros - vi.metrosAndados, quer = t < 0.35 ? 0 : Math.min(cruz, Math.max(1, Math.sqrt(Math.max(0, 2 * 4.2 * resta))));
    this.passoMundo(dt, vi.s >= vi.total || t < 0.35 ? 0 : lim((quer - v.vx) * 0.9 + quer * 0.09, -1, 1));
    const dx = Math.max(0, v.x - vi.xAnt); vi.xAnt = v.x; vi.metrosAndados += dx;
    const m = vi.metrosAndados * vi.passada, T = vi.tab; while (vi.it < T.length - 2 && T[vi.it + 1] <= m) vi.it++;
    vi.s = Math.min(vi.total, 2 * (vi.it + lim((m - T[vi.it]) / (T[vi.it + 1] - T[vi.it]), 0, 1)));
    const pt = vi.pt = this.naVia(vi.s), e = this.escMapa(pt.y), anda = lim(v.vx / 5, 0, 1); vi.lado += lim(pt.dir - vi.lado, -dt * 15, dt * 15);
    const ult = vi.marcas[vi.marcas.length - 1]; if (!ult || Math.hypot(ult[0] - pt.x, ult[1] - pt.y) > 3) vi.marcas.push([pt.x, pt.y, e, pt.tras || !ult || ult[4], pt.tras]);
    // poeira das esteiras e fumaca do escapamento: ficam onde nasceram
    vi.tPo -= dt * (0.25 + anda); if (vi.tPo < 0 && !(anda > 0.08 && !(pt.tras && pt.alto > 0.1))) vi.tPo = 0; else if (vi.tPo < 0) { vi.tPo += this.leve ? 0.16 : 0.08; const neve = pt.x > 850 && pt.x < 1200, asfalto = pt.x > 1290 || vi.R.noite; vi.po.push({ x: pt.x - pt.dir * e * (1.7 + Math.random()), y: pt.y - Math.random() * 2, vx: -pt.dir * (6 + 12 * Math.random()), vy: -7 - 12 * Math.random(), r: e * (0.16 + 0.2 * Math.random()), t: 0, d: 0.8 + Math.random() * 0.6, cor: asfalto ? '#a9a49c' : neve ? '#ffffff' : '#dcbf92', a: 0.5 }); }
  }
  passoViagem(dt, t) {
    const vi = this.via, v = this.p.tanque, n3 = vi.nova; this.viajou = true;
    if (n3) { n3.passo(dt); vi.s = n3.s; vi.lado += lim(n3.dir - vi.lado, -dt * 15, dt * 15); } else this.andarDeLado(dt, t, vi, v);
    const pt = vi.pt, e = n3 ? n3.e : this.escMapa(pt.y), anda = lim((n3 ? n3.v : v.vx) / (n3 ? 3 : 5), 0, 1);
    const n = vi.nave === undefined ? -1 : (t - vi.nave) / 3.1; vi.n = n > 0 && n < 1 ? n : null; vi.t = t;
    if (vi.n !== null) for (vi.tNave += dt * 30 * this.fator; vi.tNave >= 1; vi.tNave--) { const q = this.naveNoMapa(); vi.po.push({ x: q.x - q.w * 0.42, y: q.y + q.w * 0.12, vx: -20, vy: -6, r: q.w * 0.05, t: 0, d: 1.1, cor: '#6f655f', a: 0.6 }); }
    for (const q of vi.po) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 1.5 * dt; q.vy *= 1 - 0.9 * dt; } vi.po = vi.po.filter((q) => q.t < q.d);
    // drone e Aurora acompanham o tempo todo (no trecho escondido, voam por cima do morro)
    const seg = (o, x, y, k) => { const ax = o.x; o.x += (x - o.x) * passo30(k / 30, dt); o.y += (y - o.y) * passo30(k / 30, dt); o.v = (o.x - ax) / Math.max(dt, 1e-3); };
    const sobe = pt.alto * 62 + (n3 && n3.tita ? e * 1.5 : 0), g = t * 1.6; seg(vi.drone, pt.x - pt.dir * e * 2.6, pt.y - e * 4.3 - sobe + Math.sin(t * 2.6) * 3, 5); seg(vi.aurora, pt.x + pt.dir * e * 2.3 + Math.cos(g) * e * 0.8, pt.y - e * 4.9 - sobe * 1.05 + Math.sin(g * 1.3) * e * 0.5, 4);
    seg(vi.olho, pt.x + (vi.dx || 0) * suave((t - vi.dur + 1) / 1.6) + pt.dir * 45 * anda, pt.y - 80 - sobe * 0.4, 2.6);
  }
  // O pedaço da pintura que a câmera mostra agora, em pixels da pintura (as mesmas contas de Filme.pintura).
  janela() {
    const vi = this.via, zoom = mist(vi.zoom, vi.zoomFim, suave(vi.t / vi.dur)), vw = 1920 / zoom, vh = 1080 / zoom;
    return { zoom, vw, vh, x: lim(vi.olho.x, vw / 2, (vi.R.largura || 1920) - vw / 2) - vw / 2, y: lim(vi.olho.y, vh / 2, 1080 - vh / 2) - vh / 2 };
  }
  // A nave entra por um lado da tela, passa por cima e sai pelo outro, ficando menor (vai embora). w = largura.
  naveNoMapa() {
    const j = this.janela(), n = this.via.n, pos = (u) => [j.x + j.vw * (-0.12 + 1.32 * u), j.y + j.vh * (0.42 - 0.30 * u + 0.05 * Math.sin(u * 11))], [x, y] = pos(n), [x2, y2] = pos(n + 0.02);
    return { x, y, ang: lim(Math.atan2(y2 - y, x2 - x), -0.5, 0.4) + Math.sin(this.T * 9) * 0.03, w: j.vw * mist(0.2, 0.12, n) };
  }
  desenharViagem(ctx, t) {
    const vi = this.via, pt = vi.pt, v = this.p.tanque, e = vi.nova ? vi.nova.e : this.escMapa(pt.y), MAPA = vi.R.pintura || MAPA1, LG = vi.R.largura || 1920, noite = vi.R.noite, c = { zoom: this.janela().zoom, x: vi.olho.x / LG, y: vi.olho.y / 1080 };
    this.pintura(ctx, MAPA, c, c, 0, t, (g) => {
      if (noite) this.noiteNoMapa(g, t); else {
      this.brilhos(g, t, 1450, 1690, 575, 700, 14, '#ffffff'); this.gaivotas(g, t, [[1450, 330, 14, 11, 0], [1500, 350, 14, 8, 1.5], [420, 170, 12, 11, 2], [470, 190, 12, 8, 3]]);
      for (let i = 0; i < 6; i++) { const f = (t * 0.2 + i / 6) % 1; g.globalAlpha = 0.5 * Math.sin(Math.PI * f); g.fillStyle = '#e9e4de'; g.beginPath(); g.arc(1258 + f * 26 + Math.sin(f * 6) * 5, 436 - f * 60, 4 + 11 * f, 0, 7); g.fill(); } g.globalAlpha = 1; }
      if (vi.extra) vi.extra(g, t);
      const po = (frente) => { for (const q of vi.po) if ((q.y > pt.y - 3) === frente) { const k = q.t / q.d; g.globalAlpha = q.a * (1 - k); g.fillStyle = q.cor; g.beginPath(); g.arc(q.x, q.y, q.r * (1 + 2.2 * k), 0, 7); g.fill(); } g.globalAlpha = 1; };
      if (vi.nova) { vi.nova.desenhar(g); po(false); po(true); } else {
      // marcas das esteiras no caminho
      g.strokeStyle = 'rgba(70,45,30,0.22)'; g.lineCap = 'butt'; g.setLineDash([2.2, 2]); for (const d of [-0.05, 0.22]) { g.lineWidth = 2.6; g.beginPath(); vi.marcas.forEach(([x, y, z, corta]) => (!corta ? g.lineTo(x, y + d * z) : g.moveTo(x, y + d * z))); g.stroke(); } g.setLineDash([]);
      po(false);
      // o tanque do palco, com a inclinacao da estrada e o balanco da suspensao
      const incl = Math.atan2(this.altura(v.x + 1.4) - this.altura(v.x - 1.4), 2.8), L = Math.abs(vi.lado) < 0.42 ? 0.42 * Math.sign(vi.lado || 1) : vi.lado;
      g.fillStyle = 'rgba(30,18,10,0.38)'; g.beginPath(); g.ellipse(pt.x, pt.y + 1, e * 2.3 * (0.5 + 0.5 * Math.abs(L)), e * 0.34, pt.ang * pt.dir * 0.4, 0, 7); g.fill();
      g.save(); g.translate(pt.x, pt.y + 1); g.scale(e * L, -e); g.rotate(-pt.ang * 0.45 - incl); g.translate(-v.x, -this.altura(v.x)); v.desenhar(g, this.p.tempo, null); g.restore();
      po(true);
      if (vi.R.oculta && pt.tras) { g.drawImage(this.telaOculta(MAPA), vi.R.caixa[0], vi.R.caixa[1]); }
      }
      if (!this.p.tanque.voa) { const d = this.p.drone, D = vi.drone, x0 = d.x, y0 = d.y; g.save(); g.translate(D.x, D.y); g.rotate(lim(D.v / 260, -0.22, 0.22)); g.scale(e * 1.05 * (vi.lado < 0 ? -1 : 1), -e * 1.05); d.x = d.y = 0; d.desenhar(g, this.p.tempo); d.x = x0; d.y = y0; g.restore(); }
      g.save(); g.translate(vi.aurora.x, vi.aurora.y); g.scale(e, -e); this.desenharAurora(g, { x: 0, y: 0, esc: 0.95, incl: -lim(vi.aurora.v / 260, -0.25, 0.25) }); g.restore();
      if (vi.n !== null) {
        const { x, y, ang, w } = this.naveNoMapa(), im = imagem(A + 'vortex-nave.webp');
        if (im.pronta) { g.save(); g.translate(x, y); g.rotate(ang); const h = w * im.img.height / im.img.width; g.drawImage(im.img, -w / 2, -h * 0.55, w, h); this.rostoNaNave(g, w / 766, -w / 2, -h * 0.55, 'zonzo'); g.restore(); }
      }
    });
  }
  // As árvores e o morro da frente, já recortados da pintura (cobrem o tanque no trecho escondido).
  telaOculta(url) {
    const [x0, y0, w, h] = this.via.R.caixa;
    return this.tela('oculta', w, h, (g) => { g.translate(-x0, -y0); g.beginPath(); for (const pol of this.via.R.oculta) pol.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.clip(); g.drawImage(this.telaPintura(url, imagem(url).img), 0, 0); });
  }
  // A segunda pintura à noite: estrelas piscando, luar no mar, luzes da orla e o bondinho.
  noiteNoMapa(g, t) {   // em px da pintura panorama-2 (1934 de largura desde a v0.51.0)
    for (let i = 0; i < 40 * this.fator; i++) { const a = (i * 0.6180339) % 1, b = (i * 0.7548776) % 1; this.estrelinha(g, 100 + a * 1800, 20 + b * 300, 3.4 * Math.max(0, Math.sin(t * (1.2 + a) + i * 2)) ** 3, '#ffffff'); }
    this.brilhos(g, t, 1520, 1660, 420, 560, 16, '#dfe9ff');
    g.globalCompositeOperation = 'lighter';
    this.clarao(g, 'lua', [[0, 'rgba(200,220,255,0.55)'], [1, 'rgba(160,190,255,0)']], 1590, 166, 150, 0.5 + 0.12 * Math.sin(t * 1.3));
    for (let i = 0; i < 11; i++) this.clarao(g, 'poste', [[0, 'rgba(255,205,120,0.9)'], [1, 'rgba(255,170,70,0)']], [865, 850, 948, 1077, 1292, 1544, 900, 980, 1090, 1210, 1330][i], [628, 726, 718, 778, 838, 878, 560, 536, 520, 526, 528][i], 34, 0.42 + 0.12 * Math.sin(t * 3 + i * 1.9));
    g.globalCompositeOperation = 'source-over';
  }

  // ------------------------------------------------------------ a Arara-robô (fase 5)
  // f.arara = { x, y (ombro, em metros), esc (metros por pixel da folha, 0.0145 = tamanho da luta), q: pose, sombra }
  desenharAraraNoMundo(ctx) {
    const a = this.arara, p = this.p; if (!a) return; p.camera.aplicar(ctx, p.tela.escala);
    if (a.sombra !== false) { const h = this.altura(a.x), k = lim(1 - (a.y - h) / 22, 0.1, 1); ctx.globalAlpha = 0.3 * k; ctx.fillStyle = '#05060f'; ctx.beginPath(); ctx.ellipse(a.x, h - 0.05, 4.4 * k, 0.32 * k, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.save(); ctx.translate(a.x, a.y); ctx.scale(a.esc * (a.dir || 1), -a.esc); desenharArara(ctx, a.q); ctx.restore(); p.tela.modoTela();
  }
  // penas de aço que se soltam: caem balançando e ficam no chão
  soltarPenas(x, y, n) { this.penas = this.penas || []; for (let i = 0; i < n; i++) { const a = this.rnd() * 6.28, v = 2 + this.rnd() * 7; this.penas.push({ x, y, vx: Math.cos(a) * v, vy: Math.abs(Math.sin(a)) * v + 2, a: this.rnd() * 6, f: this.rnd() * 6, w: 0.9 + this.rnd() * 0.9, cor: i % 3 ? '#3f7fbf' : '#e0a93a', chao: false }); } }
  passoPenas(dt) { for (const q of this.penas || []) { if (q.chao) continue; q.f += dt * 3.2; q.vx += (Math.cos(q.f) * 1.7 - q.vx) * passo30(1.6 / 30, dt); q.vy += (-1.5 - q.vy) * passo30(1.8 / 30, dt); q.x += q.vx * dt; q.y += q.vy * dt; q.a = Math.sin(q.f) * 0.8 + 0.3; const h = this.altura(q.x) - 0.1; if (q.y < h) { q.y = h; q.chao = true; q.a = 0.1 * Math.sin(q.f); } } }
  desenharPenas(ctx, chao) {
    if (!this.penas || !this.penas.length) return; const p = this.p; p.camera.aplicar(ctx, p.tela.escala); ctx.lineJoin = 'round';
    for (const q of this.penas) { if (q.chao !== chao) continue; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.beginPath(); ctx.moveTo(-q.w / 2, 0); ctx.quadraticCurveTo(-q.w * 0.1, 0.24, q.w / 2, 0.05); ctx.quadraticCurveTo(0, -0.18, -q.w / 2, 0); ctx.fillStyle = q.cor; ctx.fill(); ctx.strokeStyle = '#1d1a26'; ctx.lineWidth = 0.05; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-q.w / 2, 0); ctx.lineTo(q.w * 0.38, 0.03); ctx.lineWidth = 0.03; ctx.stroke(); ctx.restore(); }
    p.tela.modoTela();
  }
  // vassoura em pé na mão esquerda do Vórtex (a palma fica em -188, -68 do antebraço), com os dedos fechados no cabo
  vassouraNaMao(g, giro, ang) {
    g.save(); g.translate(-188, -68); g.rotate(ang - giro); this.vassoura(g, 0, 190, -Math.PI / 2, 420); g.lineWidth = 3; g.strokeStyle = '#1d1a22'; g.fillStyle = '#6a6674';
    for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-21, -30 + i * 15, 40 - i * 2, 14, 7); g.fill(); g.stroke(); } g.restore();
  }
  // Vassoura: (x, y) = ponta do cabo, ang = para onde a palha aponta, L = comprimento. Serve no mundo e nas pinturas.
  vassoura(g, x, y, ang, L) {
    g.save(); g.translate(x, y); g.rotate(ang); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [c, w] of [['#2a1a14', 0.075], ['#a9743f', 0.045]]) { g.strokeStyle = c; g.lineWidth = w * L; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 0.72, 0); g.stroke(); }
    g.beginPath(); g.moveTo(L * 0.70, -L * 0.055); g.lineTo(L * 0.78, -L * 0.07); g.lineTo(L * 1.02, -L * 0.16); g.lineTo(L * 1.0, L * 0.15); g.lineTo(L * 0.78, L * 0.07); g.lineTo(L * 0.70, L * 0.055); g.closePath(); g.fillStyle = '#e2b84e'; g.fill(); g.strokeStyle = '#2a1a14'; g.lineWidth = 0.022 * L; g.stroke();
    g.lineWidth = 0.012 * L; g.strokeStyle = '#8a6420'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(L * 0.8, i * L * 0.025); g.lineTo(L * 0.985, i * L * 0.055); g.stroke(); }
    g.strokeStyle = '#b8402f'; g.lineWidth = 0.03 * L; g.beginPath(); g.moveTo(L * 0.775, -L * 0.062); g.lineTo(L * 0.775, L * 0.062); g.stroke(); g.restore();
  }
}

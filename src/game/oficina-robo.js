// ============================================================================
// OFICINA DO ROBÔ (v0.42.0, em 3D): o robô do jogador no hangar. Partes, peças, preços e cores: data/robo.js.
//   Esquerda e direita trocam a peça já vestida; cima e baixo (ou tocar nele) escolhem a parte; Y muda a cor; A compra;
//   X = visual surpresa; LB ou RB = ver no tanque; analógico direito ou arrastar gira; B volta.
// Peça não comprada é só prova: ao mudar de parte ou sair, volta a última que é do jogador. O que é dele fica salvo na hora.
// O boneco vivo é src/game/robo-vivo.js (WebGL só com esta tela aberta). Sem ele, 8 fotos (mandarFazer, 'voltas') ou, se nem
// isso der, as fotos do robô de sempre.
// ============================================================================
import { formatar } from '../engine/matematica.js';
import { diamante } from '../engine/desenho.js';
import { comPecasAvulsas } from '../engine/arte-veiculo.js';
import { chaveVisual, visualPadrao, usarVisual, pedirFiguras, mandarFazer, fotosPadrao, pintarCorpo, pintarRobo, roboPronto, CAIXA_CORPO } from '../engine/robo.js';
import { soltarFigura } from '../engine/robo-obra.js';
import { tocarRobo, musicaRobo } from '../engine/audio/sons-robo.js';
import { RoboVivo, DURA_FESTA } from './robo-vivo.js';
import { veiculoParado } from './figuras.js';
import { montar } from './equipar.js';

const W = 1920, H = 1080, ESCURO = '#2a1c14', OURO = '#ffc93c', CREME = '#fff6e0', LADO = H * 1.1, CY = H * 0.47, TAU = Math.PI * 2;
const TANQUES = ['tatu', 'lebre', 'jabuti'], CONFETE = ['#ffc93c', '#e8493a', '#3f86dc', '#74bf4c', '#f27fb8', '#5cf0ff'];
// v0.52.0: o que o robô faz e diz com cada escolha: [gestos sorteados, falas sorteadas]
const REAGE = { cabeca: [['uau', 'joia', 'pensa'], ['amou', 'gostou', 'pensa']], olho: [['pensa', 'joia'], ['gostou', 'ri']], pad: [['olhaBraco', 'forca', 'olhaBraco'], ['amou', 'gostou']], ades: [['peito', 'joia'], ['gostou', 'ri']], costas: [['costas'], ['pensa', 'gostou']], cor: [['olhaBraco', 'joia', 'forca'], ['gostou', 'ri', 'amou']] };
const DURA_GESTO = 1.7, DANCA = 33.1, SOZINHO = 14;   // segundos: um gesto; a dança inteira (4 voltas); parado até dançar sozinho
const entre = (v, a, b) => Math.max(a, Math.min(b, v)), sorteia = (l) => l[Math.random() * l.length | 0];
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });

export class OficinaRobo {
  constructor() { this.vivo = new RoboVivo(); this.aberta = false; this.zonas = []; this.confete = []; this.tanques = new Map(); this.fotos = null; }

  // ------------------------------------------------------------ dados
  get P() { return this.F.partes[this.ordem[this.n]]; }
  get inteiro() { return !this.P.item; }   // ver o robô todo: nada para trocar, só girar
  get lista() { return this.F.opcoes[this.P.item] || []; }
  get lugarItem() { return Math.max(0, this.lista.findIndex((q) => q.id === this.prova[this.P.item])); }
  get item() { return this.inteiro ? { id: '', nome: this.P.nome, preco: 0, cores: null } : this.lista[this.lugarItem]; }
  // As cores da parte (olhos e pintura usam as listas próprias); null = sem cor para escolher.
  get cores() { const o = this.F.opcoes, i = this.P.item; return i === 'olho' ? o.luz.map((q) => q.cor) : i === 'pad' ? o.cor.map((q) => q.cor) : this.item.cores; }
  get corAgora() { const c = this.P.cor, v = this.prova[c]; return c === 'luz' || c === 'cor' ? this.F.opcoes[c].findIndex((q) => q.id === v) : v; }
  corDe(campo, i) { return campo === 'luz' || campo === 'cor' ? this.F.opcoes[campo][i].id : i; }
  tem(p, q = this.item, campo = this.P.item) { return !campo || p.progresso.temRobo(campo, q.id); }
  preco(p) { return this.tem(p) ? 0 : this.item.preco; }
  som(nome, v) { tocarRobo(this.p.sons.mixer, nome, v); }

  // ------------------------------------------------------------ abrir e fechar
  abrir(g, p) {
    this.F = p.f.robo; this.p = p; this.g = g; this.ordem = Object.keys(this.F.partes); this.n = 0;   // a primeira bolinha é o robô inteiro (v0.46.1)
    this.modo = 'oficina'; this.aberta = true;
    this.prova = { ...visualPadrao(), ...p.progresso.visualRobo };
    this.calmo = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.pedidos = {}; this.t = 0; this.giro = this.P.gira || 0; this.vg = 0; this.alvo = this.P.gira || 0; this.voltaInteira = false; this.puxando = false; this.rato = null; this.eixo = 'preso';
    this.cam = { y: this.P.y, d: this.P.d + 4 }; this.confete.length = 0; this.recado = null; this.treme = 0; this.seta = { d: 0, t: 1 }; this.base = null; this.al = 0; this.tq = Math.max(0, TANQUES.indexOf(g.idPagina(p)));
    this.olhada = { t: 1.6, ate: 0, a: 0 }; this.proxPisca = 2; this.qual = this.qual ?? -1;
    this.e = { t: 0, visual: this.prova, feliz: 0, pulo: 0, pisca: 0, aceno: 1.6, balanca: 0, triste: 0, cosquinha: 0, festa: 0, qual: 0, pego: 0, pegoItem: '', dx: 0, dy: 0, vira: 0, inclina: 0, calmo: this.calmo, gesto: 0, qualGesto: '', danca: -1 };
    this.fala = null; this.quieto = 0; this.dancou = false; this.dizer('oi', 0.5);
    this.antes = this.retrato(p); this.veu = 0; this.vivo.caiu = false; this.vivo.nitido(); this.quadroAntes = 0; this.vivo.trazer(this.prova, LADO * p.tela.escala);
    this.ligar(p);
    g.modo = 'robo'; p.guia.atual = null; p.sons.interface('menuConfirmar');
  }
  retrato(p) { const de = p.tela.ctx.canvas, c = canvas(de.width, de.height); c.getContext('2d').drawImage(de, 0, 0); return c; }
  // Volta para a página de onde veio. A foto da tela some por cima dela, aos poucos (veuSaida).
  fechar(g, p) { this.saida = { c: this.retrato(p), t: 0 }; this.soltar(); g.modo = 'pagina'; p.sons.interface('menuVoltar'); }
  // Larga o WebGL e as imagens. O resto do jogo passa a usar o robô que ficou salvo.
  soltar() {
    if (!this.aberta) return;
    this.pararDanca(); this.aberta = false; this.antes = this.fundoPronto = null; this.tanques.clear(); this.confete.length = 0; this.zonas = [];
    this.vivo.soltar(); this.largarFotos();
    usarVisual(this.p.progresso.visualRobo); pedirFiguras(true);
  }
  largarFotos() { const f = this.fotos; this.fotos = null; if (f) { if (f.obra) f.obra.parar(); if (f.f && !f.padrao) soltarFigura(f.f); } }
  veuSaida(ctx) {
    const s = this.saida;
    if (!s) return;
    ctx.globalAlpha = Math.max(0, 1 - s.t / 0.3); ctx.drawImage(s.c, 0, 0, W, H); ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------ mouse e dedo
  // Arrastar gira. O clique e o toque curto chegam por g.oficina.mouse, como no resto da garagem.
  ligar(p) {
    if (this.ligado) return;
    this.ligado = true;
    const tela = p.tela.ctx.canvas, x = (e) => { const r = tela.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
    let de = null;
    const vale = (e) => this.aberta && e.pointerType === 'mouse';
    tela.addEventListener('pointerdown', (e) => { if (vale(e)) { de = x(e); this.arrastou = false; } });
    tela.addEventListener('pointermove', (e) => {
      if (de === null || !vale(e)) return;
      const q = x(e);
      if (this.puxando || Math.abs(q - de) > 12) { this.puxar(q - de); de = q; }
    });
    addEventListener('pointerup', () => { if (de !== null) this.largar(); de = null; });
  }
  puxar(dx) { if (!this.aberta || this.modo !== 'oficina') return; this.puxando = this.arrastou = true; this.giro += dx * 0.0052; this.vg = dx * 0.2; this.alvo = null; this.voltaInteira = false; }
  largar() { this.puxando = false; }
  // Que parte do corpo está neste ponto? (posição na ordem, ou null)
  parteEm(x, y) {
    const px = this.px(), h = this.cam.y - (y - CY) / px, frente = Math.cos(this.giro), i = (id) => this.ordem.indexOf(id);
    if (Math.abs(x - W / 2) > LADO / 2 || h < -0.2) return null;
    return h > 5.4 ? i('cabeca') : h > 3.3 ? i(frente > 0 ? 'olhos' : 'cabeca') : h > 1.9 && h <= 3.2 ? i(frente < -0.2 ? 'costas' : 'adesivo') : i('pintura');
  }
  lerMouse() {
    const m = this.g.oficina.pegarMouse(this.p);
    if (!m) return;
    if (!m.toque) this.rato = m;
    if (!m.clique) return;
    if (this.arrastou && !m.toque) { this.arrastou = false; return; }
    const z = this.zonas.find((q) => m.x >= q.x && m.x <= q.x + q.w && m.y >= q.y && m.y <= q.y + q.h);
    if (z) { if (!m.toque) z.fazer(); return; }
    if (this.modo !== 'oficina') return;
    const q = this.parteEm(m.x, m.y);
    if (q === null) return;
    if (this.inteiro) this.dancar(); else if (q !== this.n) this.parte(q); else { this.e.cosquinha = 0.7; this.e.feliz = 0.9; this.som('cutuca'); }
  }

  // ------------------------------------------------------------ comandos
  atualizar(g, p, dt, ap) {
    this.andar(dt);
    // qualquer botão conta como movimento; dançando, tudo menos girar para a dança
    const mexeu = ['sair', 'habilidadeRb', 'habilidadeLb', 'menuEsquerda', 'menuDireita', 'menuCima', 'menuBaixo', 'confirmar', 'especial', 'turbo'].some(ap);
    if (mexeu) { this.quieto = 0; if (this.e.danca >= 0 && !ap('confirmar')) this.pararDanca(); }
    this.lerMouse();
    if (!this.aberta) return;
    if (this.puxando) this.quieto = 0;
    const an = this.empurrao(p), of = this.modo === 'oficina';
    if (an) { this.quieto = 0; this.pararDanca(); }
    if (ap('sair')) { if (of) this.fechar(g, p); else this.vista(); return; }
    if (ap('habilidadeRb') || ap('habilidadeLb')) { this.vista(); return; }
    if (ap('menuEsquerda') || an === 'esquerda') this.lado(-1);
    else if (ap('menuDireita') || an === 'direita') this.lado(1);
    else if (ap('menuCima') || an === 'cima') { if (of) this.parte(this.n - 1); }
    else if (ap('menuBaixo') || an === 'baixo') { if (of) this.parte(this.n + 1); }
    else if (ap('confirmar')) { if (of) this.comprar(); }
    else if (ap('especial')) { if (of) this.pintar(); }
    else if (ap('turbo')) this.surpresa();
    const r = of && p.entrada.girar();
    if (r) { this.quieto = 0; this.vg = r * 4.2; this.alvo = null; this.voltaInteira = false; }
  }
  empurrao(p) {
    const v = p.entrada.analogico(), m = Math.max(Math.abs(v.x), Math.abs(v.y));
    if (this.eixo) { if (m < 0.35) this.eixo = null; return null; }
    if (m < 0.6) return null;
    return (this.eixo = Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'direita' : 'esquerda') : v.y > 0 ? 'baixo' : 'cima');
  }
  // Mostra a prova no robô e guarda no progresso o que já é do jogador.
  aplicar(forte) {
    this.vivo.vestir(this.prova); this.e.visual = this.prova; this.recado = null;
    if (forte) { this.e.pulo = this.calmo ? 0 : 1; this.e.feliz = 0.9; }
    this.p.progresso.vestirRobo(this.prova);
  }
  lado(d) {
    this.seta = { d, t: 0 };
    if (this.modo === 'tanque') { this.tq = (this.tq + d + TANQUES.length) % TANQUES.length; this.olhada.t = this.t + 1.6; this.som('parte'); return; }
    if (this.inteiro) { this.alvo = (this.alvo ?? this.giro) + d * TAU / 8; this.voltaInteira = true; this.som('parte'); return; }
    const P = this.P, l = this.lista, q = l[(this.lugarItem + d + l.length) % l.length];
    this.prova = { ...this.prova, [P.item]: q.id };
    if (P.cor !== 'luz' && P.cor !== 'cor') this.prova[P.cor] = 0;
    this.som(P.item, d); this.aplicar(true);
    this.reagir(P.item);
    this.e.pego = 1; this.e.pegoItem = P.item; this.e.balanca = this.calmo ? 0 : P.item === 'costas' || P.item === 'pad' ? 0.8 : 0.3;
  }
  pintar(i) {
    const c = this.cores;
    if (!c) return;
    const q = i === undefined ? (this.corAgora + 1) % c.length : i;
    this.prova = { ...this.prova, [this.P.cor]: this.corDe(this.P.cor, q) };
    this.som('cor', q); this.reagir('cor'); this.aplicar(false); this.e.feliz = 0.45; this.e.balanca = this.calmo ? 0 : 0.5;
  }
  // Muda de parte: o que estava só de prova nesta volta para o que é do jogador.
  parte(i) {
    if (!this.tem(this.p)) { const V = this.p.progresso.visualRobo, P = this.P; this.prova = { ...this.prova, [P.item]: V[P.item], [P.cor]: V[P.cor] }; this.aplicar(false); }
    this.recado = null; this.n = (i + this.ordem.length) % this.ordem.length;
    this.som('parte'); this.alvo = this.P.gira || 0; this.voltaInteira = false;
  }
  // ------------------------------------------------------------ gestos, falas e dança (v0.52.0)
  dizer(humor, espera = 0.32) { this.fala = { humor, t: espera }; }
  reagir(item) {
    const r = REAGE[item]; if (!r) return;
    const l = r[0].filter((q) => q !== this.e.qualGesto); this.e.qualGesto = sorteia(l.length ? l : r[0]);
    this.e.gesto = this.calmo ? 0 : 1; this.dizer(sorteia(r[1]));
  }
  dancar() {
    if (this.e.danca >= 0) { this.pararDanca(); return; }
    if (this.modo !== 'oficina' || !this.vivo.pronto) { this.e.cosquinha = 0.7; this.som('cutuca'); return; }
    this.musica = musicaRobo(this.p.sons.mixer); this.relogio = { t: 0, parado: 0 }; this.e.danca = 0;
    if (this.musica) this.p.sons.mixer.abafarMusica(0, 0.15);   // a música do menu espera
    addEventListener('blur', this.saiu); addEventListener('pagehide', this.saiu); document.addEventListener('visibilitychange', this.saiu);
    this.e.feliz = 99; this.alvo = 0; this.voltaInteira = false; this.fala = null; this.quieto = 0;
  }
  saiu = () => this.pararDanca();   // perdeu o foco ou trocou de aba: para na hora
  pararDanca() {
    if (this.musica) { this.musica.parar(); this.p.sons.mixer.abafarMusica(1, 0.8); }
    removeEventListener('blur', this.saiu); removeEventListener('pagehide', this.saiu); document.removeEventListener('visibilitychange', this.saiu);
    this.musica = null; if (this.e && this.e.danca >= 0) { this.e.danca = -1; this.e.feliz = 0.6; }
  }
  // Passo da dança: pelo relógio do som. Som parado há meio segundo (ou desligado): pelo relógio do jogo.
  andarDanca(dt) {
    const e = this.e, r = this.relogio, s = this.musica && this.musica.inicio();
    if (this.musica && s > r.t) { e.danca = r.t = s; r.parado = 0; } else if (!this.musica || (r.parado += dt) > 0.5) e.danca += dt;
    if (e.danca > DANCA || !this.vivo.pronto) this.pararDanca();
  }
  comprar() {
    if (this.inteiro) { this.dancar(); return; }
    const p = this.p, c = this.preco(p), q = this.item, saldo = this.g.saldo(p);
    if (!c) { this.e.feliz = 0.9; this.e.cosquinha = 0.4; this.som('cutuca'); return; }
    if (!p.progresso.comprarRobo(this.P.item, q.id)) { this.som('semgrana'); this.treme = this.calmo ? 0 : 1; this.e.triste = 1.5; this.recado = { s: formatar(p.f.textos.garagemFaltamAviso, { n: c - saldo }), t: 2.4 }; return; }
    this.g.comecarGasto(saldo, c);
    this.e.festa = 1; this.qual = (this.qual + 1) % 4; this.e.qual = this.calmo ? 3 : this.qual; this.som('festa', this.qual); this.aplicar(false); this.e.feliz = 2.3; this.alvo = 0; this.voltaInteira = false;
    if (!this.calmo) this.jogarConfete();
  }
  surpresa() {
    const o = this.F.opcoes, v = {};
    for (const id of this.ordem) {
      const { item, cor } = this.F.partes[id]; if (!item) continue; const q = sorteia(o[item]);
      v[item] = q.id; v[cor] = cor === 'luz' || cor === 'cor' ? sorteia(o[cor]).id : q.cores ? Math.random() * q.cores.length | 0 : 0;
    }
    this.prova = v; this.som('surpresa'); this.aplicar(true); this.e.feliz = 1.2;
    if (this.modo === 'oficina' && !this.calmo) { this.alvo = this.giro + TAU; this.voltaInteira = true; }
  }
  vista() { this.pararDanca(); this.modo = this.modo === 'oficina' ? 'tanque' : 'oficina'; this.puxando = false; this.som('parte'); this.olhada = { t: this.t + 1.6, ate: 0, a: 0 }; if (this.modo === 'oficina') { this.giro = 0; this.alvo = this.P.gira || 0; } }

  // ------------------------------------------------------------ relógio
  andar(dt) {
    const e = this.e, cai = (k, v) => { e[k] = Math.max(0, e[k] - dt * v); };
    this.t += dt; e.t = this.t; this.veu = Math.min(1, this.veu + dt / 0.35); if (this.veu >= 1) this.antes = null;
    cai('feliz', 1); cai('pulo', 2.3); cai('aceno', 1); cai('pego', 1.7); cai('balanca', 1); cai('triste', 1); cai('cosquinha', 1);
    if (e.festa > 0) { cai('festa', 1 / DURA_FESTA); if (!e.festa && this.modo === 'oficina') this.alvo = this.P.gira || 0; }
    cai('gesto', 1 / DURA_GESTO);
    if (this.fala && (this.fala.t -= dt) <= 0) { this.som('fala', this.fala.humor); this.fala = null; }
    if (e.danca >= 0) this.andarDanca(dt);
    else if ((this.quieto += dt) > SOZINHO && this.inteiro && this.modo === 'oficina' && !this.dancou && !this.calmo && this.vivo.pronto) { this.dancou = true; this.dancar(); }
    this.treme = Math.max(0, this.treme - dt * 3); this.seta.t = Math.min(1, this.seta.t + dt / 0.22);
    if (this.recado && (this.recado.t -= dt) <= 0) this.recado = null;
    this.proxPisca -= dt; if (this.proxPisca < 0) this.proxPisca = 2.2 + Math.random() * 3;
    e.pisca = this.proxPisca < 0.14 ? Math.sin(this.proxPisca / 0.14 * Math.PI) : 0;
    if (!this.puxando) {
      if (this.alvo !== null) {
        const d = this.voltaInteira ? this.alvo - this.giro : ((this.alvo - this.giro) % TAU + Math.PI * 3) % TAU - Math.PI;
        this.giro += d * (1 - Math.exp(-dt * 6));
        if (Math.abs(d) < 0.004) { this.alvo = null; this.voltaInteira = false; this.vg = 0; }
      } else { this.giro += this.vg * dt; this.vg *= Math.exp(-dt * 2.6); }
    }
    const Z = e.festa > 0 ? { y: 2.75, d: 31 } : this.P, k = this.calmo ? 1 : 1 - Math.exp(-dt * (e.festa > 0 ? 7 : 4.5));
    this.cam.y += (Z.y - this.cam.y) * k; this.cam.d += (Z.d - this.cam.d) * k;
    this.confete = this.confete.filter((q) => (q.t -= dt) > 0);
    for (const q of this.confete) { q.vy += H * 1.15 * dt; q.vx *= Math.exp(-dt * 1.6); q.vy *= Math.exp(-dt * 1.1); q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.w * dt; }
    if (this.vivo.pronto) this.al = Math.min(1, this.al + dt / 0.25);
  }
  jogarConfete() {
    for (let i = Math.round(90 * (this.p.particulas.densidade ?? 1)); i > 0; i--) {
      const a = Math.random() * TAU, v = 0.35 + Math.random() * 0.75;
      this.confete.push({ x: W / 2, y: H * 0.42, vx: Math.cos(a) * v * H * 0.75, vy: Math.sin(a) * v * H * 0.75 - H * 0.35, r: Math.random() * 7, w: (Math.random() - 0.5) * 12, c: CONFETE[i % 6], t: 1.7 + Math.random() * 0.9, s: 10 + Math.random() * 12, k: i % 3 });
    }
  }

  // ------------------------------------------------------------ desenho
  px() { return LADO / (2 * Math.tan(10 * Math.PI / 180) * this.cam.d); }   // px por unidade do boneco
  desenhar(ctx, g, p, telas) {
    const agora = performance.now();
    if (this.vivo.pronto && this.quadroAntes) this.vivo.ritmo(agora - this.quadroAntes);
    this.quadroAntes = agora; this.zonas = [];
    if (this.vivo.caiu) this.pedirFotos();
    if (this.modo === 'oficina') this.naOficina(ctx, p); else this.noTanque(ctx, p);
    this.rodape(ctx); this.pintarConfete(ctx);
    this.botoes(ctx, g, p, telas.ui);
    if (this.antes) { ctx.globalAlpha = 1 - this.veu; ctx.drawImage(this.antes, 0, 0, W, H); ctx.globalAlpha = 1; }
  }
  // O hangar, com o zoom da câmera, a sombra e a luz: pintado de novo só enquanto a câmera anda.
  fundo(ctx, p, z, esc, luz) {
    const im = this.g.imagemFundo(p), k = p.tela.escala, chave = [z.toFixed(3), esc, k, !!im].join(), f = this.fundoPronto;
    const pintar = (x) => {
      x.fillStyle = ESCURO; x.fillRect(0, 0, W, H);
      if (im) { const s = Math.max(W / im.width, H / im.height) * z, w = im.width * s, h = im.height * s; x.drawImage(im, (W - w) / 2, (H - h) * 0.62, w, h); }
      x.fillStyle = 'rgba(16,9,5,' + esc + ')'; x.fillRect(0, 0, W, H);
      if (luz) { const l = x.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H * 0.4, W * 0.45); l.addColorStop(0, 'rgba(255,214,140,.34)'); l.addColorStop(1, 'rgba(255,214,140,0)'); x.fillStyle = l; x.fillRect(0, 0, W, H); }
      const b = x.createLinearGradient(0, H * 0.66, 0, H); b.addColorStop(0, 'rgba(16,9,5,0)'); b.addColorStop(1, 'rgba(16,9,5,.78)'); x.fillStyle = b; x.fillRect(0, H * 0.66, W, H * 0.34);
    };
    if (f && f.chave === chave) { ctx.drawImage(f.c, 0, 0, W, H); return; }
    if (this.zAntes !== chave) { this.zAntes = chave; pintar(ctx); return; }   // a câmera ainda anda
    const c = f ? f.c : canvas(W * k, H * k), x = c.getContext('2d');
    x.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); x.imageSmoothingQuality = 'high'; pintar(x);
    this.fundoPronto = { c, chave }; ctx.drawImage(c, 0, 0, W, H);
  }
  naOficina(ctx, p) {
    const e = this.e, cam = this.cam, px = this.px(), cx = W / 2 + (this.treme ? Math.sin(this.treme * 30) * 12 * this.treme : 0), chao = CY + cam.y * px;
    this.fundo(ctx, p, 1.04 + 0.16 * (30 / cam.d - 1), 0.5, true);
    this.plataforma(ctx, cx, chao + 0.05 * px, px);
    const vis = Math.cos(this.giro), segue = !this.calmo && vis > 0.2 && !this.puxando && this.rato, mx = segue ? entre(this.rato.x / W * 2 - 1, -1, 1) : 0, my = segue ? entre(this.rato.y / H * 2 - 1, -1, 1) : 0;
    e.vira += (mx * 0.29 - e.vira) * 0.2; e.inclina += (entre(my * 0.16, -0.14, 0.16) - e.inclina) * 0.2; e.tomba = 0;
    e.dx += (mx * 0.63 - e.dx) * 0.3; e.dy += (my * 0.6 - e.dy) * 0.3;
    if (this.al < 1 || !this.vivo.pronto) this.foto(ctx, cx, chao, px);
    if (!this.vivo.pronto) return;
    const f = this.vivo.quadro(cam, this.giro, e, LADO * p.tela.escala, false);
    ctx.globalAlpha = this.al; ctx.drawImage(f, cx - LADO / 2, CY - LADO / 2, LADO, LADO); ctx.globalAlpha = 1;
  }
  // Sombra no pé da tela, por cima do robô: é onde ficam o nome, as cores e as dicas.
  rodape(ctx) {
    if (!this.sombra) { this.sombra = canvas(4, 256); const x = this.sombra.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(16,9,5,0)'); g.addColorStop(1, 'rgba(16,9,5,.85)'); x.fillStyle = g; x.fillRect(0, 0, 4, 256); }
    ctx.drawImage(this.sombra, 0, H * 0.8, W, H * 0.2);
  }
  plataforma(ctx, x, y, px) {
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = Math.max(3, 0.035 * px); ctx.strokeStyle = ESCURO;
    for (const [r, h, c] of [[2.25, 0.2, '#2b1f18'], [2.2, 0.14, '#77685a'], [2.2, 0, '#a4937c'], [1.85, 0, '#8a7a66']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, h * px, r * px, r * px * 0.2, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - this.giro; ctx.fillStyle = i % 2 ? '#f2b51d' : ESCURO; ctx.beginPath(); ctx.ellipse(Math.sin(a) * 2.02 * px, Math.cos(a) * 2.02 * px * 0.2, 0.12 * px, 0.035 * px, 0, 0, TAU); ctx.fill(); }
    const pulo = this.e.pulo; ctx.fillStyle = 'rgba(20,10,5,.4)'; ctx.beginPath(); ctx.ellipse(0, 0.02 * px, (1.15 - (pulo > 0 ? 0.3 * Math.sin((1 - pulo) * Math.PI) : 0)) * px, 0.2 * px, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // Sem o 3D: as 8 voltas do robô com este visual (ou, sem WebGL nenhum, do robô de sempre). Enquanto o 3D carrega: a foto de frente.
  foto(ctx, x, chao, px) {
    const C = CAIXA_CORPO, s = px / 100, f = this.fotos && this.fotos.f;
    if (!f && !roboPronto()) return;
    ctx.save(); ctx.translate(x, chao - (this.e.pulo > 0 ? Math.sin((1 - this.e.pulo) * Math.PI) * 0.34 * px : 0)); ctx.scale(s, s); ctx.imageSmoothingQuality = 'high';
    if (f) { const i = ((Math.round(this.giro / (TAU / 8)) % 8) + 8) % 8; ctx.drawImage(f.canvas, i % 4 * f.larg, (i >> 2) * f.alt, f.larg, f.alt, C.x, C.y, C.w, C.h); } else pintarCorpo(ctx, this.e.feliz > 0 ? 'feliz' : 'normal');
    ctx.restore();
  }
  pedirFotos() {
    const k = chaveVisual(this.prova), a = this.fotos || (this.fotos = { chave: null, f: null, obra: null, padrao: false, sem: false });
    if (this.modo === 'tanque' && a.lado !== k && !a.sem) { a.lado = k; usarVisual(this.prova); pedirFiguras(); }   // "Ver no tanque" usa as fotos da partida
    if (a.chave === k || a.obra) return;
    a.chave = k;
    if (a.sem) return;
    a.obra = mandarFazer(this.prova, ['voltas']);
    a.obra.pronto.then((r) => {
      if (this.fotos !== a) { if (r) soltarFigura(r.voltas); return; }
      a.obra = null;
      if (r) { if (a.f && !a.padrao) soltarFigura(a.f); a.f = r.voltas; a.padrao = false; return; }
      a.sem = true; fotosPadrao(true).then((v) => { if (this.fotos === a && v && !a.f) { a.f = v; a.padrao = true; } });
    });
  }

  // ------------------------------------------------------------ no tanque
  // O tanque do jogador (com as melhorias dele), pintado uma vez e com a escotilha vazia: o robô fica atrás da torre.
  tanque(p, id) {
    const k = p.tela.escala, ja = this.tanques.get(id);
    if (ja && ja.k === k && ja.certo) return ja;
    const v = veiculoParado(montar(p.f, p.progresso, id).ficha), a = v.arte.outra(), espera = this.pedidos[id] ?? (this.pedidos[id] = this.t);
    if (!a && (ja || this.t - espera < 20)) return ja || null;   // a pintura ainda está chegando; não veio em 20 s: o desenho por código
    const arte = a || v.arte, c = arte.caixa(), boca = c.x1 + 2.2, larg = boca - c.x0 + 0.6, e = Math.min(W * 0.66 / larg, H * 0.52 / (c.y1 - c.y0)), cv = canvas(larg * e * k, (c.y1 - c.y0 + 1.2) * e * k), x = cv.getContext('2d');
    comPecasAvulsas(e * k, () => { v.semPiloto = true; v.anguloCano = 0.05; v.arte.atualizar(v, 1 / 60); x.scale(k, k); x.translate((0.3 - c.x0) * e, (c.y1 + 0.9) * e); x.scale(e, -e); v.arte.desenhar(x, v, 0, '#fff'); });
    const r = { certo: !!a, k, e, cv, x0: c.x0 - 0.3, topo: c.y1 + 0.9, base: c.y0, meio: (c.x0 + c.x1) / 2, larg: cv.width / k, alt: cv.height / k, robo: arte.lugarRobo && arte.lugarRobo() };
    this.tanques.set(id, r);
    return r;
  }
  noTanque(ctx, p) {
    const id = TANQUES[this.tq], T = this.tanque(p, id), chao = H * 0.79, e = this.e, o = this.olhada;
    this.fundo(ctx, p, 1.05, 0.18, false);
    for (const q of TANQUES) if (q !== id && T) this.tanque(p, q);   // os outros dois já vão chegando
    if (!T) return;
    const treme = this.calmo ? 0 : Math.sin(this.t * 21) * 0.7, X = (x) => W / 2 + (x - T.meio) * T.e, Y = (y) => chao - (y - T.base) * T.e + treme;
    ctx.fillStyle = 'rgba(12,7,4,.45)'; ctx.beginPath(); ctx.ellipse(W / 2, chao - 4, T.larg * 0.42, 30, 0, 0, TAU); ctx.fill();
    // de vez em quando ele olha para quem joga
    if (this.t > o.t) { o.ate = this.t + 1.9; o.t = this.t + 5.2; e.feliz = 0; }
    const olha = this.t < o.ate; o.a += ((olha ? 1 : 0) - o.a) * 0.16;
    if (olha && this.t > o.ate - 1.25 && this.t < o.ate - 0.4) e.feliz = Math.max(e.feliz, 0.1);
    if (T.robo) {
      const u = T.robo.k * T.e;   // px da tela por px do desenho do robô (140 por unidade; centro da cabeça em 302, 363, altura 4,58)
      ctx.save(); ctx.translate(X(T.robo.x), Y(T.robo.y)); ctx.scale(u, u); ctx.beginPath(); ctx.rect(-900, -700, 2400, 700 + 790); ctx.clip();
      if (this.vivo.pronto) {
        const alto = 9.2, t = alto * 140, m = { ...e, vira: -1.18 * o.a + (1 - o.a) * 0.16 * Math.sin(this.t * 0.8), inclina: -0.02, tomba: o.a * 0.07, dx: 0, dy: 0 };
        ctx.drawImage(this.vivo.quadro({ y: 4.2, d: RoboVivo.distancia(alto) }, Math.PI / 2 - 0.1, m, Math.min(LADO, t * u) * p.tela.escala, true), 302 - t / 2, 363 + (4.58 - 4.2) * 140 - t / 2, t, t);
      } else if (roboPronto()) pintarRobo(ctx, Math.round(o.a * 5), e.feliz > 0 && olha ? 'feliz' : 'aberto');
      ctx.restore();
    }
    ctx.drawImage(T.cv, X(T.x0), Y(T.topo), T.larg, T.alt);
  }
  pintarConfete(ctx) {
    for (const q of this.confete) {
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.scale(1, Math.abs(Math.cos(q.r * 1.7)) + 0.15); ctx.globalAlpha = Math.min(1, q.t * 2); ctx.fillStyle = q.c;
      if (q.k) ctx.fillRect(-q.s / 2, -q.s / 3, q.s, q.s * 0.66); else { ctx.beginPath(); ctx.arc(0, 0, q.s / 2, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ botões
  zona(ui, x, y, w, h, fazer) { this.zonas.push({ x, y, w, h, fazer }); ui.zona(x, y, w, h, { fazer }); }
  botoes(ctx, g, p, ui) {
    const o = p.f.textos.oficinaRobo, d = p.f.textos.dicas, of = this.modo === 'oficina', dedo = ui.dedo, mg = p.f.ui.margem, y0 = mg.y + 36;
    // em cima: voltar (toque e mouse), diamantes, surpresa e ver no tanque
    let x = mg.x;
    if (dedo || this.rato) x += this.leve(ctx, ui, d.voltar, null, x, y0, 'esq', () => { if (this.modo === 'oficina') this.fechar(g, p); else this.vista(); }) + 24;
    const larg = Math.ceil((ui.largura(String(g.saldoMostrado), p.f.ui.pilula.tamanho) + p.f.ui.pilula.altura * 1.45) / 8) * 8;
    ui.pilula(ctx, g.saldoMostrado, x + larg, y0, { muda: g.saldoT < 1 });
    if (g.gasto) { ctx.globalAlpha = Math.max(0, Math.min(1, (1.4 - g.gasto.t) * 2)); ui.texto(ctx, '-' + g.gasto.valor, x + 80, y0 + 74 + Math.round(g.gasto.t * 14), 42, { alinhar: 'left', cor: '#ff8a6b' }); ctx.globalAlpha = 1; }
    const w1 = this.leve(ctx, ui, of ? o.verTanque : o.verOficina, 'RB', W - mg.x, y0, 'dir', () => this.vista());
    this.leve(ctx, ui, o.surpresa, 'X', W - mg.x - w1 - 20, y0, 'dir', () => this.surpresa());
    // as partes: uma bolinha para cada, à direita
    if (of) {
      const passo = dedo ? 104 : 56, xb = W - mg.x + 14, yb = H / 2 - passo * (this.ordem.length - 1) / 2;
      this.ordem.forEach((id, i) => {
        const y = yb + i * passo, on = i === this.n;
        ctx.beginPath(); ctx.arc(xb, y, on ? 16 : 9, 0, TAU); ctx.fillStyle = on ? OURO : 'rgba(255,246,224,.55)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = ESCURO; ctx.stroke();
        this.zona(ui, xb - 50, y - passo / 2, 100, passo, () => { if (i !== this.n) this.parte(i); });
      });
    }
    // embaixo, de baixo para cima: dicas, comprar, cores, nome com as setas
    let y = dedo ? H - 26 : H - 38;
    if (!dedo) { this.dicas(ctx, ui, p, y); y -= 28; }
    const c = of ? this.preco(p) : 0, cs = of ? this.cores : null;
    if (c) {
      const falta = g.saldo(p) < c, s = this.recado ? this.recado.s : c.toLocaleString('pt-BR'), h = dedo ? 92 : 74, tam = dedo ? 46 : 40, w = Math.ceil(ui.largura(s, tam)) + (this.recado ? 80 : 146), fundo = falta ? '#a59a8a' : OURO;
      ui.colar(ctx, ui.peca('or-ok|' + [s, fundo, h, !!this.recado].join(), w, h, 6, (q) => {
        q.beginPath(); q.roundRect(0, 5, w, h - 5, (h - 5) / 2); q.fillStyle = ESCURO; q.fill(); q.beginPath(); q.roundRect(3, 3, w - 6, h - 14, (h - 14) / 2); q.fillStyle = fundo; q.fill(); q.lineWidth = 5; q.strokeStyle = ESCURO; q.stroke();
        if (!this.recado) diamante(q, p.f.estilo, 62, h / 2 - 4, 46);
        ui.escrita(q, s, w - (this.recado ? w / 2 : 42), h / 2 - 2, tam, ESCURO, null, this.recado ? 'center' : 'right');
      }), W / 2 - w / 2, y - h);
      this.zona(ui, W / 2 - w / 2 - 10, y - h, w + 20, h, () => this.comprar());
      y -= h + 6;
    }
    if (cs) {
      const r = dedo ? 32 : 23, passo = dedo ? 88 : 66, xc = W / 2 - passo * (cs.length - 1) / 2, yc = y - r - 5, n = this.corAgora;
      cs.forEach((cor, i) => {
        const on = i === n, R = on ? r * 1.14 : r, xx = xc + i * passo;
        if (on) { ctx.beginPath(); ctx.arc(xx, yc, R + 9, 0, TAU); ctx.fillStyle = CREME; ctx.fill(); }
        ctx.beginPath(); ctx.arc(xx, yc, R, 0, TAU); ctx.fillStyle = cor; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = ESCURO; ctx.stroke();
        this.zona(ui, xx - passo / 2, yc - r - 12, passo, r * 2 + 24, () => this.pintar(i));
      });
      y = yc - r - 8;
    }
    this.nomeY = this.nomeY === undefined || Math.abs(this.nomeY - y) < 1 || this.calmo ? y : this.nomeY + (y - this.nomeY) * 0.3;
    const s = of ? this.item.nome : p.f.veiculos[TANQUES[this.tq]].garagem.nome, yn = this.nomeY - 31, meia = Math.max(270, ui.largura(s, 58) / 2 + 66);
    ui.texto(ctx, s, W / 2, yn, 58, { cor: CREME });
    for (const l of [-1, 1]) {
      const pulsa = this.seta.d === l ? 1 + 0.45 * Math.sin(this.seta.t * Math.PI) : 1, xs = W / 2 + l * meia;
      ctx.save(); ctx.translate(xs, yn); ctx.scale(l * pulsa, pulsa); ctx.beginPath(); ctx.moveTo(-16, -27); ctx.lineTo(24, 0); ctx.lineTo(-16, 27); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = ESCURO; ctx.stroke(); ctx.fillStyle = OURO; ctx.fill(); ctx.restore();
      this.zona(ui, xs - 62, yn - 54, 124, 108, () => this.lado(l));
    }
    if (this.fotos && this.fotos.padrao && of && chaveVisual(this.prova) !== chaveVisual(visualPadrao())) ui.texto(ctx, o.semFoto, W / 2, mg.y + 130, 34, { cor: CREME });
  }
  // Botão discreto de cima, com o botão do controle (ou a tecla). Devolve a largura.
  leve(ctx, ui, s, b, x, y, lado, fazer) {
    const dedo = ui.dedo, tam = dedo ? 40 : 34, h = dedo ? 88 : 66, tecla = b && !dedo ? (ui.teclado ? ui.u.teclas[b] : b) : null, lb = tecla ? (ui.teclado ? Math.max(44, ui.largura(tecla, 28) + 24) : b === 'RB' ? 66 : 48) + 14 : 0, w = Math.ceil(ui.largura(s, tam)) + lb + 56, xe = lado === 'dir' ? x - w : x;
    ui.colar(ctx, ui.peca('or-leve|' + [s, tecla, h].join(), w, h, 4, (q) => {
      q.beginPath(); q.roundRect(0, 0, w, h, h / 2); q.fillStyle = 'rgba(24,14,8,.72)'; q.fill();
      if (tecla) { if (ui.teclado) this.tecla(q, ui, tecla, 24, h / 2, lb - 14); else ui.pintarBotaoControle(q, b, 24 + (lb - 14) / 2, h / 2, 21); }
      ui.escrita(q, s, 28 + lb, h / 2 + 2, tam, CREME, null, 'left');
    }), xe, y - h / 2);
    this.zona(ui, xe, y - h / 2, w, h, fazer);
    return w;
  }
  tecla(q, ui, s, x, y, w) { q.beginPath(); q.roundRect(x, y - 20, w, 40, 9); q.fillStyle = '#fff3dc'; q.fill(); q.lineWidth = 3; q.strokeStyle = ESCURO; q.stroke(); ui.escrita(q, s, x + w / 2, y + 1, 26, ESCURO, null); }
  dicas(ctx, ui, p, y) {
    const o = p.f.textos.oficinaRobo, d = p.f.textos.dicas, of = this.modo === 'oficina', l = of ? [['DIR', o.trocar]] : [['DIR', o.outroTanque]];
    if (of && this.cores) l.push(['Y', o.cor]);
    if (of && this.inteiro) { if (this.vivo.pronto) l.push(['A', o.danca]); } else if (of && this.preco(p)) l.push(['A', d.comprar]);
    if (of) l.push(ui.teclado ? ['MOUSE', o.arraste] : ['RS', o.gira]);
    l.push(['B', d.voltar]);
    ui.dicas(ctx, l, W, { y, limpa: { tamanho: 30, raio: 21, espaco: 40 } });
  }
}

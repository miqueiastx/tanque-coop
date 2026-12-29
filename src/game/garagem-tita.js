// ============================================================================
// GARAGEM DO TITÃ (v0.46.0): a página dele, em 3D. Partes, peças, câmera e sons: data/oficina/tita.js.
// É a mesma garagem nova dos outros tanques (garagem-oficina.js): bancada, faixa, botões, compra e comandos guardados vêm de lá.
// Aqui fica o que muda: quem desenha é o modelo 3D (tita-vivo.js), as 5 peças ficam sempre na bancada e dá para girar o Titã.
//   Analógico direito ou arrastar gira. A escolhida ganha um contorno dourado, que some ao experimentar ou comprar.
//   Sem WebGL, ou se a placa de vídeo desistir: ativa() diz que não, e vale a página de sempre (garagem.js).
// Titã ainda não comprado: garagem.js mostra o preço e pede o desenho daqui; ele aparece inteiro, girando.
// ============================================================================
import { formatar } from '../engine/matematica.js';
import { caminhoRetanguloArredondado } from '../engine/desenho.js';
import { visualRobo } from '../engine/robo.js';
import { arteDe } from '../engine/arte-veiculo.js';
import { Oficina } from './garagem-oficina.js';
import { TitaVivo, LARG } from './tita-vivo.js';
import { montar, poderTotal } from './equipar.js';

const W = 1920, H = 1080, PI = Math.PI, TAU = PI * 2, NIVEIS = 5, OURO = '#ffd66b';
const ar = (v) => (Math.random() - 0.5) * v, num = (x) => String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10).replace('.', ',');
const respira = () => new Promise((r) => setTimeout(r, 0));

export class OficinaTita extends Oficina {
  constructor() {
    super();
    this.vivo = new TitaVivo();
    this.v = { x: 0, y: 3, alto: 9, giro: 0.5 };   // a câmera de agora
    this.livre = 0; this.vg = 0;                    // quanto o jogador girou, e a pressa do giro
    this.brilha = 0; this.marca = true; this.luz = 0; this.pulo = 0; this.vPulo = 0; this.jato = 0; this.recuo = [0, 0];
    this.fx = []; this.voam = []; this.demos = []; this.sprites = new Map(); this.refazer = 0; this.antesT = 0;
  }

  // ------------------------------------------------------------ dados
  fichaDe(p, id) { const v = p.f.veiculos[id]; return (p.progresso && v && v.garagem && v.garagem.oficina3d) || null; }
  ativa(g, p) { return !this.vivo.caiu && super.ativa(g, p); }
  usarFicha(p, id) { this.o = this.fichaDe(p, id); this.id = id; this.P = {}; this.A = { arquivo: null }; }
  get img() { return this.vivo.pronto ? this.vivo.lona : null; }
  get chegando() { return !this.vivo.pronto && !this.vivo.caiu && this.semFolha < 6; }
  niveis(p) { const n = {}; for (const q in this.o.partes) n[q] = p.progresso && p.progresso.possui(this.id, p.f.veiculos[this.id].garagem.preco) ? this.nivel(p, q) : 0; return n; }
  montagem() { return {}; }
  montar(p) { if (this.vivo.pronto) this.vivo.poe(this.niveis(p)); }
  itens(p) {
    if (!this.parte) return [];
    const n = this.nivel(p, this.parte);
    return this.o.partes[this.parte].pecas.map((_, i) => ({ tipo: 'peca', grupo: this.parte, i: i + 1, tem: i < n }));
  }
  preco(g, p, q) { return q.tem ? 0 : super.preco(g, p, q); }
  explicacao(p) { return this.modo === 'tanque' ? null : p.f.veiculos[this.id].garagem.melhorias[this.o.partes[this.parte].melhoria].explica; }
  nome(p, q) { return this.o.partes[this.parte].pecas[q.i - 1]; }
  rotuloA(p, q) { const o = p.f.textos.oficina; return q.tem ? o.testar : o.ver; }
  efeito(g, p, q) {
    const mid = this.o.partes[this.parte].melhoria, m = p.f.veiculos[this.id].garagem.melhorias[mid], pr = p.progresso, agora = poderTotal(p.f, pr, this.id);
    if (q.tem) return { texto: formatar(m.texto, { n: Math.round(Math.abs(m.niveis[q.i - 1] - 1) * 100) }), poder: [agora, agora] };
    const a = num(g.lerMelhoria(p, this.id, mid, this.nivel(p, this.parte))), b = num(g.lerMelhoria(p, this.id, mid, q.i));
    return { texto: a === b ? p.f.textos.garagemLimite : formatar(p.f.textos.oficina.antesDepois, { nome: m.valor.rotulo, a, b: b + (m.valor.unidade || '') }),
      poder: [agora, poderTotal(p.f, this.comoSe(p, pr.armaDe(this.id), { [mid]: q.i }), this.id)] };
  }

  // ------------------------------------------------------------ abrir, fechar, memória
  mostrar(p, id) {
    this.recolher(); this.parte = null; this.vagas.clear(); this.sobre = 'arma'; this.usarFicha(p, id);
    this.aparece = 0; this.semFolha = 0; this.livre = this.vg = 0; this.antesT = 0; Object.assign(this.v, this.o.camera);
    this.vivo.nitido(this.o.ritmo); this.folgaMedida = this.o.ritmo.descanso; this.escala = p.tela.escala || 1;
    this.vivo.trazer(p.progresso ? p.progresso.visualRobo : visualRobo(), this.niveis(p), this.o.pele, this.escala, respira).then(() => {
      for (const k in this.vivo.icones || {}) { const c = this.vivo.icones[k]; this.P['i-' + k] = [0, 0, c.width, c.height, 0, 0, c]; }
    });
  }
  recolher() { super.recolher(); this.fx.length = this.voam.length = this.demos.length = 0; this.pulo = this.vPulo = this.jato = 0; this.marca = true; }
  abrir(p) { super.abrir(p); this.vivo.caiu = false; }
  soltar() { if (this.id === null) return; this.vivo.soltar(); this.recolher(); this.id = null; this.guarda.clear(); this.sprites.clear(); }

  // ------------------------------------------------------------ controle
  puxar(dx) { if (this.vivo.pronto) { this.livre += dx * this.o.giro.dedo; this.vg = 0; } }
  atualizar(g, p, dt, ap) {
    const r = this.id !== null && p.entrada.girar();
    if (r) this.vg = -r * this.o.giro.analogico;
    const antes = this.sobre, foi = super.atualizar(g, p, dt, ap);
    if (this.sobre !== antes) { this.livre = this.vg = 0; this.marca = true; }
    return foi;
  }
  abrirBancada(p, parte) {
    super.abrirBancada(p, parte);
    if (this.modo !== 'bancada' || this.parte !== parte || this.fila.length) return;
    this.foco = Math.min(NIVEIS - 1, this.nivel(p, parte)); this.marca = true; this.livre = this.vg = 0; this.demos.length = 0;
  }
  voltar(p) { super.voltar(p); if (this.modo === 'tanque') { this.marca = true; this.livre = this.vg = 0; } }
  bandeja(p, i) { const r = this.caixa(p, i, NIVEIS); return [r.x + r.w / 2, r.y + r.h / 2]; }
  // Experimentar: a peça sai da bancada, encaixa e mostra para que serve. A que já é do jogador só mostra.
  ver(p, q) {
    if (q.tem) { this.testar(p); return; }
    this.recado = null; this.marca = false; this.demos.length = 0; this.prova = q; this.modo = 'prova';
    for (let i = this.nivel(p, this.parte) + 1; i <= q.i; i++) this.levadas.add('i-' + this.parte + '-' + i);
    const d = this.vivo.mostrar(this.parte, q.i, ...this.bandeja(p, this.foco), (s, o) => this.soar(p, s, o));
    this.fila = [{ t: 0, d }, { t: 0, d: 0.12, demo: this.parte }];
  }
  devolver(p) {
    const onde = this.bandeja(p, this.prova.i - 1);
    this.prova = null; this.modo = 'bancada'; this.recado = null; this.demos.length = 0; this.marca = false;
    this.fila = [{ t: 0, d: this.vivo.mostrar(this.parte, this.nivel(p, this.parte), ...onde, (s, o) => this.soar(p, s, o)), pousa: true }];
  }
  testar(p) { this.marca = false; super.testar(p); }
  comprar(g, p) {
    super.comprar(g, p);
    if (this.prova) return;   // não deu: falta a de antes, ou diamantes
    this.foco = Math.min(NIVEIS - 1, this.nivel(p, this.parte)); this.marca = false; this.luz = 1; this.refazer = 3; this.refazerDe = this.id;
  }
  soar(p, s, o) {
    p.sons.tocar(this.o.sons[s]);
    if (s === 'encaixa' && this.vivo.pronto) { this.treme = 1; const [x, y] = this.vivo.naTela(o); for (let i = this.conta(p, 16); i > 0; i--) this.faisca(x, y, OURO); }
  }

  // ------------------------------------------------------------ animação (passo fixo do jogo)
  animar(g, p, dt, dentro) {
    const na = g.paginas(p)[g.posicaoTroca(p).pagina], quer = this.fichaDe(p, na) && g.modo !== 'robo' && !this.vivo.caiu;
    if (quer && this.id !== na) this.mostrar(p, na); else if (!quer && this.id !== null) this.soltar();
    // peça comprada: as da partida são refeitas ainda aqui, para a luta não esperar. Só com o Titã parado: enquanto o jogador experimenta, a tela fica lisa
    if (this.refazer > 0 && !this.prova && !this.fila.length && (this.refazer -= this.modo === 'tanque' ? dt * 4 : dt) <= 0) { const a = arteDe(montar(p.f, p.progresso, this.refazerDe).ficha, 0); if (a && a.outra) a.outra(); }
    if (this.id === null) return;
    const v = this.vivo, C = p.f.garagem.oficina, k = 1 - Math.exp(-C.camera.seguir * dt), ab = dentro && this.modo !== 'tanque';
    this.t += dt;
    if (v.pronto) this.aparece = Math.min(1, this.aparece + dt / 0.25); else this.semFolha += dt;
    this.banc += ((ab ? 1 : 0) - this.banc) * Math.min(1, k * (this.guardado && this.guardado.fechada ? 2.6 : 1.4)); if (this.banc < 0.002 && !ab) this.banc = 0;
    if (!this.banc) this.vagas.clear();
    // o hangar chega perto junto com a câmera
    const c = this.cam, z = 1 + 0.14 * this.banc; c.zoom = Math.abs(z - c.zoom) < 0.0005 ? z : c.zoom + (z - c.zoom) * Math.min(1, k * 2);
    c.x += (605 - c.x) * k; if (Math.abs(605 - c.x) < 0.05) c.x = 605;
    const y1 = -97 + 945 / 2; c.y += (y1 - c.y) * k; if (Math.abs(y1 - c.y) < 0.05) c.y = y1;
    const alvo = ab ? this.o.partes[this.parte].camera : this.o[g.possui(p, this.id) ? 'camera' : 'vitrine'], meu = !ab && dentro ? (this.sobre === 'robo' ? this.o.robo : this.o.partes[this.sobre]).camera.giro : alvo.giro;
    const dono = g.possui(p, this.id);
    if (dono && this.eraDono === false) { this.livre = 0; this.v.giro %= TAU; }   // acabou de comprar: ele para de girar
    this.eraDono = dono;
    if (!dono) this.livre += this.o.giro.vitrine * dt;
    this.livre += this.vg * dt; this.vg *= Math.exp(-6 * dt);
    if (!this.arrastando && Math.abs(this.livre) > PI && dono) { const q = Math.round(this.livre / TAU) * TAU; this.livre -= q; this.v.giro -= q; }
    for (const q of ['x', 'y', 'alto']) this.v[q] += (alvo[q] - this.v[q]) * k;
    this.v.giro += ((dono ? meu : 0) + this.livre - this.v.giro) * k;
    this.escTanque += ((g.modo === 'pagina' ? 1 : C.tanqueEquipar.escala) - this.escTanque) * Math.min(1, k * 1.5);
    const quero = dentro && this.marca && !this.prova && !this.fila.length ? 1 : 0;
    this.brilha += (quero - this.brilha) * (1 - Math.exp(-dt * (quero ? 7 : 10)));
    this.treme *= Math.exp(-9 * dt); this.luz *= Math.exp(-2.6 * dt); this.recuo[0] *= Math.exp(-8 * dt); this.recuo[1] *= Math.exp(-8 * dt);
    if (this.recado && (this.recado.t -= dt) <= 0) this.recado = null;
    if (!v.pronto) return;
    const d2 = dt * (this.guardado ? C.tempos.pressa : 1);
    v.andar(d2);
    if (this.fila.length) this.passo(p, dt); else if (!this.prova) this.montar(p);
    this.andarPulo(p, dt);
    for (const q of this.demos) if ((q.t -= dt) <= 0) q.fazer();
    this.demos = this.demos.filter((q) => q.t > 0);
    this.andarFx(p, dt);
  }
  passo(p, dt) { const f = this.fila[0]; super.passo(p, dt); if (this.fila[0] !== f && f.pousa) this.levadas.clear(); }
  comecar(p, f) { f.ini = true; }
  andarPulo(p, dt) {
    if (!this.vPulo && this.pulo <= 0) return;
    this.vPulo -= 9.5 * dt; this.pulo += this.vPulo * dt;
    if (this.pulo > 0) return;
    if (this.vPulo < -1.4) { p.sons.tocar(this.o.sons.pousa); this.treme = 1.3; const [x, y] = this.vivo.chao(0); for (let i = this.conta(p, 16); i > 0; i--) this.fumo(x + ar(300), y, 32, ar(260), -20, '190,176,156', 0.9); }
    this.pulo = this.vPulo = 0;
  }

  // ------------------------------------------------------------ cada parte mostra para que serve
  depois(t, fazer) { this.demos.push({ t, fazer }); }
  demonstrar(p, parte) {
    const v = this.vivo, S = this.o.sons, n = this.prova ? this.prova.i : this.nivel(p, parte), t = v.t, som = (s) => p.sons.tocar(s);
    this.demos.length = 0;
    if (parte === 'arma') {
      const y = [-2.32, -2.32, -3.12, -3.12, -3.12, -3.32][n], tiros = n > 3 ? 6 : 4, tiro = p.f.armas[p.f.veiculos[this.id].canhao.arma].sons.tiro;
      for (let i = 0; i < tiros; i++) this.depois(0.02 + i * (n > 3 ? 0.2 : 0.34), () => {
        const k = i % 2, b = t.br[k], [x, y0] = v.naTela(b.c, b.s * 0.04, y, 0.02), [x2, y2] = v.naTela(b.c, b.s * 0.04, y - 1.2, 0.02), a = Math.atan2(y2 - y0, x2 - x);
        som(tiro); this.recuo[k] = 1; this.treme = 0.55 + n * 0.12;
        this.fx.push({ k: 'clarao', x, y: y0, a, r: 66 + n * 19, t: 0, d: 0.09 });
        for (let j = this.conta(p, 8 + n); j > 0; j--) this.faisca(x, y0, n > 4 ? '#ff7a1f' : OURO);
        for (let j = this.conta(p, 5); j > 0; j--) this.fumo(x, y0, 24 + n * 6, Math.cos(a) * 190, Math.sin(a) * 190 - 30);
        this.voam.push({ x, y: y0, a, vx: Math.cos(a) * 2850, vy: Math.sin(a) * 2850, r: 9 + n * 2.5, cor: n > 4 ? '#ff8a2a' : '#ffe08a', t: 0 });
      });
    } else if (parte === 'lanca') {
      const L = [t.la, ...(n > 0 ? t.K['lanca-1'] : [])];
      for (let i = 0; i < Math.min(7, 3 + n); i++) this.depois(0.02 + i * 0.13, () => {
        const o = L[i % L.length], [x, y] = v.naTela(o, ar(0.5), ar(0.5), 0.95), [x2, y2] = v.naTela(o, 0, 0.35, 3), a = Math.atan2(y2 - y, x2 - x);
        som(S.missil); this.treme = 0.35; this.fx.push({ k: 'clarao', x, y, a, r: 51, t: 0, d: 0.09 });
        for (let j = this.conta(p, 5); j > 0; j--) this.fumo(x, y, 30);
        this.voam.push({ x, y, a, vx: Math.cos(a) * 840, vy: Math.sin(a) * 840 - 135, r: 12, missil: 1950, t: 0 });
      });
    } else if (parte === 'motor') this.depois(0.02, () => { som(S.jato); this.vPulo = 2.9 + n * 0.24; this.jato = 1.15; });
    else for (let i = 0; i < 7; i++) this.depois(0.02 + i * 0.13, () => {
      const [x, y] = v.naTela(t.g, ...[[0, 1.6, 0.8], [0.8, 1.4, 0.7], [-0.9, 2.6, 0.9], [0.9, 4.4, 1.1], [-1.5, 4.9, 0.4], [1.6, 4.8, 0.4], [0, 3.4, 1.3]][i]), a = -PI / 2 + ar(2.4);
      if (i % 2 === 0) som(S.bala);
      this.treme = 0.18; this.fx.push({ k: 'clarao', x, y, a: Math.random() * 6, r: 26, t: 0, d: 0.09 });
      for (let j = this.conta(p, 7); j > 0; j--) this.faisca(x, y, '#fff1b8');
      this.voam.push({ x, y, a, vx: Math.cos(a) * 1350, vy: Math.sin(a) * 1350, r: 6, cor: '#d9d4c8', t: 0 });
    });
  }

  // ------------------------------------------------------------ faíscas, fumaça, fogo e tiros (por cima do 3D, em pixels da tela)
  faisca(x, y, cor) { const a = Math.random() * TAU, v = 180 + Math.random() * 510; this.fx.push({ k: 'faisca', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 135, g: 1350, cor, r: 3 + Math.random() * 3.6, t: 0, d: 0.25 + Math.random() * 0.3 }); }
  fumo(x, y, r, vx = 0, vy = -45, cor = '120,112,104', d = 0.9) { this.fx.push({ k: 'fumo', x: x + ar(r), y: y + ar(r), vx: vx + ar(75), vy: vy + ar(60), g: -30, cor, r: r * (0.5 + Math.random() * 0.6), t: 0, d: d * (0.7 + Math.random() * 0.6) }); }
  faiscas(p) { for (let i = this.conta(p, 46); i > 0; i--) this.faisca(W / 2 + ar(580), H * 0.4 + ar(320), i % 2 ? OURO : '#ffffff'); }
  andarFx(p, dt) {
    if (this.jato > 0) {
      this.jato -= dt;
      const n = this.prova && this.prova.grupo === 'motor' ? this.prova.i : this.nivel(p, 'motor'), t = this.vivo.t, L = [];
      for (const s of [-1, 1]) L.push([this.vivo.naTela(t.t, s * (n < 2 ? 0.42 : 0.45), n < 2 ? 3.05 : 2.85, n < 2 ? -1.28 : -1.34), n < 2 ? 1 : 1.5]);
      if (n > 2) for (const q of t.pn) L.push([this.vivo.naTela(q.j, 0, -1.15, -0.62), 1]);
      if (n > 4) for (const s of [-1, 1]) L.push([this.vivo.naTela(t.t, s * 1.28, 3.75, -1.45), 1]);
      for (const [[x, y], k] of L) for (let i = this.conta(p, 2); i > 0; i--) {
        this.fx.push({ k: 'fogo', x: x + ar(18 * k), y, vx: ar(105), vy: 495 + Math.random() * 390, g: 0, r: 22 * k, cor: Math.random() < 0.5 ? '255,190,60' : '255,110,30', t: 0, d: 0.16 + Math.random() * 0.16 });
        if (Math.random() < 0.35) this.fumo(x, y + 135, 26, 0, 180, '150,140,130', 0.7);
      }
    }
    for (const q of this.voam) {
      q.t += dt;
      if (q.missil) { q.vx += Math.cos(q.a) * q.missil * dt; q.vy += Math.sin(q.a) * q.missil * dt; this.fumo(q.x, q.y, 16, 0, -18, '214,208,200', 0.5); }
      q.x += q.vx * dt; q.y += q.vy * dt;
    }
    if (this.voam.length) this.voam = this.voam.filter((q) => q.x > -60 && q.x < W + 60 && q.y > -60 && q.y < H + 60 && q.t < 2);
    for (const q of this.fx) { q.t += dt; if (q.vx === undefined) continue; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.k === 'fumo') { q.vx *= 0.96; q.vy *= 0.97; } }
    if (this.fx.length) this.fx = this.fx.filter((q) => q.t < q.d);
  }
  // Bolinha macia de uma cor, pintada uma vez.
  sprite(cor, dura) {
    const k = cor + dura; let c = this.sprites.get(k);
    if (!c) {
      c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }); const q = c.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, `rgba(${cor},1)`); if (dura) g.addColorStop(0.72, `rgba(${cor},.9)`); g.addColorStop(1, `rgba(${cor},0)`); q.fillStyle = g; q.fillRect(0, 0, 64, 64);
      this.sprites.set(k, c);
    }
    return c;
  }
  bola(ctx, cor, x, y, r, al, dura = 1) { ctx.globalAlpha = al; ctx.drawImage(this.sprite(cor, dura), x - r, y - r, r * 2, r * 2); }
  desenharFx(ctx) {
    ctx.save();
    for (const q of this.voam) {
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.missil ? Math.atan2(q.vy, q.vx) : q.a);
      if (q.missil) {
        ctx.fillStyle = '#dfe3c8'; ctx.strokeStyle = '#2a1c14'; ctx.lineWidth = 3; caminhoRetanguloArredondado(ctx, -q.r * 2, -q.r * 0.6, q.r * 3, q.r * 1.2, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e04a3a'; ctx.beginPath(); ctx.moveTo(q.r, -q.r * 0.6); ctx.lineTo(q.r * 2, 0); ctx.lineTo(q.r, q.r * 0.6); ctx.fill();
      } else { ctx.fillStyle = q.cor; ctx.beginPath(); ctx.ellipse(0, 0, q.r * 2.6, q.r * 0.8, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    for (const q of this.fx) {
      const u = q.t / q.d;
      if (q.k === 'fumo') this.bola(ctx, q.cor, q.x, q.y, q.r * (1 + u * 1.8), 0.42 * (1 - u));
      else if (q.k === 'fogo') { ctx.globalCompositeOperation = 'lighter'; this.bola(ctx, q.cor, q.x, q.y, q.r * (1 - u * 0.6), 0.75 * (1 - u)); ctx.globalCompositeOperation = 'source-over'; }
      else if (q.k === 'faisca') { ctx.globalAlpha = 1 - u; ctx.strokeStyle = q.cor; ctx.lineWidth = q.r; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.022, q.y - q.vy * 0.022); ctx.stroke(); }
      else {
        ctx.save(); ctx.globalAlpha = 1; ctx.translate(q.x, q.y); ctx.rotate(q.a);
        for (const [cor, s] of [['#ff8a2a', 1], ['#ffd84a', 0.72], ['#fffbe0', 0.42]]) {
          ctx.fillStyle = cor; ctx.beginPath();
          for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = q.r * s * (i % 2 ? 0.42 : 1) * (Math.cos(a) > 0.3 ? 1.35 : 0.85); ctx.lineTo(Math.cos(a) * r + q.r * 0.3 * s, Math.sin(a) * r * 0.75); }
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ o Titã na tela
  desenharTanque(ctx, g, p, desloc = 0) {
    const v = this.vivo, C = p.f.garagem.oficina;
    if (!v.pronto) return false;
    const agora = performance.now(), ms = this.antesT ? agora - this.antesT : 0; this.antesT = agora;
    if (this.refazer > 0 || this.aparece < 1) this.folgaMedida = this.o.ritmo.descanso; else if (this.folgaMedida > 0) this.folgaMedida -= ms / 1000;
    if (ms) v.ritmo(ms, this.folgaMedida <= 0, this.modo === 'tanque' && g.modo === 'pagina' && !desloc && !this.prova && !this.fila.length && !v.voos.length && this.banc < 0.02);
    if (!v.pronto) return false;
    // com a bancada aberta, a parte fica no meio do que sobra da tela
    const b = C.bancada, tapa = (b.altura + b.faixa + 16) * this.banc / H, cam = this.vCam || (this.vCam = {});
    Object.assign(cam, this.v); cam.y -= cam.alto * tapa / 2;
    const foto = v.quadro(cam, { t: this.t, pulo: this.pulo, treme: this.treme, recuo: this.recuo, luz: this.luz, brilha: this.brilha, parte: this.modo === 'tanque' ? this.sobre : this.parte });
    const e = this.escTanque, Q = C.tanqueEquipar, [cx, cy] = v.chao(0), px = Math.abs(v.chao(1)[0] - cx), dx = desloc + Q.dx * (1 - e) / (1 - Q.escala);
    ctx.save();
    ctx.translate(cx + dx, cy); ctx.scale(e, e); ctx.translate(-cx, -cy);
    // sombra no chão: menor e mais clara com ele no ar
    const alto = Math.min(1, this.pulo * 0.6), r = px * 2.3 * (1 - alto * 0.35);
    ctx.fillStyle = '#1a110a';
    for (const [k, al] of [[1.15, 0.2], [1, 0.34], [0.78, 0.3]]) { ctx.globalAlpha = this.aparece * al * (1 - alto * 0.6); ctx.beginPath(); ctx.ellipse(cx, cy, r * k, r * k * 0.17, 0, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = this.aparece; ctx.imageSmoothingQuality = 'low';
    ctx.drawImage(foto, (W - LARG) / 2, 0, LARG, H);
    ctx.restore();
    g.caixaVeiculo = { x0: W / 2 + dx - 320 * e, x1: W / 2 + dx + 320 * e, y0: cy - 700 * e, y1: cy };
    if (!desloc && e > 0.98) this.desenharFx(ctx);
    return true;
  }
  // O nome da parte fica na faixa de baixo, nunca na frente do Titã.
  placa(ctx, ui, p) {
    const s = this.sobre === 'robo' ? p.f.textos.oficinaRobo.parte : this.o.partes[this.sobre].nome, d = p.f.ui.dicas, tam = 40;
    ui.faixa(ctx, s, W / 2, d.y - d.altura / 2 - 44, tam, 'laranja', this.sobre === 'robo' ? 'robo' : 'engrenagem');
  }

  // ------------------------------------------------------------ mouse e dedo
  ligarMouse(p) {
    if (!this.ratoLigado) {
      const tela = p.tela.ctx.canvas, x = (e) => { const r = tela.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
      let de = null, soma = 0;
      const vale = (e) => e.pointerType === 'mouse' && p.estado === 'garagem' && this.vivo.pronto && p.menus.garagem.modo === 'pagina';
      tela.addEventListener('pointerdown', (e) => { if (vale(e)) { de = x(e); soma = 0; this.arrastou = false; } });
      tela.addEventListener('pointermove', (e) => {
        if (de === null || !vale(e)) return;
        const q = x(e); soma += Math.abs(q - de);
        if (soma > 12) { this.arrastou = this.arrastando = true; this.puxar(q - de); }
        de = q;
      });
      addEventListener('pointerup', () => { de = null; this.arrastando = false; });
    }
    super.ligarMouse(p);
  }
  lerMouse(g, p) {
    if (this.mouse && this.mouse.clique && this.arrastou && !this.mouse.toque) { this.arrastou = false; this.mouse = null; }
    return super.lerMouse(g, p);
  }
  // A parte mais perto do ponto (as de trás só contam com ele de costas).
  parteNaTela(p, mx, my) {
    const t = this.vivo.t, costas = Math.cos(this.v.giro); let qual = null, perto = H * 0.2;
    for (const k of ['robo', ...Object.keys(this.o.partes)]) {
      const [x, y] = this.vivo.naTela(t.g, ...(k === 'robo' ? this.o.robo : this.o.partes[k]).ponto); let d = Math.hypot(x - mx, y - my);
      if (k === 'motor' ? costas > 0.2 : costas < -0.3) d *= 2.2;
      if (k === 'robo') d *= 1.5;
      if (k === 'robo' && this.modo !== 'tanque') continue;
      if (d < perto) { perto = d; qual = k; }
    }
    return qual;
  }
}

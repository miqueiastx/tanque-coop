// ============================================================================
// OFICINA DO ROBÔ (v0.39.0): o robô do jogador de frente, de corpo inteiro, fora do tanque. Partes, opções e preços em
// data/robo.js; desenho em src/engine/robo.js. Abre pela página de qualquer tanque e volta para a mesma página.
//   Cima e baixo (ou clicar no corpo dele) trocam de parte; esquerda e direita (ou clicar na bancada), de opção.
//   A: grátis ou já comprada = entra direto e fica salva; ainda não comprada = vai para o robô EM TESTE.
//   Em teste: A compra, B devolve. Mudar de opção ou de parte devolve antes. Sair de qualquer jeito não gasta nada.
// Comando no meio da animação espera (vale o último) e a animação acelera, como na garagem (garagem-oficina.js).
// Nada aparece nem some de um quadro para o outro: a peça que sai voa de volta para o lugar dela na bancada, e só
// então a nova vem; a do robô e a que voa trocam aos poucos.
// ============================================================================
import { formatar } from '../engine/matematica.js';
import { caminhoRetanguloArredondado, caminhoCirculo, diamante } from '../engine/desenho.js';
import { resolucaoArte } from '../engine/arte-veiculo.js';
import { roboMontado, olhosRobo, pecaRobo, imagemRobo, opcaoRobo, roboPronto, usarVisual, FOLHA_ROBO } from '../engine/robo.js';
import { veiculoParado } from './figuras.js';
import { montar } from './equipar.js';

const W = 1920, H = 1080, ESCURO = '#1d130b', SOBE = 5;
const lento = (u) => 1 - Math.pow(1 - u, 3), entre = (v, a, b) => Math.max(a, Math.min(b, v)), macio = (u) => u * u * (3 - 2 * u);
const ORDEM = ['cabeca', 'olhos', 'costas', 'cor'], PES = 722, MEIO = 372;   // no desenho de frente: chão e centro
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });

export class OficinaRobo {
  constructor() { this.icones = new Map(); this.vagas = new Map(); this.graos = []; this.fila = []; this.aberta = false; }

  // ------------------------------------------------------------ dados
  itens() { const o = this.F.opcoes; return this.F.partes[this.parte].campos.flatMap((campo) => o[campo].map((q) => ({ ...q, campo }))); }
  emUso(p, q) { return p.progresso.visualRobo[q.campo] === q.id; }
  chave(q) { return q.campo + '-' + q.id; }
  // A opção tem peça desenhada (que voa e encaixa)? A antena e o "sem acessório" já são o próprio corpo.
  peca(campo, id) { if (campo !== 'cabeca' && campo !== 'costas') return null; const d = opcaoRobo(campo, id).desenho; return d && pecaRobo('f-' + d) ? d : null; }

  // ------------------------------------------------------------ abrir e fechar
  abrir(g, p) {
    this.F = p.f.robo; this.aberta = true; this.parte = 'cabeca'; this.prova = null; this.fila.length = 0; this.guardado = null; this.recado = null;
    this.visto = { ...p.progresso.visualRobo }; this.focar(p);
    this.vagas.clear(); this.graos.length = 0; this.icones.clear(); this.t = 0; this.pisca = 2; this.olhar = [0, 0]; this.eixo = 'preso'; this.brilha = 0; this.placas = [];
    this.pagina = g.idPagina(p); this.fundoPronto = this.fundoMeio = this.fundoAntes = null; this.antes = this.retrato(p); this.u = 0; this.zonas = [];
    g.modo = 'robo'; p.guia.atual = null; p.sons.interface('menuConfirmar');
  }
  retrato(p) { const de = p.tela.ctx.canvas, c = canvas(de.width, de.height); c.getContext('2d').drawImage(de, 0, 0); return c; }
  // Volta para a página de onde veio. A foto da tela some por cima dela, aos poucos (veuSaida).
  fechar(g, p) {
    this.saida = { c: this.retrato(p), t: 0 }; this.aberta = false; this.antes = null; this.soltar();
    g.modo = 'pagina'; p.sons.interface('menuVoltar');
  }
  soltar() { this.icones.clear(); this.fundoPronto = this.fundoMeio = this.fundoAntes = null; this.antes = null; this.fila.length = 0; this.guardado = null; this.prova = null; this.graos.length = 0; this.aberta = false; }
  veuSaida(ctx) {
    const s = this.saida;
    if (!s) return;
    ctx.globalAlpha = Math.max(0, 1 - s.t / 0.3); ctx.drawImage(s.c, 0, 0, W, H); ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------ comandos
  get ocupado() { return this.fila.length > 0; }
  guardar(fn) { this.guardado = fn; }
  focar(p) { const l = this.itens(), i = l.findIndex((q) => this.emUso(p, q)); this.foco = Math.max(0, i); }
  atualizar(g, p, dt, ap) {
    this.andar(p, dt);
    const c = this.guardado;
    if (c && !this.ocupado) { this.guardado = null; c(); return; }
    if (!roboPronto()) { if (ap('sair')) this.fechar(g, p); return; }
    const an = this.empurrao(p), rato = this.lerMouse(g, p);
    const dir = ap('menuEsquerda') ? 'esquerda' : ap('menuDireita') ? 'direita' : ap('menuCima') ? 'cima' : ap('menuBaixo') ? 'baixo' : an;
    if (ap('sair') || rato === 'voltar') this.voltar(g, p);
    else if (rato && rato.parte) this.irParte(p, rato.parte);
    else if (rato && rato.item !== undefined) { if (rato.toque) g.oficina.tocarItem.call(this, g, p, rato.item); else this.escolher(g, p, rato.item); }
    else if (dir === 'cima' || dir === 'baixo') { const q = ORDEM[ORDEM.indexOf(this.parte) + (dir === 'cima' ? -1 : 1)]; if (q) this.irParte(p, q); } else if (dir) this.mover(p, dir === 'direita' ? 1 : -1);
    else if (ap('confirmar') || rato === 'confirmar') this.confirmar(g, p);
  }
  empurrao(p) {
    const v = p.entrada.analogico(), m = Math.max(Math.abs(v.x), Math.abs(v.y));
    if (this.eixo) { if (m < 0.35) this.eixo = null; return null; }
    if (m < 0.6) return null;
    return (this.eixo = Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'direita' : 'esquerda') : v.y > 0 ? 'baixo' : 'cima');
  }
  // Antes do comando: a animação termina e o que está em teste volta para a bancada. true = o comando ficou esperando.
  espera(p, fn) {
    if (this.ocupado) { this.guardar(fn); return true; }
    if (this.prova) { this.devolver(p); this.guardar(fn); return true; }
    return false;
  }
  irParte(p, parte) {
    if (parte === this.parte && !this.guardado) return;
    if (this.espera(p, () => this.irParte(p, parte))) return;
    this.parte = parte; this.recado = null; this.focar(p); p.sons.interface('menuNavegar');
  }
  mover(p, d) {
    if (this.espera(p, () => this.mover(p, d))) return;
    const n = this.itens().length;
    this.foco = (this.foco + d + n) % n; this.recado = null; p.sons.interface('menuNavegar');
  }
  voltar(g, p) {
    if (this.ocupado) return this.guardar(() => this.voltar(g, p));
    if (this.prova) return this.devolver(p);
    this.fechar(g, p);
  }
  escolher(g, p, chave) {
    if (this.ocupado) return this.guardar(() => this.escolher(g, p, chave));
    if (this.prova) { const mesma = this.chave(this.prova) === chave; this.devolver(p); if (!mesma) this.guardar(() => this.escolher(g, p, chave)); return; }
    const i = this.itens().findIndex((q) => this.chave(q) === chave);
    if (i < 0) return;
    this.foco = i; this.recado = null; this.confirmar(g, p);
  }
  confirmar(g, p) {
    if (this.ocupado) return this.guardar(() => this.confirmar(g, p));
    if (this.prova) return this.comprar(g, p);
    const q = this.itens()[this.foco];
    if (this.emUso(p, q)) { this.brilha = 1; p.sons.interface('menuNavegar'); return; }
    if (p.progresso.temRobo(q.campo, q.id)) this.vestir(p, q); else { this.prova = q; this.irPara(p, q.campo, q.id); }
  }
  vestir(p, q) { p.progresso.usarRobo(q.campo, q.id); this.irPara(p, q.campo, q.id); usarVisual(p.progresso.visualRobo); }
  devolver(p) { const q = this.prova; this.prova = null; this.recado = null; this.irPara(p, q.campo, p.progresso.visualRobo[q.campo]); }
  comprar(g, p) {
    const q = this.prova, S = p.f.garagem.sons, saldo = g.saldo(p);
    if (!p.progresso.comprarRobo(q.campo, q.id)) { p.sons.tocar(S.negado); this.recado = { s: formatar(p.f.textos.garagemFaltamAviso, { n: q.preco - saldo }), t: 2.4 }; return; }
    this.prova = null; this.recado = null; usarVisual(p.progresso.visualRobo);
    p.sons.tocar(S.melhorar); g.comecarGasto(saldo, q.preco); this.faiscas(p, q.campo, 60); this.brilha = 1;
  }

  // ------------------------------------------------------------ animação
  // Leva o robô que está na tela até a opção nova: a peça antiga volta para a bancada, depois a nova vem.
  irPara(p, campo, id) {
    const T = this.F.tempos, sai = this.visto[campo], l = [];
    if (sai === id) return;
    if (campo === 'cabeca' || campo === 'costas') {
      const base = this.F.opcoes[campo][0].id;
      if (this.peca(campo, sai)) l.push({ k: 'volta', campo, id: sai, d: T.volta, para: { ...this.visto, [campo]: base } });
      if (this.peca(campo, id)) l.push({ k: 'voa', campo, id, d: T.voa, para: { ...this.visto, [campo]: id } });
      else if (!l.length) l.push({ k: 'troca', campo, id, d: 0.2, para: { ...this.visto, [campo]: id } });
      else l[0].para = { ...this.visto, [campo]: id };
    } else l.push({ k: campo === 'cor' ? 'pinta' : 'olho', campo, id, d: campo === 'cor' ? T.pinta : T.olho, para: { ...this.visto, [campo]: id } });
    for (const f of l) f.t = 0;
    this.fila = l;
  }
  andar(p, dt) {
    this.t += dt; this.u = Math.min(1, this.u + dt / this.F.tempos.chega);
    if (this.u >= 1) this.antes = null;
    this.brilha = Math.max(0, this.brilha - dt / 0.5);
    if (this.recado && (this.recado.t -= dt) <= 0) this.recado = null;
    this.pisca -= dt; if (this.pisca < -0.16) this.pisca = 2 + Math.random() * 3;
    const m = this.ponteiro, A = this.area(p), mx = m ? entre((m.x - A.cx) / 500, -1, 1) : Math.sin(this.t * 0.6) * 0.4, my = m ? entre((m.y - A.y - 280 * A.s) / 400, -1, 1) : 0, k = Math.min(1, dt * 7);
    this.olhar[0] += (mx * 15 - this.olhar[0]) * k; this.olhar[1] += (my * 11 - this.olhar[1]) * k;
    const f = this.fila[0], S = this.F.sons;
    if (f) {
      if (!f.ini) { f.ini = true; if (f.k !== 'troca') p.sons.tocar(S.voar); }
      f.t += dt * (this.guardado ? this.F.tempos.pressa : 1);
      if (f.t >= f.d) {
        this.visto = f.para; this.fila.shift();
        if (f.k !== 'troca') p.sons.tocar(S.encaixar);
        if (f.k !== 'volta' && f.k !== 'troca') this.faiscas(p, f.campo, 34);
      }
    }
    for (const q of this.graos) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 700 * dt; }
    if (this.graos.length) this.graos = this.graos.filter((q) => q.t < q.d);
    // bancada: cada opção acende, apaga e troca aos poucos
    const l = this.itens(), V = this.vagas, novo = !V.size;
    for (const v of V.values()) v.fica = false;
    l.forEach((q, i) => {
      const k = this.chave(q);
      let v = V.get(k);
      if (!v) V.set(k, v = { al: novo ? 1 : 0, luz: i === this.foco && novo ? 1 : 0, q, i, n: l.length });
      v.fica = true; v.f = i === this.foco;
    });
    for (const [k, v] of V) {
      v.al = entre(v.al + (v.fica ? dt : -dt) / 0.16, 0, 1); v.luz = entre(v.luz + (v.fica && v.f ? dt : -dt) / 0.12, 0, 1);
      if (!v.fica && v.al <= 0) V.delete(k);
    }
  }
  faiscas(p, campo, n) {
    const A = this.area(p), parte = Object.values(this.F.partes).find((q) => q.campos.includes(campo)), y = parte.mira[1];
    for (let i = Math.max(1, Math.round(n * (p.particulas.densidade ?? 1))); i > 0; i--) {
      const a = Math.random() * 6.28, v = 100 + Math.random() * 380;
      this.graos.push({ x: A.cx + (Math.random() - 0.5) * 170 * A.s, y: A.y + y * A.s, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, d: 0.3 + Math.random() * 0.4 });
    }
  }

  // ------------------------------------------------------------ medidas
  bancadaDe(p) { return p.f.garagem.oficina.bancada; }
  // s = escala do robô; x, y = canto do desenho dele na tela
  area(p) { const b = this.bancadaDe(p), chao = H - b.altura - b.faixa - 24, s = (chao - 34) / PES; return { s, cx: W / 2, x: W / 2 - MEIO * s, y: chao - PES * s, chao }; }
  caixa(p, i, n) { const b = this.bancadaDe(p), m = p.f.ui.margem.x, lw = Math.min((W - m * 2) / n, 290); return { x: (W - lw * n) / 2 + lw * i, y: H - b.altura + 14, w: lw, h: b.peca }; }

  // ------------------------------------------------------------ desenhos prontos
  // O desenho da opção na bancada: a peça solta, a lata de tinta ou o visor com os olhos.
  icone(q, luz) {
    const k = this.chave(q) + (q.campo === 'olho' ? luz : q.campo === 'luz' ? this.visto.olho : ''), feito = this.icones.get(k);
    if (feito) return feito;
    let c, g;
    const novo = (w, h) => { c = canvas(w, h); g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; };
    const d = q.campo === 'cabeca' || q.campo === 'costas' ? opcaoRobo(q.campo, q.id).desenho : null, r = d && pecaRobo('i-' + d);
    if (r) { const f = Math.min(1, 380 / Math.max(r[2], r[3])); novo(r[2] * f, r[3] * f); g.drawImage(imagemRobo(), r[0], r[1], r[2], r[3], 0, 0, c.width, c.height); }
    else if (q.campo === 'cor') {
      novo(180, 224); g.scale(2, 2); g.lineJoin = 'round'; g.strokeStyle = '#33231a'; g.lineWidth = 5;
      g.beginPath(); g.arc(45, 38, 33, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      const lata = () => { g.beginPath(); g.moveTo(8, 40); g.lineTo(14, 104); g.quadraticCurveTo(45, 116, 76, 104); g.lineTo(82, 40); g.closePath(); };
      g.fillStyle = '#a9a598'; lata(); g.fill(); g.stroke();
      g.fillStyle = '#c9c5b8'; g.beginPath(); g.moveTo(14, 48); g.lineTo(19, 98); g.lineTo(30, 102); g.lineTo(26, 48); g.fill();
      g.fillStyle = q.cor; g.beginPath(); g.moveTo(10, 58); g.lineTo(13.5, 92); g.quadraticCurveTo(45, 102, 76.5, 92); g.lineTo(80, 58); g.quadraticCurveTo(45, 70, 10, 58); g.fill();
      g.beginPath(); g.ellipse(45, 40, 37, 11, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(36, 37, 18, 4, -0.1, 0, 7); g.fill();
    } else if (q.campo === 'olho' || q.campo === 'luz') {
      novo(244, 150); g.fillStyle = '#33231a'; g.beginPath(); g.roundRect(0, 0, 244, 150, 58); g.fill();
      g.fillStyle = '#262b30'; g.beginPath(); g.roundRect(9, 9, 226, 132, 50); g.fill();
      g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.ellipse(70, 36, 44, 16, -0.4, 0, 7); g.fill();
      g.translate(-250, -204); olhosRobo(g, false, { olho: q.campo === 'olho' ? q.id : this.visto.olho, luz: q.campo === 'luz' ? q.id : luz });
    } else {   // sem acessório, ou peça cuja arte ainda não chegou
      novo(120, 120); g.lineWidth = 13; g.strokeStyle = '#d9c9a3'; g.beginPath(); g.arc(60, 60, 46, 0, 7); g.moveTo(28, 92); g.lineTo(92, 28); g.stroke();
    }
    const e = canvas(c.width, c.height), s = e.getContext('2d'); s.drawImage(c, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = ESCURO; s.fillRect(0, 0, e.width, e.height);
    const o = { c, escuro: e, w: c.width, h: c.height };
    this.icones.set(k, o);
    return o;
  }
  // Onde o desenho da opção fica na bancada.
  lugar(p, q, i, n, sobe = 0) {
    const r = this.caixa(p, i, n), o = this.icone(q, this.visto.luz), m = q.campo === 'cabeca' || q.campo === 'costas' ? 0.84 : 0.72, f = Math.min(r.w * m / o.w, (r.h - 6) / o.h);
    return { x: r.x + (r.w - o.w * f) / 2, y: r.y + r.h - o.h * f - sobe, w: o.w * f, h: o.h * f };
  }
  // Hangar, tanque da página (escuro, com a escotilha vazia), luz e sombra: tudo parado, pintado uma vez.
  fundo(g, p) {
    const de = p.tela.ctx.canvas, f0 = this.fundoPronto;
    if (f0 && f0.width === de.width && f0.height === de.height) return f0;
    // A pintura do tanque pode ainda estar chegando: até lá, o hangar sem tanque (pintado uma vez só); depois ele entra aos poucos.
    const tat = g.oficina.ativaEm(p, this.pagina), par = tat ? null : veiculoParado(montar(p.f, p.progresso, this.pagina).ficha), espera = !tat && par.ficha.visual.modo === 'pintado' && !par.arte.outra() && this.t < 8;
    const falta = !g.imagemFundo(p) || (tat ? !g.oficina.img : espera), meio = this.fundoMeio;
    if (falta && meio && meio.width === de.width && meio.height === de.height) return meio;
    const c = canvas(de.width, de.height), x = c.getContext('2d'), k = de.width / W, A = this.area(p), hg = g.imagemFundo(p);
    x.scale(k, k); x.imageSmoothingQuality = 'high'; x.fillStyle = '#2a2b22'; x.fillRect(0, 0, W, H);
    if (hg) x.drawImage(hg, -W * 0.1, -H * 0.14, W * 1.2, H * 1.2);
    const chao = A.chao - 30, cx = W * 0.83, of = g.oficina;
    x.save(); x.fillStyle = 'rgba(12,8,5,.4)'; x.beginPath(); x.ellipse(cx, chao, 330, 18, 0, 0, 7); x.fill();
    if (tat) { if (of.img) { x.translate(cx, chao); x.scale(0.86, 0.86); x.translate(-605, -of.o.chao); of.empilhar(x); } } else {
      const v = par, a = v.arte.outra() || v.arte;
      if (!espera) {
        const cx0 = a.caixa(), larg = cx0.x1 - cx0.x0, alto = cx0.y1 - cx0.y0, e = Math.min(620 / larg, 520 / alto), r0 = resolucaoArte(e * k);
        try { v.semPiloto = true; v.anguloCano = 0.12; v.arte.atualizar(v, 1 / 60); x.translate(cx - (cx0.x0 + cx0.x1) / 2 * e, chao + cx0.y0 * e); x.scale(e, -e); v.arte.desenhar(x, v, 0, '#fff'); } finally { resolucaoArte(r0); }
      }
    }
    x.restore();
    x.fillStyle = 'rgba(20,14,10,.5)'; x.fillRect(0, 0, W, H);
    const l = x.createRadialGradient(A.cx, A.y + 300 * A.s, 20, A.cx, A.y + 300 * A.s, 560 * A.s); l.addColorStop(0, 'rgba(255,226,150,.34)'); l.addColorStop(1, 'rgba(255,226,150,0)');
    x.fillStyle = l; x.fillRect(0, 0, W, H);
    if (falta) this.fundoMeio = c; else { this.fundoPronto = c; if (meio) { this.fundoAntes = meio; this.tFundo = this.t; this.fundoMeio = null; } }
    return c;
  }

  // ------------------------------------------------------------ a tela
  desenhar(ctx, g, p, telas) {
    const ui = telas.ui, t = p.f.textos, u = p.f.ui, mg = u.margem, A = this.area(p), L = p.f.garagem.layout, o = t.oficinaRobo, f = this.fila[0];
    ctx.drawImage(this.fundo(g, p), 0, 0, W, H);
    if (this.fundoAntes) { const m = 1 - (this.t - this.tFundo) / 0.35; if (m > 0 && m <= 1) { ctx.globalAlpha = m; ctx.drawImage(this.fundoAntes, 0, 0, W, H); ctx.globalAlpha = 1; } else this.fundoAntes = null; }
    const chega = this.antes ? lento(this.u) : 1, resp = Math.sin(this.t * 2.1) * 0.004;
    ctx.fillStyle = 'rgba(12,8,5,' + (0.5 * chega).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(A.cx, A.chao - 6, 190 * A.s, 22 * A.s, 0, 0, 7); ctx.fill();
    this.robo(ctx, A, resp, (1 - chega) * H * 0.55);
    this.desenharPlacas(ctx, ui, p, A);
    ui.faixa(ctx, o.titulo, mg.x + (ui.largura(o.titulo, L.titulo) + L.titulo * 2.65) / 2, mg.y + 46, L.titulo, 'laranja', 'robo');
    ui.pilula(ctx, g.saldoMostrado, W - mg.x, mg.y + u.pilula.altura / 2, { muda: g.saldoT < 1 });
    this.bancada(ctx, g, p, ui);
    if (f && (f.k === 'voa' || f.k === 'volta')) this.voando(ctx, p, A, f);
    ctx.lineCap = 'round';
    for (const q of this.graos) {
      const v = 1 - q.t / q.d;
      ctx.strokeStyle = 'rgba(255,' + (170 + 80 * v | 0) + ',' + (80 + 120 * v | 0) + ',' + v.toFixed(3) + ')'; ctx.lineWidth = 5 * v + 1;
      ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.035, q.y - q.vy * 0.035); ctx.stroke();
    }
    if (g.gasto) { ctx.globalAlpha = Math.max(0, Math.min(1, (1.4 - g.gasto.t) * 2)); ui.texto(ctx, '-' + g.gasto.valor, W - mg.x - 262, mg.y + 38 + Math.round(g.gasto.t * 14), 42, { alinhar: 'right', cor: '#ff8a6b' }); ctx.globalAlpha = 1; }
    if (u.aurora.guia) {
      const q = u.aurora.posicoes.oficinaRobo, fala = this.F.partes[this.parte].explica;
      if (!this.cfgFala) this.cfgFala = { ...u.aurora, ...q };
      if (fala !== this.falaAntes) { this.falaAntes = fala; this.tFala = this.t; }
      ui.balao(ctx, p.guia.retrato('melhorias'), fala, q.x, q.y, this.cfgFala, q.lado, Math.min(1, 0.4 + Math.abs(this.t - this.tFala) / 0.16));
    }
    const d = t.dicas;
    ui.dicas(ctx, this.prova ? [['A', d.comprar], ['B', t.oficina.devolver]] : [['DIR', d.escolher], ['A', this.acaoA(p, t)], ['B', d.voltar]], W, ui.dedo ? { comA: true } : undefined);
    if (this.antes) { ctx.globalAlpha = 1 - macio(Math.min(1, this.u * 1.6)); ctx.drawImage(this.antes, 0, 0, W, H); ctx.globalAlpha = 1; }
  }
  acaoA(p, t) { const q = this.itens()[this.foco]; return this.emUso(p, q) || p.progresso.temRobo(q.campo, q.id) ? t.dicas.usar : t.oficinaRobo.experimentar; }

  robo(ctx, A, resp, sobe) {
    if (!roboPronto()) return;
    const f = this.fila[0], u = f && f.ini ? Math.min(1, f.t / f.d) : 0, L = this.visto, D = FOLHA_ROBO;
    let pisca = this.pisca < 0 ? 1 - Math.abs(this.pisca + 0.08) / 0.08 : 0;
    const corpo = (look, al = 1) => { const c = roboMontado('f', look); if (c && al > 0) { ctx.globalAlpha = al; ctx.drawImage(c, -D.x0, 0); ctx.globalAlpha = 1; } };
    const olhos = (look, al = 1) => { if (al <= 0) return; ctx.globalAlpha = al; olhosRobo(ctx, false, look, pisca, this.olhar[0], this.olhar[1]); ctx.globalAlpha = 1; };
    ctx.save(); ctx.translate(A.cx, A.chao - sobe); ctx.scale(A.s, A.s * (1 + resp)); ctx.translate(-MEIO, -PES);
    if (!f) { corpo(L); olhos(L); } else if (f.k === 'olho') {   // fecha, troca e abre
      const e = Math.sin(u * Math.PI); pisca = Math.max(pisca, e); corpo(L);
      const m = entre((u - 0.4) / 0.2, 0, 1); olhos(L, 1 - m); olhos(f.para, m);
    } else if (f.k === 'pinta') {
      const y = -40 + macio(u) * 800;
      corpo(L); ctx.save(); ctx.beginPath(); ctx.rect(-D.x0, -80, D.largura, y + 80); ctx.clip(); corpo(f.para); ctx.restore(); olhos(L);
      const w = ctx.createLinearGradient(0, y - 46, 0, y + 8), a = 0.55 * Math.sin(u * Math.PI); w.addColorStop(0, 'rgba(255,255,255,0)'); w.addColorStop(1, 'rgba(255,240,190,' + a.toFixed(3) + ')');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.ellipse(MEIO, y, 210, 42, 0, 0, 7); ctx.clip(); ctx.fillStyle = w; ctx.fillRect(100, y - 46, 544, 54); ctx.restore();
    } else {   // volta: a peça do robô some enquanto a que voa aparece por cima; voa: o contrário, no fim
      const m = f.k === 'volta' ? entre(u / 0.25, 0, 1) : f.k === 'voa' ? entre((u - 0.78) / 0.22, 0, 1) : u;
      corpo(L); corpo(f.para, m); olhos(L);
    }
    if (this.brilha > 0) { ctx.globalCompositeOperation = 'lighter'; corpo(this.visto, this.brilha * 0.3); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
  }
  // A peça entre a bancada e o corpo do robô.
  voando(ctx, p, A, f) {
    const u = Math.min(1, f.t / f.d), i = f.k === 'voa' ? u : 1 - u, l = this.itens(), n = l.findIndex((q) => q.campo === f.campo && q.id === f.id);
    if (n < 0 || !f.ini) return;
    const q = l[n], v = this.vagas.get(this.chave(q)), b = this.lugar(p, q, n, l.length, SOBE * (v ? v.luz : 1)), r = pecaRobo('f-' + this.peca(f.campo, f.id)), o = this.icone(q, this.visto.luz);
    const k = lento(Math.min(1, i / 0.9)), e = Math.max(r[2] / o.w, r[3] / o.h) * A.s, w1 = o.w * e, h1 = o.h * e, x1 = A.x + (r[4] + r[2] / 2) * A.s, y1 = A.y + (r[5] + r[3] / 2) * A.s;
    const w = b.w + (w1 - b.w) * k, h = b.h + (h1 - b.h) * k, x = b.x + b.w / 2 + (x1 - b.x - b.w / 2) * k, y = b.y + b.h / 2 + (y1 - b.y - b.h / 2) * k - Math.sin(k * Math.PI) * H * 0.08;
    ctx.globalAlpha = i > 0.78 ? 1 - (i - 0.78) / 0.22 : 1; ctx.drawImage(o.c, x - w / 2, y - h / 2, w, h); ctx.globalAlpha = 1;
  }
  // Plaquinhas das partes, ligadas ao robô por uma linha.
  desenharPlacas(ctx, ui, p, A) {
    const K = p.f.estilo.paleta.contorno, cor = p.f.garagem.oficina.corContorno, tam = 32, h = 54;
    this.placas = ORDEM.map((id) => {
      const q = this.F.partes[id], e = id === this.parte, w = Math.ceil(ui.largura(q.nome, tam)) + 44, xd = A.cx - 300 * A.s, x = xd - w, y = A.y + q.mira[1] * A.s - h / 2, xm = A.x + q.mira[0] * A.s;
      ctx.strokeStyle = e ? cor : 'rgba(243,226,189,.5)'; ctx.lineWidth = e ? 5 : 3; ctx.setLineDash(e ? [] : [7, 8]);
      ctx.beginPath(); ctx.moveTo(xd + 4, y + h / 2); ctx.lineTo(xm, y + h / 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(xm, y + h / 2, e ? 8 : 5, 0, 7); ctx.fill();
      ui.colar(ctx, ui.peca('ofr-placa|' + q.nome + e, w, h, 5, (c) => {
        caminhoRetanguloArredondado(c, 0, 0, w, h, 13); c.fillStyle = e ? cor : 'rgba(36,26,18,.88)'; c.fill(); c.lineWidth = 4; c.strokeStyle = K; c.stroke();
        ui.escrita(c, q.nome, w / 2, h / 2 + 2, tam, e ? K : '#f3e2bd', null);
      }), x, y);
      return { x, y, w, h, parte: id };
    });
  }
  bancada(ctx, g, p, ui) {
    const b = this.bancadaDe(p), K = p.f.estilo.paleta.contorno, cor = p.f.garagem.oficina.corContorno, y0 = H - b.altura, m = p.f.ui.margem.x, tab = y0 + 14 + b.peca, o = p.f.textos.oficinaRobo;
    ui.colar(ctx, ui.peca('ofb', W, b.altura, 0, (c) => g.oficina.pintarMadeira(c, p, b, y0, tab)), 0, y0);
    const l = this.itens(), f = this.fila[0];
    for (const v of this.vagas.values()) {
      const q = v.q, r = this.caixa(p, v.i, v.n), i = this.icone(q, this.visto.luz), k = this.lugar(p, q, v.i, v.n, SOBE * v.luz), usa = this.emUso(p, q), tem = p.progresso.temRobo(q.campo, q.id);
      // no robô (ou voando): fica só a sombra dela na prateleira
      const pc = this.peca(q.campo, q.id), voando = f && f.ini && f.campo === q.campo && f.id === q.id && (f.k === 'voa' || f.k === 'volta'), fora = pc && (voando || this.visto[q.campo] === q.id);
      if (v.luz > 0) {
        ctx.globalAlpha = v.al * v.luz;
        ui.colar(ctx, ui.peca('ofl|' + Math.round(r.w), r.w + 40, b.peca + 14, 0, (c) => { const z = c.createRadialGradient(r.w / 2 + 20, b.peca - 20, 5, r.w / 2 + 20, b.peca - 20, r.w * 0.62); z.addColorStop(0, 'rgba(255,216,74,.6)'); z.addColorStop(1, 'rgba(255,216,74,0)'); c.fillStyle = z; c.fillRect(0, 0, r.w + 40, b.peca + 14); }), r.x - 20, y0 + 2);
      }
      ctx.globalAlpha = v.al * (fora ? 0.3 : 1); ctx.drawImage(fora ? i.escuro : i.c, k.x, k.y, k.w, k.h);
      if (v.ic !== i) { v.icAntes = v.ic; v.tTroca = this.t; v.ic = i; }   // a luz (ou o olho) mudou: os outros visores trocam aos poucos
      const m = v.icAntes ? 1 - (this.t - v.tTroca) / 0.22 : 0;
      if (m > 0) { ctx.globalAlpha = v.al * m; ctx.drawImage(v.icAntes.c, k.x, k.y, k.w, k.h); } else v.icAntes = null;
      ctx.globalAlpha = v.al;
      const s = usa ? o.emUso : tem ? (q.preco ? o.seu : o.gratis) : String(q.preco), gema = !tem, w = Math.ceil(ui.largura(s, 28)) + (gema ? 66 : 30), h = 42, c1 = usa ? '#8fdc6a' : v.f && v.fica ? cor : '#f3e2bd';
      ui.colar(ctx, ui.peca('ofr-etq|' + s + '|' + c1, w, h, 4, (c) => {
        caminhoRetanguloArredondado(c, 0, 0, w, h, 10); c.fillStyle = c1; c.fill(); c.lineWidth = 4; c.strokeStyle = K; c.stroke();
        if (gema) diamante(c, p.f.estilo, 27, h / 2, 27);
        ui.escrita(c, s, w - 15, h / 2 + 2, 28, K, null, 'right');
      }), r.x + r.w / 2 - w / 2, tab + 8);
      ctx.globalAlpha = 1;
    }
    this.faixa(ctx, g, p, ui, l, y0 - b.faixa - 8);
  }
  // Tira fina acima da bancada: nome da opção, situação e os botões.
  faixa(ctx, g, p, ui, l, y) {
    const t = p.f.textos, o = t.oficinaRobo, d = t.dicas, K = p.f.estilo.paleta.contorno, h = this.bancadaDe(p).faixa, q = this.prova || l[this.foco], usa = !this.prova && this.emUso(p, q), tem = p.progresso.temRobo(q.campo, q.id);
    const caro = !tem && g.saldo(p) < q.preco, meio = this.recado ? [this.recado.s, '#b3261e'] : this.prova ? [o.ficouBom, '#1f5d0c'] : usa ? [o.noRobo, '#1f5d0c'] : null;
    const bts = ui.dedo ? [] : [...(usa ? [] : [['A', this.prova ? d.comprar : tem ? d.usar : o.experimentar, this.prova && caro ? '#c9b68c' : '#8fdc6a', 'confirmar']]), ['B', this.prova ? t.oficina.devolver : d.voltar, '#e8d3a6', 'voltar']];
    const tam = 36, lb = (s) => ui.largura(s, tam - 4) + 84, larg = Math.ceil(28 + ui.largura(q.nome, tam) + 30 + (meio ? ui.largura(meio[0], tam - 4) + 30 : 0) + bts.reduce((s, x) => s + lb(x[1]) + 12, 0) + 4), x0 = Math.round((W - larg) / 2);
    this.zonas = [];
    ui.colar(ctx, ui.peca('ofr-faixa|' + [q.nome, meio, bts, ui.teclado].join('|'), larg, h, 6, (c) => {
      caminhoRetanguloArredondado(c, 0, 0, larg, h, 18); c.fillStyle = '#f3e2bd'; c.fill(); c.lineWidth = 5; c.strokeStyle = K; c.stroke();
      let x = 28;
      ui.escrita(c, q.nome, x, h / 2 + 2, tam, K, null, 'left'); x += ui.largura(q.nome, tam) + 30;
      if (meio) { ui.escrita(c, meio[0], x, h / 2 + 2, tam - 4, meio[1], null, 'left'); x += ui.largura(meio[0], tam - 4) + 30; }
      for (const [b, s, cor] of bts) {
        const w = lb(s);
        caminhoRetanguloArredondado(c, x, 9, w, h - 18, 14); c.fillStyle = cor; c.fill(); c.lineWidth = 4; c.strokeStyle = K; c.stroke();
        if (ui.teclado) { caminhoCirculo(c, x + 32, h / 2, 19); c.fillStyle = '#fff3dc'; c.fill(); c.lineWidth = 3; c.stroke(); ui.escrita(c, b === 'A' ? '↵' : '⌫', x + 32, h / 2 + 1, 24, K, null); } else ui.pintarBotaoControle(c, b, x + 32, h / 2, 21);
        ui.escrita(c, s, x + 62, h / 2 + 2, tam - 4, K, null, 'left'); x += w + 12;
      }
    }), x0, y);
    let x = larg - 4;
    for (const [, s, , acao] of [...bts].reverse()) { const w = lb(s); x -= w + 12; this.zonas.push({ x: x0 + x + 12, y, w, h, acao }); }
  }

  // ------------------------------------------------------------ mouse
  lerMouse(g, p) {
    const m = g.oficina.pegarMouse(p);
    if (!m) return null;
    this.ponteiro = m;
    const dentro = (z) => m.x >= z.x && m.x <= z.x + z.w && m.y >= z.y && m.y <= z.y + z.h;
    if (m.y > H - this.bancadaDe(p).altura) {
      const l = this.itens(), i = l.findIndex((q, k) => { const r = this.caixa(p, k, l.length); return m.x >= r.x && m.x < r.x + r.w; });
      if (i < 0) return null;
      if (m.clique) return { item: this.chave(l[i]), toque: m.toque };
      if (!this.prova && !this.ocupado && !this.guardado) { this.foco = i; }
      return null;
    }
    if (!m.clique) return null;
    for (const z of this.zonas) if (dentro(z)) return z.acao;
    for (const z of this.placas) if (dentro(z)) return { parte: z.parte };
    const A = this.area(p), x = (m.x - A.x) / A.s, y = (m.y - A.y) / A.s;
    if (x < 110 || x > 640 || y < 0 || y > PES) return null;
    return { parte: y < 205 ? 'cabeca' : y < 348 && x > 250 && x < 494 ? 'olhos' : y < 392 ? 'cabeca' : y < 450 || x < 185 || x > 560 ? 'costas' : 'cor' };
  }
}

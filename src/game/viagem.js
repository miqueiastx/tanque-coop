// ============================================================================
// VIAGEM 3D PELO MAPA (v0.43.0): o veículo do jogador anda de verdade pela estrada pintada, virando nas curvas.
//   Viagem      o veículo na estrada: movimento, marcas, poeira, sumir atrás do morro. Usada nos filmes (filme-atores.js)
//   TelaViagem  a viagem inteira, depois do filme da vitória e antes do resultado (v0.48.0)
//   prepararViagem / abrirFolha / soltarViagem   a folha de figuras do veículo: baixa quando a fase começa, abre no fim dela
// Tatu, Lebre e Jabuti: folha de giro (65 poses de um lado; o outro é o espelho) com o robô do jogador na escotilha.
// Titã (v0.47.2): folha com os passos, feita no aparelho com as peças compradas (worker, fora da luta); enquanto não fica pronta, a reserva. Ela anda junto com o chão, por isso o pé de apoio não escorrega.
// Números e estradas: data/viagem.js e data/mapa-fases.js. Direções em radianos no chão, 0 = para a direita.
// ============================================================================
import { imagem } from '../engine/imagens.js';
import { texto } from '../engine/desenho.js';
import { visualRobo, chaveVisual, fichaVisual, listasRobo, quandoGuardar, mandarFazer, fotosPadrao, pintarCorpo, roboPronto, CAIXA_CORPO } from '../engine/robo.js';
import { fazerFiguras, soltarFigura, obrasPausadas } from '../engine/robo-obra.js';
import { aoLimparGraficos } from '../engine/graficos.js';
import { tem3d } from '../engine/tem-3d.js';
import { pintarNetuno } from '../engine/arte-netuno.js';
import { pecasDe } from './equipar.js';

const SP = Math.sin(32 * Math.PI / 180), CP = Math.cos(Math.PI / 6), SN = 0.5, VOLTA = 2 * Math.PI;   // inclinação da câmera: da estrada; das folhas
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mist = (a, b, k) => a + (b - a) * k, suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
const curva = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
const falta = (a, b) => ((b - a + Math.PI) % VOLTA + VOLTA) % VOLTA - Math.PI, gira = (a, b, m) => a + lim(falta(a, b), -m, m);

// ---------------------------------------------------------------- folhas (uma de cada vez na memória)
export const folhas = { id: null, estado: 'vazia', blob: null, img: null, k: 1, bytes: 0, ms: 0, robo: null, voltas: null, chave: null, tita: null, rota: null };   // estado: vazia, baixando, guardada, abrindo, pronta, falhou
let pedido = 0, obra = null;
const negadas = new Set();   // folhas do Titã que este aparelho não conseguiu fazer: vale a reserva

// A fase começou: baixa a folha do veículo (ainda fechada: só o arquivo, nada de memória de imagem).
export function prepararViagem(p, id) {
  const F = p.f.viagem.folhas[id];
  if (!F) { soltarViagem(true); return; }
  if (folhas.id === id && folhas.estado !== 'falhou' && folhas.estado !== 'vazia') return;
  soltarViagem(true);
  if (F.voa) { folhas.id = id; folhas.estado = 'pronta'; return; }   // Netuno: os quadros dele já estão na memória
  const eu = pedido, t0 = performance.now(); folhas.id = id; folhas.estado = 'baixando';
  fetch(F.arquivo).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then((b) => { if (eu !== pedido) return; folhas.blob = b; folhas.bytes = b.size; folhas.ms = Math.round(performance.now() - t0); folhas.estado = 'guardada'; if (folhas.querAbrir) abrirFolha(p); })
    .catch((e) => { if (eu === pedido) { folhas.estado = 'falhou'; console.warn('Viagem: a folha não chegou: ' + e); } });
}
// A fase acabou: abre a folha (fora da linha principal) e manda fazer o robô da escotilha. No perfil Leve, metade do tamanho.
export function abrirFolha(p, rota) {
  folhas.querAbrir = true; if (rota) folhas.rota = rota;
  if (folhas.estado === 'guardada') {
    const eu = pedido, F = p.f.viagem.folhas[folhas.id], k = p.qualidade.perfil === 'leve' ? 0.5 : 1;
    folhas.estado = 'abrindo';
    createImageBitmap(folhas.blob, k < 1 ? { resizeWidth: Math.round(F.largura * k), resizeHeight: Math.round(F.altura * k), resizeQuality: 'high' } : {})
      .then((b) => { if (eu !== pedido) { b.close(); return; } folhas.img = b; folhas.k = k; folhas.estado = 'pronta'; })
      .catch((e) => { if (eu === pedido) { folhas.estado = 'falhou'; console.warn('Viagem: a folha não abriu: ' + e); } });
  }
  const F = folhas.id && p.f.viagem.folhas[folhas.id]; folhas.comRobo = !!F && !F.passos && !F.voa; pedirRobo(p);
}
// Chamada a cada quadro por partida.atualizar: na luta as obras ficam paradas; assim que podem, a folha do robô é feita.
export function pedirRobo(p) {
  if (folhas.querAbrir && folhas.id && !folhas.comRobo && !obrasPausadas()) { pedirTita(p); return; }
  if (!folhas.querAbrir || !folhas.comRobo || obrasPausadas()) return;
  const L = visualRobo(), k = chaveVisual(L);
  if (folhas.chave === k) return;
  soltarRobo(); folhas.chave = k;
  const esta = obra = mandarFazer(L, ['giro']);
  esta.pronto.then((r) => {
    if (obra !== esta) { if (r) soltarFigura(r.giro); return; }
    obra = null; folhas.robo = r && r.giro;
    if (!r) { if (esta.parado) folhas.chave = null; else fotosPadrao(true).then((v) => { folhas.voltas = v; }); }
  });
}
// As direções (de 0 a n - 1) que uma estrada usa: a viagem é feita uma vez sem desenhar, com dois passos de tempo.
export function direcoesDe(p, rota, n) {
  const usa = new Set();
  for (const dt of [1 / 60, 1 / 25]) {
    const v = new Viagem(p, { rota, id: 'tita', dur: null, calmo: true, leve: true });
    for (let i = 0; i < 60 / dt && !v.chegou; i++) { usa.add(direcao(v.ang, n)); v.andar(dt); } usa.add(direcao(v.ang, n));
  }
  return [...usa].sort((a, b) => a - b);
}
const direcao = (ang, n) => ((Math.round(ang / VOLTA * n) % n) + n) % n;
function pedirTita(p) {
  const F = p.f.viagem.folhas[folhas.id], M = p.tanque.ficha.visual.montagem, leve = p.qualidade.perfil === 'leve', L = visualRobo();
  if (!tem3d || !folhas.rota || !M || !p.tanque.ficha.visual.robo3d || p.tanque.ficha.id !== folhas.id) return;   // sem 3D (Xbox): fica a reserva
  const chave = [folhas.rota, M.nivel, M.lanca, M.blindagem, M.motor, leve, chaveVisual(L)].join('|');
  if (folhas.chave === chave || negadas.has(chave)) return;
  soltarRobo(); folhas.chave = chave;
  const T = p.f.viagem.tita, direcoes = direcoesDe(p, folhas.rota, F.direcoes), q = leve ? T.leve : direcoes.length > T.muitas.mais ? T.muitas : T;
  const esta = obra = fazerFiguras({ v: fichaVisual(L), listas: listasRobo(), quais: { viagem: { niveis: { arma: M.nivel, lanca: M.lanca, blindagem: M.blindagem, motor: M.motor }, direcoes, passos: q.passos, porUnidade: q.porUnidade } } }, T.espera);
  esta.pronto.then((r) => {
    if (obra !== esta) { if (r) soltarFigura(r.viagem); return; }
    obra = null;
    if (r) { folhas.tita = r.viagem; if (folhas.img) { folhas.img.close(); folhas.img = null; folhas.estado = 'guardada'; } } else   // a reserva sai da memória
      if (esta.parado) folhas.chave = null; else negadas.add(chave);
  });
}
function soltarRobo() { if (obra) { const o = obra; obra = null; o.parar(); } soltarFigura(folhas.robo); folhas.robo = null; soltarFigura(folhas.tita); folhas.tita = null; folhas.chave = null; }
// Saiu da viagem: a imagem aberta sai da memória. tudo = o arquivo também (outro veículo, ou de volta aos menus).
export function soltarViagem(tudo) {
  folhas.querAbrir = false; soltarRobo();
  if (folhas.estado === 'abrindo') pedido++;
  if (folhas.img) { folhas.img.close(); folhas.img = null; }
  if (tudo) { pedido++; folhas.blob = null; folhas.id = null; folhas.estado = 'vazia'; folhas.bytes = 0; } else if (folhas.blob) folhas.estado = 'guardada';
}
export const viagemPronta = (id) => folhas.id === id && (folhas.estado === 'pronta' || !!folhas.tita);
export const memoriaViagem = () => (folhas.img ? folhas.img.width * folhas.img.height * 4 : 0) + [folhas.robo, folhas.tita].reduce((n, f) => n + (f ? f.canvas.width * f.canvas.height * 4 : 0), 0);
aoLimparGraficos(() => { soltarRobo(); negadas.clear(); });
quandoGuardar((k) => { if (k === 'giro' && !folhas.robo && !obra) folhas.chave = null; });

// ---------------------------------------------------------------- a estrada: um ponto por pixel andado
const estradas = new Map();
export function estradaDe(p, rota) {
  if (estradas.has(rota)) return estradas.get(rota);
  const R = p.f.mapaFases.estradas[rota], Q = R.pontos, V = []; let s = 0, l = null;
  for (let i = 0; i < Q.length - 1; i++) {
    const a = Q[Math.max(0, i - 1)], b = Q[i], c = Q[i + 1], d = Q[Math.min(Q.length - 1, i + 2)];
    for (let k = 0; k <= 200; k++) { const q = [curva(a[0], b[0], c[0], d[0], k / 200), curva(a[1], b[1], c[1], d[1], k / 200)]; if (l) s += Math.hypot(q[0] - l[0], q[1] - l[1]); l = q; while (V.length <= s) V.push(q); }
  }
  const perto = ([x, y]) => { let m = 0, d = 1e9; V.forEach((q, i) => { const e = Math.hypot(q[0] - x, q[1] - y); if (e < d) { d = e; m = i; } }); return m; };
  const E = { R, V, fim: V.length - 1, some: R.morro ? perto(R.morro[0]) : Infinity, volta: R.morro ? perto(R.morro[1]) : Infinity };
  estradas.set(rota, E); return E;
}

// ---------------------------------------------------------------- o veículo na estrada
export class Viagem {
  // o = { rota, id do veículo, dur: segundos até chegar (null = a estrada inteira, sem pressa), calmo, leve }
  constructor(p, o) {
    this.p = p; this.F = p.f.viagem; this.f = this.F.folhas[o.id]; this.tita = !!this.f.passos; this.calmo = o.calmo; this.leve = o.leve;
    this.E = estradaDe(p, o.rota); this.po = []; this.marcas = []; this.aoPisar = null;
    // a estrada inteira não cabe no tempo do plano: começa mais adiante, já andando
    let ini = 0;
    if (o.dur && this.leva(0) > o.dur) { let a = 0, b = this.E.fim - 40; while (b - a > 4) { const m = (a + b) / 2; if (this.leva(m) > o.dur) a = m; else b = m; } ini = b; if (ini > this.E.some - 45 && ini < this.E.volta + 40) ini = this.E.volta + 40; }
    this.comecar(ini);
  }
  leva(ini) { this.comecar(ini); while (!this.chegou && this.t < 60) this.andar(1 / 30); return this.t; }
  comecar(s) {
    const E = this.E, F = this.F; this.ini = this.s = s; this.t = 0; this.v = s > 0 ? F.velocidade[this.tita ? 'tita' : 'tanque'] * 0.8 : 0; this.m = 0; this.pe = 0; this.treme = 0; this.inc = 0; this.vInc = 0; this.chegou = false;
    this.ang = this.rumo(lim(s, 10, E.fim), 16); this.onde();
  }
  pt(s) { const V = this.E.V, q = lim(s, 0, V.length - 1.001), i = q | 0, k = q - i; return [mist(V[i][0], V[i + 1][0], k), mist(V[i][1], V[i + 1][1], k)]; }
  // Da roda de trás à roda da frente, com as duas na estrada: é o que faz a curva parecer de verdade.
  rumo(s, e) { const a = this.pt(s - e), b = this.pt(s + e); return Math.atan2(-(b[1] - a[1]) / SP, b[0] - a[0]); }
  escala(y) { const T = this.F.tamanho; return (T.longe + (T.perto - T.longe) * lim((y - T.yLonge) / (T.yPerto - T.yLonge), 0, 1)) * (this.E.R.escala || 1); }
  onde() { [this.x, this.y] = this.pt(this.s); this.e = this.escala(this.y); const E = this.E; this.oculto = this.s > E.some + 10 && this.s < E.volta; this.alto = this.oculto ? Math.sin(Math.PI * (this.s - E.some) / (E.volta - E.some)) : 0; this.dir = Math.cos(this.ang) < 0 ? -1 : 1; }
  // Só o movimento (também serve para medir quanto a estrada demora).
  andar(dt) {
    const F = this.F.velocidade, oc = this.oculto, e = this.e, resta = this.E.fim - this.s, normal = this.tita ? F.tita : F.tanque, max = oc ? Math.min(F.escondido, Math.sqrt(normal * normal + 16 * Math.max(0, this.E.volta - 40 - this.s) / e)) : normal; this.t += dt;   // atrás do morro corre, e já freou quando reaparece
    const fecha = Math.abs(falta(this.rumo(this.s + 14, 10), this.rumo(this.s + 46, 10)));   // a curva que vem
    const quer = this.t < (this.ini > 0 ? 0 : F.espera) ? 0 : Math.min(max - Math.min(1.1, fecha * 0.9), Math.sqrt(Math.max(0, resta / e * 2.2)) + 0.05), antes = this.v;
    this.v += lim(quer - this.v, -3.2 * dt, 1.7 * dt * (oc ? 4 : 1)); if (this.v > max) this.v = Math.max(max, this.v - 9 * dt);
    this.s = Math.min(this.E.fim, this.s + this.v * e * dt); this.m += this.v * dt; this.chegou = this.s >= this.E.fim - 2;
    if (this.tita) {   // o passo segue o chão: o que o quadro andou na tela, medido no chão de verdade
      const era = this.pe; this.pe += this.v * dt / Math.hypot(Math.cos(this.ang), Math.sin(this.ang) * SP) / this.f.tamanho / this.f.porVolta;
      this.pisou = Math.floor(this.pe * 2) !== Math.floor(era * 2) && !oc ? (Math.floor(this.pe * 2) % 2 ? -1 : 1) : 0;
    }
    this.ang = gira(this.ang, this.rumo(lim(this.s, 1, this.E.fim - 1), e * 1.05), oc ? 9 : dt * 1.9);   // escondido atrás do morro ele é rápido: já sai virado para a estrada
    this.vInc += ((-(this.v - antes) / Math.max(dt, 0.001) * 0.022 - this.inc) * 90 - this.vInc * 9) * dt; this.inc += this.vInc * dt;
    this.onde();
  }
  neve(x) { return !this.E.R.noite && x > 850 && x < 1200; }
  passo(dt) {
    if (this.chegou) { this.v = Math.max(0, this.v - 6 * dt); this.t += dt; this.inc *= Math.exp(-dt * 6); } else this.andar(dt);
    this.treme *= Math.exp(-dt * 9);
    const { x, y, e, ang, po, oculto: oc } = this, c = Math.cos(ang), s = Math.sin(ang) * SP, nx = -Math.sin(ang), ny = -Math.cos(ang) * SP, asf = this.E.R.noite, cor = this.neve(x) ? '#f4f7fb' : asf ? '#a9a49c' : '#d9b98a', n = this.leve ? 0.5 : 1;
    if (this.f.voa) { const k = this.dir - (this.vira ?? this.dir); this.vira = (this.vira ?? this.dir) + lim(k, -5 * dt, 5 * dt); }
    else if (this.tita) {
      if (this.pisou && !this.chegou) {
        const l = this.pisou, fx = x + c * e * 0.72 + nx * e * 0.5 * l, fy = y - s * e * 0.72 + ny * e * 0.5 * l; this.treme = this.calmo ? 0 : 1; if (this.aoPisar) this.aoPisar();
        this.marcas.push({ pe: true, x: fx, y: fy, a: ang, e }); for (let i = 0; i < 6 * n; i++) po.push({ x: fx + (Math.random() - 0.5) * e * 0.9, y: fy + (Math.random() - 0.2) * e * 0.3, t: 0.15, r: e * (0.13 + Math.random() * 0.14), cor, a: 0.42 });
      }
    } else {
      const u = this.marcas[this.marcas.length - 1];
      if (!oc && this.v > 0.05 && (!u || this.m - u.m > 0.11)) this.marcas.push({ x: x - c * e * 1.2, y: y + s * e * 1.2, nx: nx * e * 0.86, ny: ny * e * 0.86, m: this.m });
      if (this.v > 0.4 && !oc && Math.random() < dt * 34 * n) { const l = Math.random() < 0.5 ? -1 : 1; po.push({ x: x - c * e * 1.6 + nx * e * 0.86 * l, y: y + s * e * 1.6 + ny * e * 0.86 * l, t: 0, r: e * (0.2 + Math.random() * 0.2), cor, a: 0.42 }); }
    }
    // quanto dele aparece: some atrás do morro e volta, com uma nuvem de poeira
    const E = this.E; this.some = E.some === Infinity ? 1 : Math.max(1 - suave((this.s - E.some + 22) / 34), suave((this.s - E.volta + 34) / 30));
    if (this.some > 0.02 && this.some < 0.98 && !this.chegou) for (this.nuvem = (this.nuvem || 0) + dt * (this.leve ? 30 : 60); this.nuvem >= 1; this.nuvem--) po.push({ x: x + (Math.random() - 0.5) * e * 3.4, y: y - Math.random() * e * 2.2, t: 0.1, r: e * (0.45 + Math.random() * 0.5), cor: asf ? '#6f7488' : x < 1300 ? '#f4f7fb' : '#d8c6a4', a: 0.5 });
    let j = 0; for (const q of po) { q.t += dt / 1.3; q.y -= dt * 5; if (q.t < 1) po[j++] = q; } po.length = j;
  }
  // g já está em px da pintura.
  desenhar(g) {
    const { x, y, e, ang } = this, some = this.some ?? 1, atras = Math.sin(ang) > 0 || (some < 1);
    g.save(); g.imageSmoothingQuality = 'high'; this.desenharMarcas(g);
    if (!atras) this.poeira(g);
    if (some > 0.02) {
      const a0 = g.globalAlpha; g.save(); g.globalAlpha = a0 * some;
      g.save(); g.fillStyle = 'rgba(30,18,10,.36)'; g.translate(x + e * 0.1, y + e * 0.2); g.scale(1, SP); g.rotate(-ang); g.beginPath();
      if (this.tita || this.f.voa) g.ellipse(0, 0, e * 1.35, e * (this.f.voa ? 0.7 : 1.15), 0, 0, 7); else g.roundRect(-e * 1.72, -e * 1.14, e * 3.44, e * 2.28, e * 0.3); g.fill(); g.restore();
      if (this.f.voa) this.desenharVoo(g, x, y); else if (this.tita) this.desenharTita(g, x, y + e * 0.1); else this.desenharTanque(g, x, y + e * 0.12 + Math.sin(this.m * 9) * e * 0.012 * lim(this.v, 0, 1), e * 1.33, this.m / 1.33, Math.sin(this.t * 0.8) * 0.3);
      g.restore();
    }
    if (atras) this.poeira(g);
    g.restore();
  }
  desenharMarcas(g) {
    const e = this.e; g.strokeStyle = g.fillStyle = this.E.R.noite ? 'rgba(12,10,24,.30)' : 'rgba(60,38,22,.33)'; g.lineWidth = e * 0.07; g.lineCap = 'butt';
    if (!this.tita) { g.beginPath(); for (const m of this.marcas) for (const l of [-1, 1]) { g.moveTo(m.x + m.nx * l * 0.7, m.y + m.ny * l * 0.7); g.lineTo(m.x + m.nx * l * 1.3, m.y + m.ny * l * 1.3); } g.stroke(); return; }
    for (const m of this.marcas) { g.save(); g.translate(m.x, m.y); g.scale(1, SP); g.rotate(-m.a); g.beginPath(); g.roundRect(-m.e * 0.5, -m.e * 0.32, m.e, m.e * 0.64, m.e * 0.15); g.fill(); g.restore(); }
  }
  poeira(g) { const a = g.globalAlpha; for (const q of this.po) { g.globalAlpha = a * q.a * Math.max(0, 1 - q.t); g.fillStyle = q.cor; g.beginPath(); g.arc(q.x, q.y, q.r * (1 + q.t * 2.4), 0, 7); g.fill(); } g.globalAlpha = a; }

  // Netuno (v0.54.0): voa baixo por cima da estrada; na curva, vira de lado passando de frente.
  desenharVoo(g, x, y) {
    const e = this.e, f = this.f, k = e * f.tamanho / 100, v = this.vira ?? this.dir, t = this.t;
    g.translate(x, y - e * f.altura + Math.sin(t * 2.6) * e * 0.12); g.rotate(-this.inc * v * 0.5 - (Math.sin(this.ang) * 0.12) * Math.sign(v)); g.scale((Math.abs(v) < 0.12 ? 0.12 * Math.sign(v || 1) : v) * k, k);
    pintarNetuno(g, { pecas: this.pecas || (this.pecas = pecasDe(this.p.f.veiculos[folhas.id], this.p.progresso ? this.p.progresso.niveis(folhas.id) : null)), helice: t * 14, ventre: 0.15, piloto: [0, t % 3.4 < 0.12 ? 'fechado' : 'aberto'] });
  }

  // Pose n da folha, com o ponto (ox, oy) em 0,0. Folha pela metade (Leve): só muda o tamanho do recorte.
  pose(g, n, k) { const f = this.f, z = folhas.k, w = f.quadro[0], h = f.quadro[1]; g.drawImage(folhas.img, n % f.colunas * w * z, Math.floor(n / f.colunas) * h * z, w * z, h * z, -f.pe[0] * k, -f.pe[1] * k, w * k, h * k); }
  desenharTita(g, x, y) {
    const certa = folhas.tita, f = certa ? certa.ficha : this.f, z = certa ? 1 : folhas.k, img = certa ? certa.canvas : folhas.img, n = f.direcoes, anda = this.v > 0.12 && !this.chegou;
    if (!img) return;
    let d = direcao(this.ang, n); for (let i = 1; !f.quadros[d] && i < n; i++) { const a = (d + i) % n, b = (d - i + n) % n; if (f.quadros[a]) d = a; else if (f.quadros[b]) d = b; }   // direção que a folha não tem: a mais perto
    const q = f.quadros[d][anda ? Math.round(((this.pe % 1) + 1) % 1 * f.passos) % f.passos : f.passos], k = this.e * this.f.tamanho / f.porUnidade;
    g.drawImage(img, q[0] * z, q[1] * z, q[2] * z, q[3] * z, x + q[4] * k, y + q[5] * k, q[2] * k, q[3] * k);
  }
  // K = px por unidade do tanque; m = quanto a esteira já andou; olha = para onde o robô vira a cabeça.
  desenharTanque(g, x, y, K, m, olha) {
    const f = this.f; let a = Math.atan2(Math.sin(this.ang), Math.cos(this.ang)); const esp = Math.cos(a) < 0; if (esp) a = Math.atan2(Math.sin(a), -Math.cos(a));
    const ca = Math.cos(a), sa = Math.sin(a), P = (X, Y, Z) => [(X * ca + Z * sa) * K, -(Y * CP - (-X * sa + Z * ca) * SN) * K];
    g.translate(x, y); if (esp) g.scale(-1, 1); g.rotate(-this.inc * ca * 0.6);
    const q = lim((90 - a * 180 / Math.PI) / f.passo, 0, f.poses - 1), i = Math.floor(q), k = K / f.porUnidade;
    const duas = () => { this.pose(g, i, k); if (q - i > 0.08 && i < f.poses - 1) { const b = g.globalAlpha; g.globalAlpha = b * (q - i); this.pose(g, i + 1, k); g.globalAlpha = b; } };
    duas();
    // elos da esteira correndo: no lado visível, rente ao chão, e na ponta virada para a câmera
    g.lineCap = 'round'; g.lineWidth = K * 0.034; g.strokeStyle = 'rgba(190,182,164,.9)'; g.beginPath(); const d = 0.17, o = ((m % d) + d) % d, risco = (u, v) => { g.moveTo(u[0], u[1]); g.lineTo(v[0], v[1]); };
    if (ca > 0.2) for (let X = 0.92 - o; X > -0.98; X -= d) risco(P(X, 0.035, 0.8), P(X, 0.1, 0.8));
    const lado = sa > 0 ? -1 : 1; if (Math.abs(sa) > 0.45) for (const z of [-0.63, 0.63]) for (let Y = 0.1 + (lado < 0 ? o : d - o); Y < 0.5; Y += d) { const X = lado * (1 + Y * 0.36); risco(P(X, Y, z - 0.13), P(X, Y, z + 0.13)); }
    g.stroke();
    // o robô na escotilha: aparece da borda da frente para cima; visto de trás, a tampa fica na frente dele
    const c = P(-0.05, 1.47, 0), R = 0.285 * K; g.save(); g.beginPath(); g.rect(-9 * K, -9 * K, 18 * K, 9 * K + c[1]); g.ellipse(c[0], c[1], R, R * SN, 0, 0, Math.PI); g.clip();
    const h = P(-0.05, 1.84, 0); g.translate(h[0], h[1]); this.desenharRobo(g, a + olha, K * this.F.robo); g.restore();
    if (a > 0.12) { g.save(); g.beginPath(); for (let j = 0; j < 24; j++) { const w = j / 24 * VOLTA, v = Math.sin(w) * 0.31, u = P(-0.36 - v * 0.42, 1.74 + v * 0.95, Math.cos(w) * 0.31); g.lineTo(u[0], u[1]); } g.clip(); duas(); g.restore(); }
  }
  // O robô do jogador com o centro da cabeça em 0,0; u = px por unidade do boneco. Sem a folha dele: as fotos.
  desenharRobo(g, a, u) {
    const f = folhas.robo, v = folhas.voltas, C = CAIXA_CORPO, s = u / 100, cab = -this.F.cabeca * 100;
    if (f) { const i = lim(Math.round((a * 180 / Math.PI - f.de) / f.passo), 0, f.poses - 1), k = u / f.porUnidade; g.drawImage(f.canvas, i % f.colunas * f.larg, Math.floor(i / f.colunas) * f.alt, f.larg, f.alt, -f.cx * k, -f.cy * k, f.larg * k, f.alt * k); return; }
    g.scale(s, s); g.translate(0, -cab);
    if (v) { const i = ((Math.round((a + Math.PI / 2) / (Math.PI / 4)) % 8) + 8) % 8; g.drawImage(v.canvas, i % 4 * v.larg, (i >> 2) * v.alt, v.larg, v.alt, C.x, C.y, C.w, C.h); } else if (roboPronto()) pintarCorpo(g);
  }
}

// O segredo do fim da estrada da ponte (v0.48.0; antes era do filme do Mamute): a pontinha de um tentáculo sai da água da baía. t = segundos desde que ela começa.
function tentaculo(g, t, [x, y]) {
  const k = suave(t / 0.8); if (k <= 0) return;
  g.save(); g.beginPath(); g.rect(x - 80, y - 170, 160, 170); g.clip(); g.strokeStyle = '#3a1f24'; g.lineCap = 'round'; const pts = []; for (let i = 0; i <= 14; i++) { const s = i / 14; pts.push([x + Math.sin(s * 3.1 + t * 2.2) * 32 * s, y + 6 - 128 * k * s + (1 - k) * 40, 15 * (1 - s * 0.72)]); }
  for (const [cor, m] of [['#3a1f24', 4], ['#8a3b45', 0]]) { g.strokeStyle = cor; for (let i = 1; i < pts.length; i++) { g.lineWidth = pts[i][2] * 2 * 0.8 + m; g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke(); } }
  g.fillStyle = '#d9b0a8'; for (let i = 2; i < 13; i += 2) { g.beginPath(); g.arc(pts[i][0] + pts[i][2] * 0.45, pts[i][1], pts[i][2] * 0.3, 0, 7); g.fill(); } g.restore();
  g.strokeStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1; g.globalAlpha = 0.8 * (1 - u) * k; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 12 + 34 * u, 3 + 8 * u, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
}
const SURPRESAS = { tentaculo };

// ---------------------------------------------------------------- a viagem inteira (depois do filme da vitória)
// Faz o papel de uma cena (partida.tocarViagem): atualizar, desenhar, pular, terminou, soltar.
export class TelaViagem {
  constructor(p, rota, id, nome) {
    this.p = p; this.R = p.f.mapaFases.estradas[rota]; this.nome = nome; this.cena = { id: 'viagem' }; this.estado = 'tocando'; this.pulou = true; this.t = this.fim = this.sai = 0;
    this.calmo = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.v = new Viagem(p, { rota, id, dur: null, calmo: this.calmo, leve: p.qualidade.perfil === 'leve' });
    this.v.aoPisar = () => p.sons.tocar(p.f.veiculos[id].sons.passos); this.olho = { x: this.v.x + 40, y: this.v.y - 40 }; this.id = id; this.solta = true;
    this.pintura = imagem(this.R.pintura || p.f.mapaFases.pinturas[0]);
    this.surpresa = p.f.viagem.surpresas[rota] || null; this.tSurpresa = 0;
  }
  get terminou() { return this.estado === 'fim'; }
  get viajando() { return this.estado === 'tocando'; }
  get motor() { return this.estado === 'tocando' && !this.v.tita && !this.v.oculto ? lim(this.v.v / this.p.f.viagem.velocidade.tanque, 0, 1) * 0.8 + 0.1 : 0; }
  pular() { this.estado = 'fim'; }
  soltar() { this.pintura = null; }
  atualizar(dt, ent) {
    if (this.estado === 'fim') return;
    if (this.solta) { if (!ent.segA) this.solta = false; } else if (ent.segA) { this.pular(); return; }   // o A que pulou o filme não pula a viagem: tem de soltar e apertar de novo
    if (!this.pintura.pronta) { this.espera = (this.espera || 0) + dt; if (this.pintura.erro || this.espera > 3) this.pular(); return; }
    const v = this.v, c = this.p.f.viagem.tela; this.t += dt; v.passo(dt);
    const k = 1 - Math.exp(-dt * 2); this.olho.x = mist(this.olho.x, v.x + Math.cos(v.ang) * 40 + (this.tSurpresa ? this.surpresa.olho : 0), k); this.olho.y = mist(this.olho.y, v.y - 40, k);
    if (this.surpresa && (this.tSurpresa || v.s > v.E.fim - this.surpresa.falta)) { if (!this.tSurpresa) this.p.sons.tocar(this.surpresa.som); this.tSurpresa += dt; }
    if (v.chegou) { if (!this.fim) this.p.sons.tocar('garagem_melhoria'); this.fim += dt; if (this.fim > c.nome) this.pular(); }
  }
  desenhar(ctx) {
    const { v, p } = this, c = p.f.viagem.tela, tx = p.f.textos, LG = this.R.largura || 1920; ctx.fillStyle = '#140d08'; ctx.fillRect(0, 0, 1920, 1080); if (!this.pintura || !this.pintura.pronta) return;
    const z = mist(c.zoom, c.zoomFim, suave(this.t / 9)), w = 1920 / z, h = 1080 / z, x = lim(this.olho.x, w / 2, LG - w / 2) - w / 2, y = lim(this.olho.y, h / 2, 1080 - h / 2) - h / 2 + Math.sin(this.t * 60) * v.treme * 1.1;
    ctx.save(); ctx.scale(z, z); ctx.translate(-x, -y); ctx.drawImage(this.pintura.img, 0, 0, LG, 1080); if (this.tSurpresa) SURPRESAS[this.surpresa.desenho](ctx, this.tSurpresa, this.surpresa.em); v.desenhar(ctx); ctx.restore();
    if (this.fim) { ctx.globalAlpha = suave(this.fim / 0.5); texto(ctx, p.f.estilo, tx.viagemParada, 960, 225, 38, { cor: '#ffd23f', titulo: true }); texto(ctx, p.f.estilo, this.nome, 960, 300, 92, { cor: '#fff', titulo: true }); ctx.globalAlpha = 1; }
    const b = c.faixa * suave(this.t / 0.6); ctx.fillStyle = '#140d08'; ctx.fillRect(0, 0, 1920, b); ctx.fillRect(0, 1080 - b, 1920, b);
    if (this.t > 0.6) p.recursosCena(true).dica('A', tx.dicas.pular, p.f.historia.reproducao.ajuda, 0.9);
    const e = Math.max(1 - this.t / 0.35, (this.fim - c.nome + 0.35) / 0.35); if (e > 0) { ctx.globalAlpha = lim(e, 0, 1); ctx.fillRect(0, 0, 1920, 1080); ctx.globalAlpha = 1; }
  }
}

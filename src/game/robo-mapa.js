// ============================================================================
// O ROBÔ NO MAPA DE FASES (v0.39.0): anda pela linha tracejada até a fase escolhida, virando nas curvas.
// A estrada (pontos, morros que escondem) e a ordem dos trechos: data/mapa-fases.js. Tamanho e passo: data/robo.js, "mapa".
// O boneco é 3D, mas a tela só desenha figuras prontas: a folha (16 direções x 8 passos) é feita uma vez por visual,
// num "worker", com o mapa aberto. Sem WebGL (ou enquanto a folha não chega) ele é o robô pintado, de frente.
// ============================================================================
import { aoLimparGraficos } from '../engine/graficos.js';
import { roboMontado, olhosRobo, visualRobo, chaveVisual, opcaoRobo, roboPronto, FOLHA_ROBO } from '../engine/robo.js';

const W = 1920, SP = Math.sin(32 * Math.PI / 180), FRENTE = -Math.PI / 2;   // SP: inclinação da câmera do boneco 3D
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), curva = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
const gira = (a, b, m) => { const d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + lim(d, -m, m); };
const dentro = (l, x, y) => { let r = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [a, b] = l[i], [c, d] = l[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };

// ---------------------------------------------------------------- a folha do boneco 3D (uma guardada: a do visual atual)
export const folha3d = { chave: null, f: null, estado: 'vazia', ms: 0 };   // estado: vazia, fazendo, pronta, falhou
let obra = null;
export function pararFolha() { if (!obra) return; clearTimeout(obra.prazo); if (obra.w) obra.w.terminate(); obra = null; folha3d.estado = 'vazia'; folha3d.chave = null; }
function pedirFolha(p) {
  const cfg = p.f.robo.mapa, L = visualRobo(), k = chaveVisual(L);
  if (folha3d.chave === k) return;
  pararFolha();
  if (folha3d.f && folha3d.f.canvas.close) folha3d.f.canvas.close();
  folha3d.f = null; folha3d.chave = k; folha3d.estado = 'fazendo';
  const v = { cor: opcaoRobo('cor', L.cor).cor, detalhe: cfg.corDetalhe, luz: opcaoRobo('luz', L.luz).cor, olho: Math.max(0, p.f.robo.opcoes.olho.findIndex((o) => o.id === L.olho)), cabeca: L.cabeca, costas: L.costas };
  const t0 = performance.now(), esta = obra = {};
  const fim = (f) => {
    if (obra !== esta) return;
    clearTimeout(esta.prazo); if (esta.w) esta.w.terminate(); obra = null;
    folha3d.f = f; folha3d.estado = f ? 'pronta' : 'falhou'; folha3d.ms = Math.round(performance.now() - t0);
  };
  // sem worker com canvas: faz aqui mesmo (uma vez). Sem WebGL: dá erro e fica o robô pintado.
  const aqui = () => { if (esta.w) { esta.w.terminate(); esta.w = null; } import('../../vendor/robo-3d/robo-3d.min.js').then((m) => { if (obra === esta) m.gerarFolhaEmPartes(v, () => new Promise((r) => setTimeout(r, 40))).then(fim, (e) => { console.warn('Robô do mapa sem 3D: ' + e); fim(null); }); }).catch((e) => { console.warn('Robô do mapa sem 3D: ' + e); fim(null); }); };
  esta.prazo = setTimeout(() => fim(null), cfg.espera * 1000);
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') { aqui(); return; }
  try {
    esta.w = new Worker(new URL('./robo-mapa-gerar.js', import.meta.url), { type: 'module' });
    esta.w.onmessage = (e) => { if (obra === esta) { if (e.data.erro) aqui(); else fim(e.data); } };
    esta.w.onerror = () => { if (obra === esta) aqui(); };
    esta.w.postMessage(v);
  } catch (e) { aqui(); }
}

aoLimparGraficos(() => { pararFolha(); folha3d.f = null; folha3d.estado = 'vazia'; folha3d.chave = null; versao++; });   // a placa de vídeo reiniciou: refaz
let versao = 0;

export class RoboMapa {
  constructor() { this.s = null; this.v = 0; this.ang = FRENTE; this.passo = 0; this.t = 0; this.mistura = 0; this.oculto = 0; }

  // Estrada: um ponto por pixel andado, passando por todos os pontos da ficha. fases[i] = onde fica cada fase.
  montar(p) {
    const mf = p.f.mapaFases, ordem = p.f.ordemMapa, V = [], fases = [0], trechos = [];
    let s = 0, l = null;
    ordem.slice(1).forEach((id, i) => {
      const c = mf.caminho[ordem[i] + '>' + id], a = mf.marcadores[ordem[i]], b = mf.marcadores[id];
      if (!c) { fases.push(fases[i]); return; }
      const Q = [[a.x, a.y], ...c.pontos, [b.x, b.y]], ini = Math.round(s);
      for (let j = 0; j < Q.length - 1; j++) {
        const q0 = Q[Math.max(0, j - 1)], q1 = Q[j], q2 = Q[j + 1], q3 = Q[Math.min(Q.length - 1, j + 2)], n = Math.ceil(Math.hypot(q2[0] - q1[0], q2[1] - q1[1]) * 1.6) + 4;
        for (let k = 0; k <= n; k++) {
          const u = k / n, q = [curva(q0[0], q1[0], q2[0], q3[0], u), curva(q0[1], q1[1], q2[1], q3[1], u)];
          if (l) s += Math.hypot(q[0] - l[0], q[1] - l[1]);
          l = q; while (V.length <= s) V.push(q);
        }
      }
      fases.push(V.length - 1);
      const tr = { ini, fim: V.length - 1, ate: id, sobe: c.jaTracado ? this.perto(V, ini, c.jaTracado) : ini, morros: [] };
      for (const m of c.morros || []) {   // onde a estrada passa atrás do morro
        let e = -1, f = -1; for (let k = ini; k <= tr.fim; k++) if (dentro(m, V[k][0], V[k][1])) { if (e < 0) e = k; f = k; }
        if (e >= 0) tr.morros.push({ ini: e, fim: f, pol: m });
      }
      trechos.push(tr);
    });
    this.V = V; this.fases = fases; this.trechos = trechos;
    for (const t of trechos) {   // caixa do trecho: a linha parada fica pronta numa imagem (figuraLinha)
      t.linha = this.caminhoLinha(t, t.sobe, t.fim); const c = [1e9, 1e9, -1e9, -1e9];
      for (let k = t.sobe; k <= t.fim; k++) { const [x, y] = V[k]; c[0] = Math.min(c[0], x); c[1] = Math.min(c[1], y); c[2] = Math.max(c[2], x); c[3] = Math.max(c[3], y); }
      t.caixa = [Math.floor(c[0]) - 8, Math.floor(c[1]) - 8, Math.ceil(c[2]) + 8, Math.ceil(c[3]) + 8];
    }
  }
  perto(V, ini, [x, y]) { let m = ini, d = 1e9; for (let k = ini; k < V.length; k++) { const e = Math.hypot(V[k][0] - x, V[k][1] - y); if (e < d) { d = e; m = k; } } return m; }
  // Linha do trecho entre a e b, sem o que fica atrás dos morros.
  caminhoLinha(t, a, b) {
    const c = new Path2D(); let ligado = false;
    for (let k = a; k <= b; k += 3) {
      if (t.morros.some((m) => k >= m.ini && k <= m.fim)) { ligado = false; continue; }
      const q = this.V[k]; if (ligado) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); ligado = true;
    }
    return c;
  }
  pt(s) { const V = this.V, q = lim(s, 0, V.length - 1.001), i = q | 0, k = q - i; return [V[i][0] + (V[i + 1][0] - V[i][0]) * k, V[i][1] + (V[i + 1][1] - V[i][1]) * k]; }
  rumo(s, e) { const a = this.pt(s - e), b = this.pt(s + e); return Math.atan2(-(b[1] - a[1]) / SP, b[0] - a[0]); }

  andar(p, sel) {
    if (!this.V) this.montar(p);
    const cfg = p.f.robo.mapa, dt = lim(p.tempo - (this.tempo ?? p.tempo), 0, 0.05), f = this.fases[sel];
    this.tempo = p.tempo; this.t += dt;
    if (this.s === null) this.s = f;
    const d = f - this.s, anda = Math.abs(d) > 1, max = lim(Math.abs(d) / 1.6, cfg.velocidade, cfg.velocidadeLonge);
    if (!anda) this.teto = 0; else this.teto = Math.max(this.teto || 0, max);
    this.v += ((anda ? lim(Math.abs(d) * 3, 70, this.teto) * Math.sign(d) : 0) - this.v) * (1 - Math.exp(-dt * 9));
    if (anda) { const q = this.v * dt; this.s = Math.abs(q) >= Math.abs(d) && q * d > 0 ? f : lim(this.s + q, 0, this.V.length - 1); } else this.s = f;
    this.anda = anda;
    this.ang = gira(this.ang, anda ? this.rumo(this.s, 9) + (this.v < 0 ? Math.PI : 0) : FRENTE, dt * (anda ? 11 : 6));
    this.passo += Math.min(Math.abs(this.v), 480) * dt * cfg.passo / 14;   // correndo muito, as pernas não viram um borrão
    pedirFolha(p);
    this.mistura = lim(this.mistura + (folha3d.estado === 'pronta' ? dt : -dt) / 0.25, 0, 1);
    this.pos = this.pt(this.s);
    this.jeito = lim(Math.abs(this.v) / 160, 0, 1);   // 0 = parado, em cima do marcador; 1 = andando, na estrada
    return this.pos;
  }
  // A câmera vai para a fase escolhida, mas nunca deixa o robô sair da tela.
  camera(alvo, L) { const x = this.pos[0]; return lim(lim(alvo, x - W + 330, x - 330), 0, L - W); }

  // Linha tracejada: aberta bem clara, bloqueada apagada; o pedaço que falta andar corre em amarelo.
  linhas(ctx, aberta, sel, ox) {
    ctx.save(); ctx.translate(ox, 0); ctx.lineCap = ctx.lineJoin = 'round'; ctx.setLineDash([13, 15]);
    for (const t of this.trechos) {
      const a = aberta(t.ate), x0 = this.V[t.sobe][0], x1 = this.V[t.fim][0];
      if (Math.max(x0, x1) + ox < -900 || Math.min(x0, x1) + ox > W + 900) continue;
      const g = this.figuraLinha(t, a, ctx.canvas.width / W); ctx.drawImage(g, t.caixa[0], t.caixa[1], g.width / g.k, g.height / g.k);
    }
    const f = this.fases[sel], d = f - this.s;
    if (Math.abs(d) > 4) {
      ctx.globalAlpha = lim(Math.abs(d) / 60, 0, 1); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 7; ctx.lineDashOffset = -this.t * 70 * Math.sign(d);
      const a = Math.min(f, this.s) | 0, b = Math.max(f, this.s) | 0;
      for (const t of this.trechos) if (t.fim > a && t.ini < b) ctx.stroke(this.caminhoLinha(t, t.ini + 3 * Math.ceil(Math.max(0, a - t.ini) / 3), Math.min(b, t.fim)));
      ctx.lineDashOffset = 0; ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // A linha parada de um trecho, pronta (só é pintada de novo quando a fase abre ou a resolução muda).
  figuraLinha(t, a, k) {
    const ch = a + '|' + k + '|' + versao, [x0, y0, x1, y1] = t.caixa;
    if (t.figura && t.figura.ch === ch) return t.figura;
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.ceil((x1 - x0) * k); c.height = Math.ceil((y1 - y0) * k); c.ch = ch; c.k = k;
    g.scale(k, k); g.translate(-x0, -y0); g.lineCap = g.lineJoin = 'round'; g.setLineDash([13, 15]); g.globalAlpha = a ? 1 : 0.66;
    g.strokeStyle = 'rgba(42,26,16,.55)'; g.lineWidth = 9; g.stroke(t.linha); g.strokeStyle = a ? '#fff3dc' : '#ebe0ca'; g.lineWidth = 5; g.stroke(t.linha);
    return t.figura = c;
  }
  soltar() { if (this.trechos) for (const t of this.trechos) t.figura = null; }   // fora do mapa

  desenhar(ctx, p, ox, morro) {
    const cfg = p.f.robo.mapa, [x0, y0] = this.pos, x = x0 + ox, m = this.jeito, y = y0 + 6 - (1 - m) * 26, e = cfg.altura / 92;
    let atras = null; for (const t of this.trechos) for (const q of t.morros) if (this.s > q.ini - 30 && this.s < q.fim + 30) atras = q;
    if (!atras) { ctx.fillStyle = 'rgba(30,18,10,.35)'; ctx.beginPath(); ctx.ellipse(x, y - 1, 24 * e, 9 * e, 0, 0, 7); ctx.fill(); }
    const f = folha3d.f, k = f ? this.mistura : 0;
    if (k < 1) this.pintado(ctx, x, y, e, 1 - k);
    if (k > 0) {
      const d = ((Math.round(this.ang / (Math.PI / 8)) % 16) + 16) % 16, c = m < 0.12 ? f.passos : Math.floor(this.passo * f.passos) % f.passos, r = 1 + (1 - m) * Math.sin(this.t * 2.4) * 0.008;
      ctx.globalAlpha = k; ctx.drawImage(f.canvas, c * f.larg, d * f.alt, f.larg, f.alt, x - f.peX * e, y - f.peY * e * r, f.larg * e, f.alt * e * r); ctx.globalAlpha = 1;
    }
    if (atras) morro(atras);
  }
  // Robô pintado, de frente (sem WebGL): escorrega pela linha com um balanço.
  pintado(ctx, x, y, e, al) {
    if (!roboPronto() || al <= 0) return;
    const D = FOLHA_ROBO, h = Math.round(D.altura * 0.28), L = visualRobo(), ch = chaveVisual(L);
    if (!this.figura || this.figura.ch !== ch) {
      const c = document.createElement('canvas'); c.width = Math.ceil(D.largura * 0.28); c.height = h;
      const g = c.getContext('2d'), m = roboMontado('f', L); if (!m) return;
      g.imageSmoothingQuality = 'high'; g.scale(0.28, 0.28); g.drawImage(m, 0, 0); g.translate(D.x0, 0); olhosRobo(g, false, L); this.figura = { c, ch };
    }
    const s = e * 0.14 / 0.28, c = this.figura.c;
    ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(Math.sin(this.passo * 6.28) * 0.07 * this.jeito); ctx.scale(s, s); ctx.drawImage(c, -(D.x0 + 372) * 0.28, -722 * 0.28); ctx.restore();
  }
}

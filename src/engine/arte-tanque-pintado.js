// ============================================================================
// TANQUE PINTADO (v0.16.0) — visual.modo = 'pintado' na ficha do tanque (padrão do Tatu).
//
// As peças são RECORTADAS da arte (três vistas laterais da mesma imagem) pelo script
// ferramentas/processar_tanque_pintado.py: casco, torre (com a escotilha), piloto, antena, cano,
// cada roda (polia, roda dentada, roletes e rodas de apoio) e um trecho reto dos elos da esteira.
// Atlas: assets/veiculos/<id>-pintado.webp; medidas em metros: data/veiculos/pecas-pintadas-<id>.js.
//
// Movimento (como nos jogos 2D com tanques em peças):
//   - rodas GIRAM com a velocidade (o giro das rodas da física);
//   - rodas de apoio acompanham a ALTURA das rodas da física (suspensão), até "curso" metros;
//     polia, roda dentada e roletes ficam presos no casco;
//   - ESTEIRA: a textura dos elos CORRE ao longo do caminho em volta das rodas. A parte de cima
//     (polia, roletes, roda dentada) é pré-desenhada UMA vez em "fases" deslocamentos por elo (o
//     quadro só escolhe a fase); a parte de baixo, que segue as rodas de apoio, são poucos trechos
//     retos copiados do mesmo trecho de elos;
//   - v0.22.0: rodas e esteira ficam montadas numa camada pequena do próprio veículo (rodagem.js),
//     refeita só quando ele anda ou a suspensão mexe: parado, é uma cópia só;
//   - cano gira com a mira no pivô do mantelete (recua no tiro); tiro e clarão saem da boca;
//   - piloto se abaixa ao levar dano e pisca (pálpebra por código); antena balança.
// A física, a caixa de colisão e os números do tanque não mudam. O desenho por código fica de
// reserva (src/engine/arte-veiculo.js: chave "Tanques por código" ou visual.modo 'codigo').
// ============================================================================
import { ArteVeiculo, guardarPecas, peca, desenharPeca, registrarTanquePintado, resolucao, versaoArte, soltaDe, configVisual } from './arte-veiculo.js';
import { Rodagem } from './rodagem.js';
import { imagem } from './imagens.js';
import { guardaGraficos } from './graficos.js';
import { figuraDaPeca, quebrar, REDONDO, ROBO } from './destrocos.js';
import { pilotoDe, pintarRobo, pintarCorpo, caixaRobo, versaoRobo, CAIXA_CORPO } from './robo.js';
import { QUADROS_LADO } from './robo-gerar.js';

const DOIS_PI = Math.PI * 2;

// O robô do jogador inteiro, de frente (âncora no meio do corpo). k = metros por px do desenho.
export function roboSolto(k) {
  const C = CAIXA_CORPO, my = -370;
  return peca('robo-solto|' + versaoRobo() + '|' + k.toFixed(6), { x0: C.x * k, y0: (my - C.y - C.h) * k, x1: (C.x + C.w) * k, y1: (my - C.y) * k }, (g) => { g.save(); g.scale(k, -k); g.translate(0, -my); pintarCorpo(g, 'normal'); g.restore(); });
}

// Tangente de fora entre dois círculos (esteira por fora, sentido horário com y para cima).
// Escreve os pontos em c1 e c2 em "o" = [x1, y1, x2, y2]. Raio 0 = ponto.
function tangente(x1, y1, r1, x2, y2, r2, o) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1e-6, ux = dx / L, uy = dy / L;
  const s = Math.max(-1, Math.min(1, (r2 - r1) / L)), c = Math.sqrt(1 - s * s);
  const nx = s * ux + c * uy, ny = s * uy - c * ux;     // normal da esteira para o centro (à direita)
  o[0] = x1 - r1 * nx; o[1] = y1 - r1 * ny; o[2] = x2 - r2 * nx; o[3] = y2 - r2 * ny;
  return o;
}

export class ArteTanquePintado extends ArteVeiculo {
  constructor(ficha, estilo) {
    super(ficha, estilo);
    const P = this.P = this.montar(this.vis.pintado, this.vis.evolucao, this.vis.montagem);
    this.design = 'pintado';
    this.chave = 'tp|' + this.id + '|';   // peças iguais valem para todas as montagens (só a esteira de cima muda: selo)
    guardaGraficos(this);
    this.img = imagem(P.arquivo);
    this.k = P.escala;
    const R = P.rodas, rodas = Object.keys(R).map((n) => ({ nome: n, ...R[n] }));
    this.guia = rodas.find((r) => r.tipo === 'guia');
    this.motriz = rodas.find((r) => r.tipo === 'motriz');
    this.roletes = rodas.filter((r) => r.tipo === 'rolete').sort((a, b) => a.centro[0] - b.centro[0]);
    this.apoio = rodas.filter((r) => r.tipo === 'apoio').sort((a, b) => a.centro[0] - b.centro[0]);
    this.yApoio = new Float32Array(this.apoio.length);
    this.restY = ficha.rodas.alturaY;          // altura das rodas da física sem carga (m do casco)
    this.rFis = ficha.rodas.raio;
    // v0.16.1: borda de cima da torre (onde o piloto some ao se esconder) e quanto ele desce
    const oy = P.origem[1], pil = P.pecas.piloto, borda = P.juntas.px.escotilha ? P.juntas.px.escotilha[1] + 3 : pil.origem[1] + pil.atlas[3];
    this.yBorda = (oy - borda) * this.k;
    this.alturaPiloto = (borda - pil.origem[1] + 4) * this.k;
    const E = P.esteira;
    this.fases = E.fases;
    this.hElos = E.atlas[3];
    this.wElos = E.atlas[2];
    this.t0 = [0, 0, 0, 0];
    this.tb = { x: 0, y: 0 };
    // v0.16.3: escapamento da arte (fumaça, chamas do Nitro) e as bocas do cano duplo (clarão)
    const Jm = P.juntas;
    this.escapeP = Jm.escape ? { x: Jm.escape[0], y: Jm.escape[1] } : null;
    this.escapesP = Jm.escapes ? Jm.escapes.map(([x, y]) => ({ x, y })) : null;   // v0.20.0: dois escapamentos (a fumaça alterna)
    this.vezEscape = 0;
    this.bocasP = Jm.bocas ? Jm.bocas.map(([bx, by]) => [bx - Jm.boca[0], by - Jm.boca[1]]) : null;
    this.montarEsteira();
  }
  // v0.38.0 PEÇAS ACOPLADAS na garagem. V = data/veiculos/evolucao-*.js; montagem = { arma, nivel, blindagem, motor,
  // lanca } (níveis 0 a 5). Só o desenho e a ponta do cano mudam: física, caixa de colisão e números ficam na ficha.
  montar(P, V, M) {
    this.ac = null; this.selo = '';
    if (!V || !M) return P;
    const arma = V.armas[M.arma][M.nivel || 0], motor = V.motor[M.motor || 0], ac = { V, arma, motor, blindagem: V.blindagem[M.blindagem || 0], lanca: V.lanca[M.lanca || 0] };
    this.ac = ac; this.imgE = imagem(V.arquivo);
    this.selo = motor && motor.esteira ? motor.esteira.atlas.join() + '|' : '';
    const k = P.escala, o = P.origem, N = { ...P };
    const m = ([x, y]) => [(x - o[0]) * k, (o[1] - y) * k];   // arma.bocas (v0.41.0) = cano duplo: um clarão em cada um, em qualquer tanque
    N.juntas = { ...P.juntas, bocas: arma.bocas && arma.bocas.map(m), boca: m(arma.boca), px: { ...P.juntas.px, boca: arma.boca } };
    if (motor && motor.esteira) N.esteira = motor.esteira;
    return N;
  }
  // peça acoplada, ancorada no pixel (ax, ay) da imagem (sem âncora: centro do casco)
  acoplada(nome, ax = this.P.origem[0], ay = this.P.origem[1]) { return this.pa('ev-' + nome, this.ac.V.pecas[nome], ax, ay, this.imgE); }
  por(ctx, nome, y, flash) { if (nome) desenharPeca(ctx, this.acoplada(nome), 0, y, 0, flash); }
  get imgElos() { return this.ac && this.ac.motor && this.ac.motor.esteira ? this.imgE : this.img; }
  // Ponta do lançador (m do casco, ângulo 0 da torre) ou null: de onde saem os mísseis.
  bocaLanca() { const l = this.ac && this.ac.lanca, o = this.P.origem; return l ? { x: (l.boca[0] - o[0]) * this.k, y: (o[1] - l.boca[1]) * this.k } : null; }
  outra() { return null; }
  proximoEscape() { const l = this.escapesP; return l ? l[this.vezEscape = (this.vezEscape + 1) % l.length] : this.escapeP || this.escape; }
  pronta() { return this.img.pronta && (!this.ac || this.imgE.pronta); }

  // ---------------------------------------------------------- esteira (geometria, em metros)
  // Caminho de cima, fixo no casco: da polia (atrás) pelos roletes até a roda dentada (frente),
  // começando onde a esteira chega da roda de apoio de trás e terminando onde sai para a da frente.
  montarEsteira() {
    const g = this.guia, m = this.motriz, a0 = this.apoio[0], aN = this.apoio[this.apoio.length - 1];
    const cir = [[a0.centro[0], a0.centro[1], a0.esteira], [g.centro[0], g.centro[1], g.esteira],
      ...this.roletes.map((r) => [r.centro[0], r.centro[1], r.esteira]), [m.centro[0], m.centro[1], m.esteira],
      [aN.centro[0], aN.centro[1], aN.esteira]];
    const t = [];
    for (let i = 0; i + 1 < cir.length; i++) t.push(tangente(...cir[i], ...cir[i + 1], [0, 0, 0, 0]));
    const pts = [];
    // arcos nos círculos do meio (polia, roletes, roda dentada) e as retas entre eles
    for (let i = 1; i + 1 < cir.length; i++) {
      const [cx, cy, r] = cir[i];
      let a0 = Math.atan2(t[i - 1][3] - cy, t[i - 1][2] - cx), a1 = Math.atan2(t[i][1] - cy, t[i][0] - cx);
      while (a1 > a0) a1 -= DOIS_PI;                        // horário (y para cima)
      const n = Math.max(1, Math.ceil((a0 - a1) * r / (this.k * 4)));   // ~4 px da arte por pedaço
      for (let j = 0; j <= n; j++) { const a = a0 + (a1 - a0) * j / n; pts.push(cx + r * Math.cos(a), cy + r * Math.sin(a)); }
    }
    this.cima = pts;                                        // x, y, x, y...
    this.pIni = [pts[0], pts[1]];                           // chega da roda de apoio de trás
    this.pFim = [pts[pts.length - 2], pts[pts.length - 1]]; // sai para a roda de apoio da frente
    let L = 0;
    for (let i = 2; i < pts.length; i += 2) L += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
    this.lCima = L;
    // comprimento total parado: o passo dos elos é ajustado para fechar um número inteiro de elos
    for (let j = 0; j < this.apoio.length; j++) this.yApoio[j] = this.apoio[j].centro[1];
    const total = L + this.baixo(null, 0);
    const passo = this.P.esteira.passo * this.k, n = Math.max(1, Math.round(total / passo));
    this.passo = total / n;                                 // m por elo
    this.su = this.passo / passo;                           // estica a textura (quase 1)
  }

  // Parte de baixo: da roda dentada pelas rodas de apoio (alturas em this.yApoio) até a polia.
  // Com ctx, desenha os trechos de elos começando na posição u (m) da textura; devolve o comprimento.
  baixo(ctx, u) {
    const ap = this.apoio, t = this.t0, pts = this.pb || (this.pb = []);
    pts.length = 0;
    pts.push(this.pFim[0], this.pFim[1]);
    let px = this.pFim[0], py = this.pFim[1], pr = 0;
    for (let j = ap.length - 1; j >= -1; j--) {
      const fim = j < 0;
      const cx = fim ? this.pIni[0] : ap[j].centro[0], cy = fim ? this.pIni[1] : this.yApoio[j], r = fim ? 0 : ap[j].esteira;
      tangente(px, py, pr, cx, cy, r, t);
      if (pr > 0) {   // arco curto embaixo da roda anterior
        const a0 = Math.atan2(pts[pts.length - 1] - py, pts[pts.length - 2] - px);
        let a1 = Math.atan2(t[1] - py, t[0] - px);
        while (a1 > a0) a1 -= DOIS_PI;
        if (a0 - a1 > 0.05 && a0 - a1 < Math.PI) { const am = (a0 + a1) / 2; pts.push(px + pr * Math.cos(am), py + pr * Math.sin(am)); }
        pts.push(t[0], t[1]);
      }
      pts.push(t[2], t[3]);
      px = cx; py = cy; pr = r;
    }
    let L = 0;
    for (let i = 2; i < pts.length; i += 2) {
      const l = Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
      if (ctx && l > 0.005) this.trecho(ctx, pts[i - 2], pts[i - 1], pts[i], pts[i + 1], l, u + this.lCima + L);
      L += l;
    }
    return L;
  }

  // Um trecho reto de elos de (x0, y0) a (x1, y1), comprimento l (m), textura a partir de u (m).
  trecho(g, x0, y0, x1, y1, l, u) {
    const E = this.P.esteira.atlas, kx = this.k * this.su, w = this.wElos;
    let ux = ((u / kx) % w + w) % w;                       // px dentro do trecho de elos
    let falta = l / kx + 3, x = -1.5;                       // 1,5 px a mais de cada lado: sem frestas nas dobras
    ux = ((ux - 1.5) % w + w) % w;
    g.save();
    const c = (x1 - x0) / l, s = (y1 - y0) / l;             // l = comprimento do trecho
    g.transform(c * kx, s * kx, s * this.k, -c * this.k, x0, y0);
    // v0.16.2: uma tira longa (o trecho repetido) e UM desenho por trecho reto: antes cada volta da
    // tira era um desenho, e as bordas suavizadas de dois pedaços vizinhos deixavam um risco claro.
    const tira = this.tiraLonga(ux + falta);
    if (tira) g.drawImage(tira, ux, 0, falta, this.hElos, x, -this.P.esteira.linha, falta, this.hElos);
    else {
      while (falta > 0.01) {
        const n = Math.min(falta, w - ux);
        g.drawImage(this.imgElos.img, E[0] + ux, E[1], n, this.hElos, x, -this.P.esteira.linha, n, this.hElos);
        x += n; falta -= n; ux = 0;
      }
    }
    g.restore();
  }
  // Tira de elos repetida até "comp" px (feita uma vez, aumentada se precisar).
  tiraLonga(comp) {
    const w = this.wElos, E = this.P.esteira.atlas;
    if (this.tira && this.tira.width >= comp) return this.tira;
    if (typeof document === 'undefined' || !this.imgElos.img) return null;
    const n = Math.ceil(Math.max(comp, this.tira ? this.tira.width * 2 : 0, w * 12) / w) + 1;
    const c = document.createElement('canvas'); c.width = n * w; c.height = this.hElos;
    const g = c.getContext('2d');
    for (let i = 0; i < n; i++) g.drawImage(this.imgElos.img, E[0], E[1], w, this.hElos, i * w, 0, w, this.hElos);
    return (this.tira = c);
  }
  esquecerGraficos() { this.tira = null; }

  // Parte de cima da esteira na fase f (0..fases-1): peça pré-desenhada (atlas do jogo).
  pecaCima(f) {
    const p = this.cima, m = this.hElos * this.k;
    const cx = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (let i = 0; i < p.length; i += 2) {
      cx.x0 = Math.min(cx.x0, p[i] - m); cx.x1 = Math.max(cx.x1, p[i] + m);
      cx.y0 = Math.min(cx.y0, p[i + 1] - m); cx.y1 = Math.max(cx.y1, p[i + 1] + m);
    }
    return peca(this.chave + this.selo + 'cima' + f, cx, (g) => {
      let s = -f / this.fases * this.passo;
      for (let i = 2; i < p.length; i += 2) {
        const l = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
        this.trecho(g, p[i - 2], p[i - 1], p[i], p[i + 1], l, s);
        s += l;
      }
    });
  }

  // ---------------------------------------------------------- peças da arte
  // Peça do atlas com a âncora no pixel (ax, ay) da imagem.
  pa(nome, r, ax, ay, de = this.img, apagar = null) {
    const k = this.k, [x, y, w, h] = r.atlas, [ox, oy] = r.origem;
    const cx = { x0: (ox - ax) * k, x1: (ox + w - ax) * k, y0: -(oy + h - ay) * k, y1: -(oy - ay) * k };
    return peca(this.chave + nome, cx, (g) => {
      g.save(); g.scale(k, -k); g.translate(-ax, -ay);
      g.drawImage(de.img, x, y, w, h, ox, oy, w, h);
      if (apagar) g.clearRect(...apagar);
      g.restore();
    });
  }
  fixa(nome) { const o = this.P.origem; return this.pa(nome, this.P.pecas[nome], o[0], o[1]); }
  get pecaCascoP() { return this.fixa('casco'); }
  get pecaTorreP() { return this.fixa('torre'); }
  get pecaPilotoP() { return this.fixa('piloto'); }
  // v0.39.0: o robô do jogador no lugar do piloto da pintura (data/robo.js, "piloto"). null = este tanque não troca.
  // Lugar do robô na torre, em metros: { k (metros por px do desenho dele), x, y (canto) }, para quem o desenha por conta própria.
  lugarRobo() { const C = pilotoDe(this.id), o = this.P.origem; return C && { k: C.escala * this.k, x: (C.x - o[0]) * this.k, y: -(C.y - o[1]) * this.k }; }
  // olhar (0..5) e olhos ('aberto', 'fechado', 'feliz'): src/game/olhar-robo.js diz quando ele se vira para quem joga.
  roboP(olhar, olhos) {
    const v = versaoRobo() + '|' + versaoArte();
    if (this.vRobo !== v) {
      this.vRobo = v; this.robos = null;
      const C = pilotoDe(this.id);
      if (C) {
        const k = this.k, o = this.P.origem, s = C.escala, B = caixaRobo(), m = (u, w) => [(C.x + u * s - o[0]) * k, -(C.y + w * s - o[1]) * k], [x0, y1] = m(B.x, B.y), [x1, y0] = m(B.x + B.w, B.y + B.h);
        this.robos = new Map();
        for (const [a, e] of QUADROS_LADO) this.robos.set(a + e, peca(this.chave + 'robo|' + v + a + e, { x0, y0, x1, y1 }, (g) => {
          g.save(); g.scale(k, -k); g.translate(C.x - o[0], C.y - o[1]); g.scale(s, s); pintarRobo(g, a, e); g.restore();
        }));
        this.alturaRobo = (this.P.juntas.px.escotilha[1] + 3 - C.y - B.y * s + 4) * k;
      }
    }
    return this.robos && (this.robos.get(olhar + olhos) || this.robos.get(olhar + 'aberto'));
  }
  get pecaAntenaP() { const j = this.P.juntas.px.antena; return this.P.pecas.antena && j ? this.pa('antena', this.P.pecas.antena, j[0], j[1]) : null; }
  // v0.16.2: saia blindada (Jabuti) — por cima das rodas e da esteira
  get pecaSaiaP() { return this.P.pecas.saia ? this.fixa('saia') : null; }
  // v0.16.3: aerofólio (Lebre) — vibra em volta da base dos suportes
  get pecaAsaP() { const j = this.P.juntas.px.asa; return this.P.pecas.asa && j ? this.pa('asa', this.P.pecas.asa, j[0], j[1]) : null; }
  get pecaCanoP() { const j = this.P.juntas.px.cano; return this.pa('cano', this.P.pecas.cano, j[0], j[1]); }
  // v0.38.0: o começo do cano da arte (o colar redondo), parado na torre: fecha a frente dela atrás da arma acoplada.
  get pecaColarP() { const o = this.P.origem, r = this.P.pecas.cano, w = Math.round((this.P.pecas.torre.origem[0] + this.P.pecas.torre.atlas[2] - r.origem[0]) - 2); return this.pa('colar', { atlas: [r.atlas[0], r.atlas[1], w, r.atlas[3]], origem: r.origem }, o[0], o[1]); }
  get pecaEscotilhaP() { const j = this.P.juntas.px.escotilha, e = this.P.pecas.escotilha; const q = pilotoDe(this.id), a = q && q.apagar; return e && j ? this.pa(a ? 'escotilha-limpa' : 'escotilha', e, j[0], j[1], this.img, a) : null; }   // apagar: sobra do piloto pintado
  pecaRodaP(nome) { const r = this.P.rodas[nome], m = this.ac && this.ac.motor, n = m && m.rodas && m.rodas[r.tipo]; if (n) return this.acoplada(n.peca, n.px[0], n.px[1]); return this.pa(nome, r, r.px[0], r.px[1]); }

  // ---------------------------------------------------------- desenho
  desenhar(ctx, v, tempo, corDano) {
    const s = v.anim, dir = v.direcao, ang = v.angulo, x = v.x, y = v.y;
    const pd = v.ficha.piscarDano;
    const flash = v.piscar > 0 ? (pd ? { cor: corDano, alfa: pd.intensidade } : corDano) : null;
    const ca = Math.cos(ang), sa = Math.sin(ang), J = this.P.juntas;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(dir, 1);
    // rodas da física no sistema do casco -> altura de cada roda de apoio pintada
    const n = v.rodas.length, rl = s.rodasLocais;
    for (let i = 0; i < n; i++) {
      const p = v.rodas[i].getPosition(), dx = p.x - x, dy = p.y - y;
      rl[i * 2] = (dx * ca + dy * sa) * dir;
      rl[i * 2 + 1] = -dx * sa + dy * ca;
    }
    const curso = this.P.curso;
    for (let j = 0; j < this.apoio.length; j++) {
      const ax = this.apoio[j].centro[0];
      let k = 0;
      while (k < n - 2 && ax > rl[(k + 1) * 2]) k++;
      const x0 = rl[k * 2], x1 = n > 1 ? rl[(k + 1) * 2] : x0, y0 = rl[k * 2 + 1], y1 = n > 1 ? rl[(k + 1) * 2 + 1] : y0;
      const t = x1 === x0 ? 0 : Math.max(-0.5, Math.min(1.5, (ax - x0) / (x1 - x0)));
      const d = Math.max(-curso, Math.min(curso, y0 + (y1 - y0) * t - this.restY));
      this.yApoio[j] = this.apoio[j].centro[1] + d;
    }
    const giro = (v.rodas.length ? v.rodas[0].getAngle() - ang : v.giro || 0) * dir;
    const anda = -giro * this.rFis;                         // m que a esteira andou (por cima, para a frente)

    // casco (balança de leve na suspensão quando anda)
    const am = this.vis.animacao || this.anim0();
    const bal = am.balancoSuspensao * Math.min(1, Math.abs(v.vx) / 3) * Math.sin(tempo * 17 + this.hw);
    const pc = this.ac, bl = pc && pc.blindagem;
    if (bl) this.por(ctx, bl.aba, bal, flash);
    desenharPeca(ctx, this.pecaCascoP, 0, bal, 0, flash);
    if (pc && pc.motor) this.por(ctx, pc.motor.molas, bal, flash);

    // roletes, polia e roda dentada (presos no casco), esteira, rodas de apoio
    const rg = s.rodagem || (s.rodagem = new Rodagem()), cr = this.caixaRodagem(), R = resolucao();
    let altura = 0;
    for (let j = 0; j < this.apoio.length; j++) altura += this.yApoio[j] * (1 + 0.4 * j);
    if (rg.precisa(versaoArte(), tempo, anda, altura)) {
      const g = rg.abrir(Math.ceil((cr.x1 - cr.x0) * R), Math.ceil((cr.y1 - cr.y0) * R));
      g.setTransform(R, 0, 0, -R, -cr.x0 * R, cr.y1 * R);
      this.pintarRodagem(g, anda);
    }
    const c = rg.canvas;
    ctx.save(); ctx.scale(1, -1);
    ctx.drawImage(c, cr.x0, -cr.y1, c.width / R, c.height / R);
    ctx.restore();
    const saia = pc && pc.motor && pc.motor.saia ? this.acoplada(pc.motor.saia) : this.pecaSaiaP;   // v0.41.0: saia curta, com as molas à mostra (Jabuti)
    if (saia) desenharPeca(ctx, saia, 0, bal, 0, flash);
    if (pc && pc.motor) this.por(ctx, pc.motor.escape, bal, flash);   // v0.41.0: depois da saia da arte (Lebre e Jabuti têm o alto do casco nela)
    if (bl) this.por(ctx, bl.saia, bal, flash);
    // aerofólio: vibração curta e rápida em alta velocidade (Nitro: mais forte); parado, quieto
    const asa = this.pecaAsaP;
    if (asa) {
      const va = (this.vis.asaVibra || 0) * Math.max(0, Math.min(1.6, (Math.abs(v.vx) - 7) / 7));
      desenharPeca(ctx, asa, J.asa[0], J.asa[1] + bal, va * Math.sin(tempo * 47) * (0.7 + 0.3 * Math.sin(tempo * 13)), flash);
    }

    // torre: antena, piloto (abaixa no dano, pisca), cano (mira e recuo), torre, clarão
    ctx.translate(0, bal);
    if (this.pecaAntenaP) desenharPeca(ctx, this.pecaAntenaP, J.antena[0], J.antena[1], s.antA * 0.5, null);
    // piloto: abaixa no dano; capotado (esconder 0..1) desce para dentro da torre, cortado na borda
    const esc = s.esconder || 0, abaixa = s.abaixar > 0 ? Math.min(1, s.abaixar / 0.15) : 0;
    const ol = v.olharRobo, robo = v.semPiloto ? null : this.roboP(ol ? ol.vira : 0, ol && ol.sorri ? 'feliz' : s.piscar < 0 ? 'fechado' : 'aberto');
    const dyP = -abaixa * 0.3 - esc * (robo ? this.alturaRobo : this.alturaPiloto);
    if (esc < 1 && !v.semPiloto) {   // semPiloto: escotilha vazia
      if (esc > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-50, this.yBorda, 100, 50); ctx.clip(); }
      desenharPeca(ctx, robo || this.pecaPilotoP, 0, dyP, 0, null);
      if (s.piscar < 0 && !robo) this.palpebra(ctx, dyP);
      if (esc > 0) ctx.restore();
    }
    const anim = this.vis.animacao || this.anim0();
    const dz = pc && v.arma && v.arma.disparo;   // v0.38.0: a arma diz quanto o cano corre e o tamanho da luz
    const recuo = s.recuo * anim.recuo * Math.min(1, this.cL / 3) * (dz && dz.recuoCano !== undefined ? dz.recuoCano : 1);
    const ac = v.anguloCano, cc = Math.cos(ac), sc = Math.sin(ac);
    const turbo = v.visualAtivo('brilho');
    if (turbo) {
      const L = Math.hypot(J.boca[0] - J.cano[0], J.boca[1] - J.cano[1]);
      ctx.save(); ctx.translate(J.cano[0], J.cano[1]); ctx.rotate(ac);
      ctx.globalAlpha = 0.45 + 0.25 * Math.sin(tempo * 20); ctx.fillStyle = turbo.cor;
      ctx.fillRect(0, -this.cE * 1.6, L + 0.2, this.cE * 3.2);
      ctx.restore();
    }
    if (pc) {   // só o cano recua, por dentro da parte fixa (soquete, luva, aletas)
      desenharPeca(ctx, this.pecaColarP, 0, 0, 0, flash);
      if (!pc.arma.frente) this.armaAcoplada(ctx, pc.arma, recuo, ac, flash);
    } else desenharPeca(ctx, this.pecaCanoP, J.cano[0] - cc * recuo, J.cano[1] - sc * recuo, ac, flash);
    desenharPeca(ctx, this.pecaTorreP, 0, 0, 0, flash);
    if (bl) this.por(ctx, bl.placa, 0, flash);
    if (pc && pc.arma.frente) this.armaAcoplada(ctx, pc.arma, recuo, ac, flash);   // v0.41.0: arma com escudo (canhão pesado) passa na frente da torre
    if (pc) this.por(ctx, pc.lanca.peca, 0, flash);
    // tampa da escotilha: aberta (em pé) ou deitada sobre o buraco quando o tanque capota
    const tampa = this.pecaEscotilhaP;
    if (tampa) {
      const je = J.escotilha;
      ctx.save(); ctx.translate(je[0], je[1]);
      if (esc > 0) { ctx.rotate(-esc * Math.PI / 2); ctx.scale(1 - 0.45 * esc, 1); }
      desenharPeca(ctx, tampa, 0, 0, 0, flash);
      ctx.restore();
    }
    const luz = dz && dz.escalaClarao !== undefined ? dz.escalaClarao : 1;
    if (s.clarao > 0 && luz > 0) {
      const b = this.bocaLocal(ac, this.tb), k = luz < 1 ? 1 : s.clarao / this.anim0().tempoClarao;   // arma de rajada: acesa e pequena, sem piscar
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ac);
      ctx.globalAlpha = Math.min(1, k * 1.6);
      // cano duplo (v0.16.3): um clarão menor em cada boca; o tiro sai entre elas
      const bs = this.bocasP, e = (bs ? 0.3 : 0.6) * (1 + k) * luz;
      if (bs) for (const [bx, by] of bs) { ctx.save(); ctx.translate(bx, by); ctx.scale(e, e); desenharPeca(ctx, this.pecaClarao, 0, 0, 0, null); ctx.restore(); }
      else { ctx.scale(e, e); desenharPeca(ctx, this.pecaClarao, 0, 0, 0, null); }
      ctx.restore();
    }
    ctx.restore();
  }
  armaAcoplada(ctx, a, recuo, ac, flash) {
    const J = this.P.juntas, j = J.px.cano;
    if (a.movel) desenharPeca(ctx, this.acoplada(a.movel, j[0], j[1]), J.cano[0] - Math.cos(ac) * recuo, J.cano[1] - Math.sin(ac) * recuo, ac, flash);
    desenharPeca(ctx, this.acoplada(a.fixa, j[0], j[1]), J.cano[0], J.cano[1], ac, flash);
  }
  anim0() { return configVisual().animacao; }

  // Roletes, polia, roda dentada, esteira e rodas de apoio (alturas em this.yApoio), em metros do casco.
  pintarRodagem(g, anda) {
    const roda = (r, cy) => desenharPeca(g, this.pecaRodaP(r.nome), r.centro[0], cy, -anda / r.esteira, null);
    for (const r of this.roletes) roda(r, r.centro[1]);
    roda(this.guia, this.guia.centro[1]);
    roda(this.motriz, this.motriz.centro[1]);
    const fase = Math.floor(((anda / this.passo) % 1 + 1) % 1 * this.fases) % this.fases;
    desenharPeca(g, this.pecaCima(fase), 0, 0, 0, null);
    this.baixo(g, -fase / this.fases * this.passo);
    for (let j = 0; j < this.apoio.length; j++) roda(this.apoio[j], this.yApoio[j]);
  }
  // Até onde a rodagem chega, com a suspensão no curso máximo.
  caixaRodagem() {
    if (this.cxR) return this.cxR;
    const m = this.hElos * this.k, c = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }, P = this.P;
    const por = (x, y, r) => { c.x0 = Math.min(c.x0, x - r); c.x1 = Math.max(c.x1, x + r); c.y0 = Math.min(c.y0, y - r); c.y1 = Math.max(c.y1, y + r); };
    for (let i = 0; i < this.cima.length; i += 2) por(this.cima[i], this.cima[i + 1], m);
    for (const n in P.rodas) {
      const r = P.rodas[n], raio = Math.max(Math.hypot(r.atlas[2], r.atlas[3]) / 2 * this.k, r.esteira + m), folga = r.tipo === 'apoio' ? P.curso : 0;
      por(r.centro[0], r.centro[1] - folga, raio); por(r.centro[0], r.centro[1] + folga, raio);
    }
    return (this.cxR = c);
  }

  // Pálpebra por cima do olho pintado (o piloto pisca).
  // v0.16.2: um ou mais olhos (juntas olho, olho2...).
  palpebra(ctx, dy) {
    const J = this.P.juntas;
    for (const k in J) {
      if (k.slice(0, 4) !== 'olho') continue;
      const [x, y, rx, ry] = J[k];
      ctx.fillStyle = '#2a3238';
      ctx.beginPath(); ctx.ellipse(x, y + dy, rx * 1.25, ry * 1.1, 0, 0, DOIS_PI); ctx.fill();
      ctx.fillStyle = this.vis.cores.olhos || '#3ff0ff';
      ctx.fillRect(x - rx * 0.9, y + dy - ry * 0.12, rx * 1.8, ry * 0.24);
    }
  }

  // Boca do cano (centro) no sistema do casco, com a mira ac.
  bocaLocal(ac, o) {
    const J = this.P.juntas, dx = J.boca[0] - J.cano[0], dy = J.boca[1] - J.cano[1], c = Math.cos(ac), s = Math.sin(ac);
    o.x = J.cano[0] + dx * c - dy * s; o.y = J.cano[1] + dx * s + dy * c;
    return o;
  }
  bocaArte(v, saida) { return this.pontoNoMundo(v, this.bocaLocal(v.anguloCano, this.tb), saida); }
  // v0.38.0: ponta do lançador e pivô do cano no mundo (null sem peças acopladas: vale a regra de antes).
  bocaMissil(v, saida) { const b = this.bocaLanca(); return b ? this.pontoNoMundo(v, b, saida) : null; }
  pivoCano(v, saida) { const c = this.P.juntas.cano; if (!this.ac) return null; this.tb.x = c[0]; this.tb.y = c[1]; return this.pontoNoMundo(v, this.tb, saida); }
  // Nomes das peças acopladas agora, na ordem do desenho.
  montadas() {
    const a = this.ac, b = a && a.blindagem;
    return a ? [b && b.aba, a.motor && a.motor.escape, b && b.saia, b && b.placa, a.lanca && a.lanca.peca].filter(Boolean) : [];
  }
  canosAcoplados() { const a = this.ac.arma, j = this.P.juntas.px.cano; return [a.movel, a.fixa].filter(Boolean).map((n) => this.acoplada(n, j[0], j[1])); }

  // Caixa do desenho (bolha do Escudo, barra de vida): casco, rodagem, torre e piloto, sem o cano.
  caixa() {
    if (this.cx) return this.cx;
    const P = this.P, k = this.k, [ox, oy] = P.origem;
    const c = { x0: Infinity, y0: this.ficha.rodas.alturaY - this.ficha.rodas.raio, x1: -Infinity, y1: -Infinity };
    const por = (r) => {
      const [, , w, h] = r.atlas, [px, py] = r.origem;
      c.x0 = Math.min(c.x0, (px - ox) * k); c.x1 = Math.max(c.x1, (px + w - ox) * k);
      c.y1 = Math.max(c.y1, -(py - oy) * k);
    };
    for (const n in P.pecas) if (n !== 'cano') por(P.pecas[n]);
    for (const n in P.rodas) por(P.rodas[n]);
    for (const n of this.montadas()) por(this.ac.V.pecas[n]);
    return (this.cx = c);
  }

  preaquecer() {
    const l = [this.pecaClarao, this.pecaTorreP, ...(this.roboP(0, 'aberto') ? this.robos.values() : [this.pecaPilotoP]), ...(this.ac ? [this.pecaColarP, ...this.canosAcoplados(), ...this.montadas().map((n) => this.acoplada(n))] : [this.pecaCanoP])];
    if (this.pecaEscotilhaP) l.push(this.pecaEscotilhaP);
    if (this.pecaAsaP) l.push(this.pecaAsaP);
    for (let f = 0; f < this.fases; f++) l.push(this.pecaCima(f));
    return l;
  }

  // DESTRUIÇÃO: casco em pedaços, torre, cano, algumas rodas, antena e o piloto pulando fora.
  pecasDoVeiculo(v, cfg) {
    const l = [], a = v.angulo, d = v.direcao, RES = resolucao(), J = this.P.juntas;
    const por = (nome, p, px, py, ang, modo) => {
      const base = this.pontoNoMundo(v, { x: px, y: py }, { x: 0, y: 0 });
      soltaDe(l, nome, p && figuraDaPeca(p, RES), base.x, base.y, ang, d, modo);
    };
    const o = this.pontoNoMundo(v, { x: 0, y: 0 }, { x: 0, y: 0 });
    for (const f of quebrar(figuraDaPeca(this.pecaCascoP, RES), cfg.pedacos[0], cfg.pedacos[1], RES, 5)) soltaDe(l, 'casco', f, o.x, o.y, a, d);
    por('torre', this.pecaTorreP, 0, 0, a);
    for (const p of this.ac ? this.canosAcoplados() : [this.pecaCanoP]) por('cano', p, J.cano[0], J.cano[1], a + d * v.anguloCano);
    for (const n of this.montadas()) por(n, this.acoplada(n), 0, 0, a);
    if (this.pecaAntenaP) por('antena', this.pecaAntenaP, J.antena[0], J.antena[1], a);
    if (this.pecaEscotilhaP) por('escotilha', this.pecaEscotilhaP, J.escotilha[0], J.escotilha[1], a);
    if (this.pecaAsaP) por('asa', this.pecaAsaP, J.asa[0], J.asa[1], a);
    const n = Math.min(cfg.rodas, this.apoio.length);
    for (let i = 0; i < n; i++) {
      const r = this.apoio[Math.round(i * (this.apoio.length - 1) / Math.max(1, n - 1))];
      por('roda', this.pecaRodaP(r.nome), r.centro[0], r.centro[1], a, REDONDO);
    }
    const C = cfg.piloto && pilotoDe(this.id), og = this.P.origem;   // v0.39.0: o robô do jogador pula fora de corpo inteiro
    if (C) por('piloto', roboSolto(C.escala * this.k), (C.x + 302 * C.escala - og[0]) * this.k, (og[1] - C.y - 500 * C.escala) * this.k, a, ROBO);
    else if (cfg.piloto) por('piloto', this.pecaPilotoP, 0, 0, a, ROBO);
    return l;
  }
}
guardarPecas(ArteTanquePintado);

registrarTanquePintado((ficha, estilo) => new ArteTanquePintado(ficha, estilo));

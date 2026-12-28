// ============================================================================
// DESENHO NOVO DO ROBÔ TITÃ (v0.14.4) — visual.robo.design = 'novo' (padrão).
// O design antigo (v0.13.0, src/engine/arte-tita.js) continua com design = 'antigo'.
//
// Referência: imagens/garagem/vitrine-tita.jpeg, visto de perfil (lado direito, virado
// para a direita). Armadura em camadas verde-oliva com camuflagem areia, rebites, linhas
// de painel e desgaste leve; cabine redonda com o robozinho piloto numa moldura sextavada;
// cabeça de capacete com visor ciano, módulo de "orelha" e antena; lançador no ombro com
// 6 pontas; mochila com 2 bocais; punho-foguete.
//
// ESQUELETO (como num jogo 2D com ossos): cada peça é desenhada UMA vez (pré-desenhada no
// atlas, como os tanques) com a junta na origem e uma "sobra" escondida que entra por baixo
// da peça vizinha, para nunca abrir buraco ao girar. Por quadro só se posicionam e giram as
// peças (~45 cópias de imagem por robô), mais as chamas e os olhos do piloto.
//   Peças "penduradas" (coxa, canela, braço, saias): desenhadas para BAIXO (eixo -y), com a
//   frente em +x; na pose neutra ficam sem giro, então a luz (de cima à esquerda) cai certa.
//   Peças "deitadas" (antebraço, punho, pé, dedos, pistões): desenhadas ao longo de +x.
//   A perna e o braço de TRÁS são as mesmas peças, mais escuras (movimento.escurecerTras).
// Ordem de desenho (de trás para a frente): perna de trás, braço de trás, mochila, lançador,
// saia de trás, quadril, tronco, cabeça, perna da frente, saias da frente, braço da frente.
//
// MOVIMENTO SECUNDÁRIO (números em data/veiculos/tita.js, visual.robo.movimento):
//   pistões telescópicos no braço e na perna (haste desliza no cilindro conforme a junta);
//   tronco sobe/desce, inclina e balança a cada passo; ombreiras e saias acompanham o braço
//   e a coxa com atraso; o calcanhar sobe no fim do passo (pé gira na junta dos dedos) e a
//   ponta dobra ao sair do chão; aterrissagem do Pulo a Jato com "peso" (o corpo afunda,
//   as placas sacodem). A física e a caixa de colisão são as mesmas (só desenho).
// ============================================================================
import { registrarDesenho, guardarPecas, sombreado, retArred, poligono, circulo, rebite, contorno, resolucao,
  soltaDe, configVisual, desenharPeca } from './arte-veiculo.js';
import { figuraDaPeca, quebrar, ROBO, REDONDO } from './destrocos.js';
import { ArteTita, comRepintura, PE_ALTURA } from './arte-tita.js';
import { degrau } from './postura.js';

// Juntas do esqueleto (metros do desenho em escala 1; x para a frente, y para cima; origem
// no centro do casco). As formas das peças foram desenhadas para estas juntas.
const ESQ = {
  ombroF: { x: -0.2, y: 0.4 }, ombroT: { x: -0.44, y: 0.46 },     // ombros (frente/trás)
  quadrilF: { x: 0.2, y: -0.7 }, quadrilT: { x: -0.26, y: -0.7 }, // quadris
  pescoco: { x: 0.22, y: 0.9 }, cabine: { x: 0.48, y: 0.38, r: 0.36 },
  braco: 0.5, antebraco: 0.68, punho: 0.28,      // ombro→cotovelo, cotovelo→pulso, pulso→centro do punho
  bracoF: -Math.PI / 2 + 0.1, antebracoF: -0.06, // pose neutra do braço da frente (ângulos)
  bracoT: -Math.PI / 2 - 0.12, antebracoT: -0.42,
  dedos: { x: 0.31, y: -0.1 },                   // junta dos dedos, a partir do tornozelo
  saias: [{ x: 0.54, y: -0.4 }, { x: 0.15, y: -0.38 }, { x: -0.62, y: -0.38 }],   // frente, lado, trás
  bocaisMochila: [{ x: -1.17, y: -0.56 }, { x: -0.93, y: -0.56 }],
  propulsorCanela: [-0.35, -0.6],                // bocal da panturrilha (na canela)
  pistaoCoxa: [-0.2, -0.2], pistaoCanela: [-0.2, -0.3],          // âncoras do pistão da perna
  pistaoBraco: [0.13, -0.1], pistaoAntebraco: [0.28, 0.18],      // âncoras do pistão do braço
  giroTronco: { x: 0, y: -0.55 },                // o tronco inclina em volta deste ponto
  sola: [-0.44, 0.64],                           // calcanhar e ponta do pé, a partir do tornozelo (v0.28.0)
  peAltura: PE_ALTURA, peX: 0.05,                // tornozelo acima do chão e à frente do quadril
  angCanela: -Math.PI / 2                        // direção da chama da panturrilha (no osso da canela)
};

// ------------------------------------------------------------ ajudantes de pintura
function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function escurecer(c, k) {
  if (!k) return c;
  const [r, g, b] = hex(c), m = (r + g + b) / 3;   // escurece e tira um pouco da cor (distância)
  const f = (x) => Math.round((x * 0.85 + m * 0.15) * (1 - k)).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}
function sorteador(txt) {
  let h = 2166136261;
  for (let k = 0; k < txt.length; k++) h = Math.imul(h ^ txt.charCodeAt(k), 16777619);
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// ponto (x, y) de uma peça colada em (o.x, o.y) com giro a
function pt(o, a, x, y, saida) { const c = Math.cos(a), s = Math.sin(a); saida.x = o.x + x * c - y * s; saida.y = o.y + x * s + y * c; return saida; }

// tabela [[graus, valor], ...] com os pontos ligados por retas
function curva(l, x) {
  if (x <= l[0][0]) return l[0][1];
  for (let i = 1; i < l.length; i++) if (x <= l[i][0]) { const a = l[i - 1], b = l[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
  return l[l.length - 1][1];
}

export class ArteTitaNovo extends ArteTita {
  constructor(ficha, estilo) {
    super(ficha, estilo);
    this.design = 'novo';
    this.chave = 'titaN|' + this.id + '|';
    // v0.15.0: o esqueleto vem de um método (o Titã pintado usa o da arte: arte-tita-pintado.js)
    this.E = this.criarEsqueleto();
    this.mov = this.rb.movimento || {};
    const k = this.mov.escurecerTras || 0, rb = this.rb;
    this.cor = [0, k].map((e) => ({
      v: escurecer(rb.corVerde, e), vc: escurecer(rb.corVerdeClaro, e), ve: escurecer(rb.corVerdeEscuro, e), vs: escurecer(rb.corSombra || '#3a4a24', e),
      a: escurecer(rb.corAreia, e), ac: escurecer(rb.corAreiaClara || '#e0cd94', e), ae: escurecer(rb.corAreiaEscura, e),
      m: escurecer(rb.corMetal, e), mc: escurecer(rb.corMetalClaro, e), me: escurecer(rb.corMetalEscuro, e),
      bocal: escurecer('#26221f', e), faixa: escurecer(rb.corFaixa || '#d9822b', e)
    }));
    // centro do punho na pose neutra (o Soco-Foguete sai daqui: src/game/efeitos-tita.js)
    const S = this.S, ex = this.E.ombroF.x + Math.cos(this.E.bracoF) * this.E.braco, ey = this.E.ombroF.y + Math.sin(this.E.bracoF) * this.E.braco;
    const Lp = this.E.antebraco + this.E.punho;
    this.punho = { x: (ex + Math.cos(this.E.antebracoF) * Lp) * S, y: (ey + Math.sin(this.E.antebracoF) * Lp) * S };
    // temporários por quadro (sem lixo na memória)
    this.pernas = [0, 1].map(() => ({ q: { x: 0, y: 0 }, j: { x: 0, y: 0 }, p: { x: 0, y: 0 }, aC: 0, aK: 0, aPe: 0, aDedo: 0, bx: 0, by: 0, ba: 0 }));
    this.ch = { ax: 0, ay: 0, incl: 0, x: 0, y: 0, ca: 1, sa: 0, dir: 1, t: null };
    this.mv = { a1: [0, 0], a2: [0, 0], rec: [0, 0] }; this.pc0 = { x: 0, y: 0, a: 0, d: 0 }; this.recuoMao = 0; this.t5 = { x: 0, y: 0 };
    this.t1 = { x: 0, y: 0 }; this.t2 = { x: 0, y: 0 }; this.t3 = { x: 0, y: 0 }; this.t4 = { x: 0, y: 0 };
  }

  criarEsqueleto() { return ESQ; }
  // v0.15.0: ordem de desenho (o Titã pintado tem a cabeça atrás do tronco e o lançador na frente)
  get cabecaAtras() { return false; }
  get lancadorNaFrente() { return false; }

  criarRepintada() { return new ArteTitaNovoRepintada(this.fichaOrig, this.estiloOrig); }

  // Placa com volume: sombreado do motor + luz da esquerda, camuflagem e desgaste nas bordas.
  //   cx = caixa {x0, y0, x1, y1} da forma; op: camo (semente), n (quantas manchas), desgaste
  placa(g, caminho, cores, cx, op = {}) {
    const esp = this.esp, rb = this.rb;
    sombreado(g, caminho, cores[0], cores[1], cores[2], cx.y0, cx.y1, esp, op.luz ?? 0.24, op.sombra ?? 0.28, (gg) => {
      if (op.camo) this.camo(gg, cx, op.camo, op.n || 3, op.areia || rb.corAreia, op.escuro || cores[2], op.alfa ?? 0.85);
      // luz de cima à ESQUERDA (a de cima já vem do sombreado) e sombra leve à direita
      const w = cx.x1 - cx.x0, gr = gg.createLinearGradient(cx.x0, 0, cx.x1, 0);
      gr.addColorStop(0, 'rgba(255,255,235,0.16)'); gr.addColorStop(0.3, 'rgba(255,255,235,0)');
      gr.addColorStop(0.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.14)');
      gg.fillStyle = gr; gg.fillRect(cx.x0 - 0.01, cx.y0 - 0.01, w + 0.02, cx.y1 - cx.y0 + 0.02);
      if (op.desgaste !== false) this.desgaste(gg, caminho, cx, op.camo || 'p');
    });
  }

  // Manchas de camuflagem (fixas por semente): areia e verde escuro, bordas irregulares.
  camo(g, cx, semente, n, areia, escuro, alfa) {
    const r = sorteador(semente), w = cx.x1 - cx.x0, h = cx.y1 - cx.y0;
    for (let i = 0; i < n; i++) {
      const x = cx.x0 + w * (0.08 + r() * 0.84), y = cx.y0 + h * (0.1 + r() * 0.8);
      const rx = Math.max(w, h) * (0.09 + r() * 0.1), ry = rx * (0.45 + r() * 0.35), giro = (r() - 0.5) * 0.9;
      g.fillStyle = i % 3 === 2 ? escuro : areia; g.globalAlpha = i % 3 === 2 ? alfa * 0.55 : alfa;
      g.beginPath();
      for (let k = 0; k < 11; k++) {
        const a = k / 11 * Math.PI * 2, f = 0.62 + r() * 0.55;
        const px = Math.cos(a) * rx * f, py = Math.sin(a) * ry * f;
        const qx = x + px * Math.cos(giro) - py * Math.sin(giro), qy = y + px * Math.sin(giro) + py * Math.cos(giro);
        if (k) g.lineTo(qx, qy); else g.moveTo(qx, qy);
      }
      g.closePath(); g.fill();
    }
    g.globalAlpha = 1;
  }

  // Desgaste: lascas claras na borda de cima e alguns riscos.
  desgaste(g, caminho, cx, semente) {
    const esp = this.esp, r = sorteador(semente + '#d');
    g.save();
    g.translate(0, -esp * 0.7); caminho(g);
    g.setLineDash([0.015 + r() * 0.02, 0.06 + r() * 0.06, 0.03, 0.1 + r() * 0.08]);
    g.strokeStyle = 'rgba(255,248,215,0.38)'; g.lineWidth = esp * 0.55; g.stroke();
    g.restore();
    g.setLineDash([]);
    g.strokeStyle = 'rgba(255,248,215,0.22)'; g.lineWidth = esp * 0.3;
    const w = cx.x1 - cx.x0, h = cx.y1 - cx.y0;
    for (let i = 0; i < 3; i++) {
      const x = cx.x0 + w * (0.15 + r() * 0.7), y = cx.y0 + h * (0.2 + r() * 0.6), L = Math.min(w, h) * (0.06 + r() * 0.08);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y - L * 0.35 * (r() - 0.3)); g.stroke();
    }
  }

  // Linha de painel "gravada": traço escuro com um fio de luz embaixo.
  linha(g, pts, fechar = false) {
    const esp = this.esp, desenhar = (dy) => {
      g.beginPath(); g.moveTo(pts[0], pts[1] + dy);
      for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1] + dy);
      if (fechar) g.closePath();
    };
    desenhar(-esp * 0.35); g.strokeStyle = 'rgba(255,250,225,0.22)'; g.lineWidth = esp * 0.35; g.stroke();
    desenhar(0); g.strokeStyle = contorno(); g.globalAlpha = 0.7; g.lineWidth = esp * 0.42; g.stroke(); g.globalAlpha = 1;
  }

  // Faixa de outra cor na parte de baixo de uma placa (acabamento areia da vitrine).
  faixa(g, caminho, yTopo, cor, cx) {
    g.save(); caminho(g); g.clip();
    g.fillStyle = cor; g.fillRect(cx.x0 - 0.05, cx.y0 - 0.05, cx.x1 - cx.x0 + 0.1, yTopo - cx.y0 + 0.05);
    const gr = g.createLinearGradient(0, yTopo, 0, cx.y0);
    gr.addColorStop(0, 'rgba(255,250,220,0.25)'); gr.addColorStop(0.4, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.2)');
    g.fillStyle = gr; g.fillRect(cx.x0 - 0.05, cx.y0 - 0.05, cx.x1 - cx.x0 + 0.1, yTopo - cx.y0 + 0.05);
    g.restore();
    g.save(); caminho(g); g.clip(); this.linha(g, [cx.x0 - 0.05, yTopo, cx.x1 + 0.05, yTopo]); g.restore();
    caminho(g); g.lineWidth = this.esp; g.strokeStyle = contorno(); g.stroke();
  }

  // ======================================================== peças
  get pecaTronco() {
    const c = this.cor[0], esp = this.esp, K = this.E.cabine, rb = this.rb;
    return this.pc('tronco', { x0: -1.08, y0: -0.72, x1: 1.14, y1: 1.12 }, (g) => {
      const casca = (gg) => {
        gg.beginPath(); gg.moveTo(-0.55, -0.56);
        gg.bezierCurveTo(-0.92, -0.5, -1.0, -0.1, -0.98, 0.25);
        gg.bezierCurveTo(-0.96, 0.62, -0.72, 0.9, -0.3, 0.97);
        gg.lineTo(0.38, 1.0);
        gg.bezierCurveTo(0.7, 0.98, 0.92, 0.82, 1.0, 0.5);
        gg.bezierCurveTo(1.07, 0.15, 1.02, -0.2, 0.88, -0.36);
        gg.bezierCurveTo(0.72, -0.55, 0.4, -0.6, 0.1, -0.6);
        gg.closePath();
      };
      const CX = { x0: -1.0, y0: -0.6, x1: 1.05, y1: 1.0 };
      this.placa(g, casca, [c.v, c.vc, c.ve], CX, { camo: 'tronco', n: 9 });
      g.save(); casca(g); g.clip();
      // placa das costas (camada por cima da casca) com acabamento areia na borda de dentro
      const dorso = (gg) => { gg.beginPath(); gg.moveTo(-1.04, 0.1); gg.bezierCurveTo(-1.04, 0.66, -0.72, 1.02, -0.06, 1.06); gg.lineTo(0.02, 0.8);
        gg.bezierCurveTo(-0.42, 0.74, -0.68, 0.5, -0.74, 0.1); gg.closePath(); };
      this.placa(g, dorso, [c.v, c.vc, c.ve], { x0: -1.04, y0: 0.1, x1: 0.02, y1: 1.06 }, { camo: 'dorso', n: 4 });
      const borda = (gg) => { gg.beginPath(); gg.moveTo(0.02, 0.8); gg.bezierCurveTo(-0.42, 0.74, -0.68, 0.5, -0.74, 0.1); gg.lineTo(-0.63, 0.1);
        gg.bezierCurveTo(-0.58, 0.42, -0.38, 0.63, 0.04, 0.69); gg.closePath(); };
      this.placa(g, borda, [c.a, c.ac, c.ae], { x0: -0.74, y0: 0.1, x1: 0.04, y1: 0.8 }, { camo: 'borda', n: 2, areia: c.v, alfa: 0.35 });
      // placas da barriga (areia), em duas faixas, embaixo da cabine
      const b1 = (gg) => poligono(gg, [-0.05, -0.1, 1.08, -0.1, 1.0, -0.33, 0.0, -0.33]);
      this.placa(g, b1, [c.a, c.ac, c.ae], { x0: -0.05, y0: -0.33, x1: 1.08, y1: -0.1 }, { camo: 'b1', n: 2, areia: c.v, alfa: 0.4 });
      const b2 = (gg) => poligono(gg, [0.04, -0.37, 0.96, -0.37, 0.7, -0.66, 0.1, -0.66]);
      this.placa(g, b2, [c.a, c.ac, c.ae], { x0: 0.04, y0: -0.66, x1: 0.96, y1: -0.37 }, { camo: 'b2', n: 2, areia: c.v, alfa: 0.4 });
      // grade de ventilação do lado (atrás do braço)
      // linhas de painel
      this.linha(g, [-0.98, -0.02, -0.55, -0.08, -0.3, -0.36]);
      this.linha(g, [-0.3, 0.97, -0.18, 0.8]);
      this.linha(g, [0.86, 0.72, 0.72, 0.5]);
      g.restore();
      casca(g); g.lineWidth = esp; g.strokeStyle = contorno(); g.stroke();
      // gola do pescoço
      sombreado(g, (gg) => retArred(gg, -0.02, 0.84, 0.5, 0.2, 0.06), c.me, c.m, '#34393c', 0.84, 1.04, esp);
      for (const x of [0.08, 0.2, 0.32]) this.linha(g, [x, 0.87, x, 1.01]);
      // CABINE: moldura sextavada areia, aro de metal, vidro, piloto (olhos por quadro)
      const hexa = (gg, r) => { gg.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3, x = K.x + Math.cos(a) * r, y = K.y + Math.sin(a) * r * 0.98; if (k) gg.lineTo(x, y); else gg.moveTo(x, y); } gg.closePath(); };
      this.placa(g, (gg) => hexa(gg, 0.5), [c.a, c.ac, c.ae], { x0: K.x - 0.5, y0: K.y - 0.5, x1: K.x + 0.5, y1: K.y + 0.5 }, { camo: 'moldura', n: 3, areia: c.v, alfa: 0.45 });
      for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; this.linha(g, [K.x + Math.cos(a) * 0.4, K.y + Math.sin(a) * 0.4, K.x + Math.cos(a) * 0.5, K.y + Math.sin(a) * 0.49]); }
      circulo(g, K.x, K.y, K.r * 1.08, c.me, esp);
      circulo(g, K.x, K.y, K.r * 0.92, '#1d2a31', esp * 0.8);
      // piloto: corpo, braços nos controles, cabeça (rosto escuro; os olhos são por quadro)
      const P = { x: K.x, y: K.y };
      retArred(g, P.x - 0.14, P.y - 0.3, 0.28, 0.2, 0.06); g.fillStyle = rb.corRobo; g.fill(); g.lineWidth = esp * 0.6; g.strokeStyle = contorno(); g.stroke();
      retArred(g, P.x + 0.06, P.y - 0.24, 0.16, 0.06, 0.03); g.fillStyle = rb.corRobo; g.fill(); g.stroke();
      retArred(g, P.x + 0.12, P.y - 0.3, 0.16, 0.08, 0.02); g.fillStyle = c.me; g.fill(); g.stroke();
      circulo(g, P.x + 0.2, P.y - 0.19, 0.025, '#ff5a4a', 0);
      circulo(g, P.x + 0.02, P.y + 0.04, 0.15, rb.corRobo, esp * 0.6);
      retArred(g, P.x - 0.09, P.y - 0.03, 0.22, 0.13, 0.05); g.fillStyle = '#1c2a33'; g.fill();
      g.lineWidth = esp * 0.6; g.strokeStyle = contorno(); g.beginPath(); g.moveTo(P.x + 0.02, P.y + 0.19); g.lineTo(P.x + 0.02, P.y + 0.26); g.stroke();
      circulo(g, P.x + 0.02, P.y + 0.27, 0.022, '#ff5a4a', 0);
      // vidro (azulado, mais claro em cima) e reflexos
      g.save(); g.beginPath(); g.arc(K.x, K.y, K.r * 0.92, 0, Math.PI * 2); g.clip();
      const gv = g.createLinearGradient(K.x - 0.3, K.y + 0.3, K.x + 0.2, K.y - 0.3);
      gv.addColorStop(0, 'rgba(200,240,250,0.42)'); gv.addColorStop(0.5, 'rgba(169,220,234,0.18)'); gv.addColorStop(1, 'rgba(60,110,130,0.3)');
      g.fillStyle = gv; g.fillRect(K.x - 0.4, K.y - 0.4, 0.8, 0.8);
      g.restore();
      g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 0.035;
      g.beginPath(); g.arc(K.x, K.y, K.r * 0.72, Math.PI * 0.58, Math.PI * 0.92); g.stroke();
      g.lineWidth = 0.018; g.beginPath(); g.arc(K.x, K.y, K.r * 0.72, Math.PI * 1.55, Math.PI * 1.7); g.stroke();
      for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; rebite(g, K.x + Math.cos(a) * 0.44, K.y + Math.sin(a) * 0.43, 0.026, c.mc); }
      // luzes cianas e rebites da carcaça
      for (const [x, y, w] of [[0.66, 0.9, 0.1], [-0.92, 0.42, 0.06]]) { retArred(g, x, y, w, 0.04, 0.015); g.fillStyle = rb.corVisor; g.fill(); g.lineWidth = esp * 0.5; g.strokeStyle = contorno(); g.stroke(); }
      for (const [x, y] of [[-0.88, 0.08], [-0.66, 0.84], [-0.36, 0.95], [-0.5, 0.2], [0.0, -0.22], [0.98, -0.22], [0.12, -0.5], [0.66, -0.5], [-0.7, -0.4]]) rebite(g, x, y, 0.03, c.mc);
    });
  }

  get pecaMochila() {
    const c = this.cor[0], esp = this.esp;
    return this.pc('mochila', { x0: -1.42, y0: -0.72, x1: -0.62, y1: 0.8 }, (g) => {
      // mangueira até o tronco
      g.lineWidth = 0.09; g.strokeStyle = contorno(); g.beginPath(); g.moveTo(-1.1, 0.55); g.quadraticCurveTo(-1.0, 0.78, -0.72, 0.7); g.stroke();
      g.lineWidth = 0.055; g.strokeStyle = c.me; g.stroke();
      // bocais
      for (const b of this.E.bocaisMochila) {
        const bocal = (gg) => poligono(gg, [b.x - 0.07, b.y + 0.16, b.x + 0.07, b.y + 0.16, b.x + 0.1, b.y, b.x - 0.1, b.y]);
        this.placa(g, bocal, [c.m, c.mc, c.me], { x0: b.x - 0.1, y0: b.y, x1: b.x + 0.1, y1: b.y + 0.16 }, { desgaste: false });
        g.beginPath(); g.ellipse(b.x, b.y, 0.085, 0.025, 0, 0, Math.PI * 2); g.fillStyle = '#1d1b19'; g.fill();
      }
      // caixa blindada com tampa areia e grades
      const corpo = (gg) => retArred(gg, -1.34, -0.42, 0.62, 1.04, 0.13);
      this.placa(g, corpo, [c.v, c.vc, c.ve], { x0: -1.34, y0: -0.42, x1: -0.72, y1: 0.62 }, { camo: 'mochila', n: 4 });
      const tampa = (gg) => { gg.beginPath(); gg.moveTo(-1.36, 0.36); gg.quadraticCurveTo(-1.36, 0.68, -1.04, 0.68); gg.lineTo(-0.72, 0.66); gg.lineTo(-0.72, 0.36); gg.closePath(); };
      this.placa(g, tampa, [c.a, c.ac, c.ae], { x0: -1.36, y0: 0.36, x1: -0.72, y1: 0.68 }, { camo: 'tampa', n: 2, areia: c.v, alfa: 0.4 });
      retArred(g, -1.26, -0.28, 0.4, 0.42, 0.05); g.fillStyle = c.me; g.fill(); g.lineWidth = esp * 0.8; g.strokeStyle = contorno(); g.stroke();
      for (let i = 0; i < 5; i++) { retArred(g, -1.22, -0.24 + i * 0.075, 0.32, 0.04, 0.02); g.fillStyle = '#23272a'; g.fill(); }
      this.linha(g, [-1.3, 0.24, -0.76, 0.24]);
      for (const [x, y] of [[-1.25, 0.3], [-0.82, 0.3], [-1.25, -0.36], [-0.82, -0.36]]) rebite(g, x, y, 0.028, c.mc);
    });
  }

  get pecaQuadril() {
    const c = this.cor[0], esp = this.esp;
    return this.pc('quadril', { x0: -0.66, y0: -1.0, x1: 0.66, y1: -0.28 }, (g) => {
      sombreado(g, (gg) => retArred(gg, -0.56, -0.92, 1.12, 0.58, 0.16), c.me, c.m, '#2c3033', -0.92, -0.34, esp);
      for (let i = 0; i < 5; i++) this.linha(g, [-0.42 + i * 0.2, -0.4, -0.42 + i * 0.2, -0.86]);
    });
  }

  // Saias do quadril: 0 frente, 1 lado (por cima da junta do quadril da frente), 2 trás.
  pecaSaia(n) {
    const c = this.cor[0];
    const formas = [
      [-0.11, 0.06, 0.15, 0.06, 0.19, -0.3, 0.07, -0.42, -0.11, -0.35],
      [-0.28, 0.08, 0.28, 0.08, 0.32, -0.34, 0.19, -0.52, -0.19, -0.52, -0.32, -0.34],
      [-0.15, 0.06, 0.15, 0.06, 0.13, -0.36, -0.02, -0.46, -0.21, -0.32]
    ];
    const f = formas[n], xs = f.filter((_, i) => i % 2 === 0), ys = f.filter((_, i) => i % 2 === 1);
    const cx = { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
    return this.pc('saia' + n, { x0: cx.x0 - 0.06, y0: cx.y0 - 0.06, x1: cx.x1 + 0.06, y1: cx.y1 + 0.06 }, (g) => {
      const forma = (gg) => poligono(gg, f);
      this.placa(g, forma, n === 0 ? [c.a, c.ac, c.ae] : [c.v, c.vc, c.ve], cx, { camo: 'saia' + n, n: 3, areia: n === 0 ? c.v : undefined, alfa: n === 0 ? 0.4 : 0.85 });
      this.faixa(g, forma, cx.y0 + (cx.y1 - cx.y0) * 0.26, n === 0 ? c.ae : c.a, cx);
      rebite(g, 0, -0.04, 0.03, c.mc);
      if (n === 1) { rebite(g, -0.18, -0.06, 0.028, c.mc); rebite(g, 0.18, -0.06, 0.028, c.mc); this.linha(g, [0, -0.1, 0, -0.34]); }
    });
  }

  get pecaCabeca() {
    const c = this.cor[0], esp = this.esp, rb = this.rb;
    return this.pc('cabeca', { x0: -0.5, y0: -0.1, x1: 0.52, y1: 1.02 }, (g) => {
      // antena (com base)
      g.lineWidth = 0.05; g.strokeStyle = contorno(); g.beginPath(); g.moveTo(-0.22, 0.4); g.lineTo(-0.32, 0.92); g.stroke();
      g.lineWidth = 0.024; g.strokeStyle = c.mc; g.stroke();
      circulo(g, -0.325, 0.94, 0.04, c.me, esp * 0.7);
      // capacete: verde embaixo, cúpula areia em cima
      const cap = (gg) => { gg.beginPath(); gg.moveTo(-0.33, 0.0); gg.lineTo(-0.37, 0.25); gg.quadraticCurveTo(-0.37, 0.56, -0.02, 0.57);
        gg.quadraticCurveTo(0.31, 0.57, 0.4, 0.32); gg.lineTo(0.42, 0.1); gg.lineTo(0.31, -0.03); gg.closePath(); };
      const CX = { x0: -0.37, y0: -0.03, x1: 0.42, y1: 0.57 };
      this.placa(g, cap, [c.v, c.vc, c.ve], CX, { camo: 'capacete', n: 3 });
      g.save(); cap(g); g.clip();
      const cupula = (gg) => { gg.beginPath(); gg.moveTo(-0.45, 0.36); gg.quadraticCurveTo(0.0, 0.44, 0.45, 0.4); gg.lineTo(0.45, 0.7); gg.lineTo(-0.45, 0.7); gg.closePath(); };
      this.placa(g, cupula, [c.a, c.ac, c.ae], { x0: -0.37, y0: 0.36, x1: 0.42, y1: 0.57 }, { camo: 'cupula', n: 2, areia: c.v, alfa: 0.45 });
      g.restore();
      cap(g); g.lineWidth = esp; g.strokeStyle = contorno(); g.stroke();
      this.linha(g, [-0.05, 0.55, 0.0, 0.42]);   // crista
      // queixeira areia
      const queixo = (gg) => poligono(gg, [0.06, 0.13, 0.42, 0.13, 0.4, 0.02, 0.3, -0.05, 0.08, -0.02]);
      this.placa(g, queixo, [c.a, c.ac, c.ae], { x0: 0.06, y0: -0.05, x1: 0.42, y1: 0.13 }, { desgaste: false });
      for (const x of [0.18, 0.28]) this.linha(g, [x, 0.1, x, 0.0]);
      // visor: moldura escura e vidro ciano com brilho
      poligono(g, [0.0, 0.15, 0.44, 0.15, 0.44, 0.36, 0.05, 0.36]); g.fillStyle = '#163c46'; g.fill(); g.lineWidth = esp * 0.9; g.strokeStyle = contorno(); g.stroke();
      poligono(g, [0.07, 0.19, 0.4, 0.19, 0.4, 0.32, 0.1, 0.32]); g.fillStyle = rb.corVisor; g.fill();
      g.globalAlpha = 0.55; poligono(g, [0.12, 0.28, 0.38, 0.28, 0.38, 0.31, 0.13, 0.31]); g.fillStyle = '#ffffff'; g.fill(); g.globalAlpha = 1;
      // "orelha": módulo lateral de metal com grades e luz
      this.placa(g, (gg) => { gg.beginPath(); gg.arc(-0.15, 0.21, 0.15, 0, Math.PI * 2); }, [c.m, c.mc, c.me], { x0: -0.3, y0: 0.06, x1: 0.0, y1: 0.36 }, { desgaste: false });
      circulo(g, -0.15, 0.21, 0.085, c.me, esp * 0.6);
      for (const dy of [-0.03, 0, 0.03]) { g.lineWidth = esp * 0.4; g.strokeStyle = '#23272a'; g.beginPath(); g.moveTo(-0.2, 0.21 + dy); g.lineTo(-0.1, 0.21 + dy); g.stroke(); }
      circulo(g, -0.02, 0.31, 0.022, rb.corVisor, esp * 0.4);
      rebite(g, -0.27, 0.12, 0.022, c.mc); rebite(g, -0.27, 0.3, 0.022, c.mc);
    });
  }

  // Lançador do ombro, armado: caixa camuflada com trilhos areia, tampa lateral, mira e a
  // face em 3/4 com as 6 pontas (n = ponta que acabou de sair, ou this.pontas = todas).
  // fora (v0.28.0) = quantas pontas já saíram na salva (0 = todas no lugar)
  pecaLancador(fora) {
    const c = this.cor[0], esp = this.esp, L = this.d.cL, OY = this.d.oy, xf = L - 0.2, rb = this.rb;
    return this.pc(this.nomeLancador(fora), { x0: -0.9, y0: Math.min(-0.3, OY - 0.52), x1: L + 0.16, y1: OY + 0.56 }, (g) => {
      // suporte e articulação
      this.placa(g, (gg) => poligono(gg, [-0.18, -0.06, 0.14, -0.06, 0.1, OY - 0.28, -0.22, OY - 0.28]), [c.m, c.mc, c.me], { x0: -0.22, y0: -0.06, x1: 0.14, y1: OY - 0.28 }, { desgaste: false });
      circulo(g, 0, 0, 0.17, c.me, esp); circulo(g, 0, 0, 0.07, c.m, esp * 0.6);
      // caixa
      const caixa = (gg) => retArred(gg, -0.72, OY - 0.33, xf + 0.72, 0.66, 0.08);
      const CX = { x0: -0.72, y0: OY - 0.33, x1: xf, y1: OY + 0.33 };
      this.placa(g, caixa, [c.v, c.vc, c.ve], CX, { camo: 'lancador', n: 5 });
      // trilhos areia em cima e embaixo
      for (const [y, h] of [[OY + 0.2, 0.17], [OY - 0.38, 0.14]]) {
        this.placa(g, (gg) => retArred(gg, -0.77, y, xf + 0.76, h, 0.05), [c.a, c.ac, c.ae], { x0: -0.77, y0: y, x1: xf, y1: y + h }, { camo: 'trilho' + y, n: 2, areia: c.v, alfa: 0.35 });
        for (const x of [-0.68, -0.38, -0.08]) rebite(g, x, y + h / 2, 0.024, c.mc);
      }
      // tampa lateral e grade de trás
      this.linha(g, [-0.5, OY - 0.17, -0.06, OY - 0.17, -0.06, OY + 0.14, -0.5, OY + 0.14], true);
      for (const [x, y] of [[-0.46, OY - 0.13], [-0.1, OY - 0.13], [-0.46, OY + 0.1], [-0.1, OY + 0.1]]) rebite(g, x, y, 0.022, c.mc);
      for (let i = 0; i < 3; i++) { retArred(g, -0.68, OY - 0.14 + i * 0.1, 0.12, 0.05, 0.02); g.fillStyle = '#23272a'; g.fill(); }
      // mira em cima
      this.placa(g, (gg) => retArred(gg, -0.3, OY + 0.36, 0.22, 0.14, 0.04), [c.m, c.mc, c.me], { x0: -0.3, y0: OY + 0.36, x1: -0.08, y1: OY + 0.5 }, { desgaste: false });
      circulo(g, -0.08, OY + 0.43, 0.035, rb.corVisor, esp * 0.6);
      // face da frente com os bocais
      const face = (gg) => poligono(gg, [xf, OY - 0.36, xf + 0.25, OY - 0.3, xf + 0.25, OY + 0.31, xf, OY + 0.38]);
      this.placa(g, face, [c.m, c.mc, c.me], { x0: xf, y0: OY - 0.36, x1: xf + 0.25, y1: OY + 0.38 }, { desgaste: false, luz: 0.3, sombra: 0.25 });
      const cores = rb.corMisseis;
      for (let lin = 0; lin < 3; lin++) for (let col = 0; col < 2; col++) {
        const i = lin * 2 + col, [cx, cy, enc] = this.bocal(i);
        this.bocalVazio(g, i);
        if (i < fora) continue;
        g.beginPath(); g.ellipse(cx + 0.005, cy, 0.032 * enc, 0.052, 0, 0, Math.PI * 2);
        g.fillStyle = cores[(lin + col) % cores.length]; g.fill();
        g.beginPath(); g.ellipse(cx - 0.008, cy + 0.02, 0.01, 0.014, 0, 0, Math.PI * 2);
        g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill();
      }
    });
  }

  // Ombreira em 3 placas (n 0 frente, 1 trás), com acabamento areia, rebites e luz ciana.
  pecaOmbreira(n) {
    const c = this.cor[n], rb = this.rb;
    return this.pc('ombreira' + n, { x0: -0.58, y0: -0.36, x1: 0.5, y1: 0.56 }, (g) => {
      const p2 = (gg) => { gg.beginPath(); gg.moveTo(-0.4, -0.04); gg.lineTo(0.34, -0.04); gg.lineTo(0.3, -0.24); gg.quadraticCurveTo(-0.04, -0.31, -0.37, -0.24); gg.closePath(); };
      const p1 = (gg) => { gg.beginPath(); gg.moveTo(-0.5, -0.06); gg.quadraticCurveTo(-0.53, 0.5, -0.02, 0.5); gg.quadraticCurveTo(0.43, 0.5, 0.45, -0.04); gg.quadraticCurveTo(-0.03, -0.13, -0.5, -0.06); gg.closePath(); };
      const c2 = { x0: -0.4, y0: -0.29, x1: 0.34, y1: -0.04 }, c1 = { x0: -0.52, y0: -0.1, x1: 0.45, y1: 0.5 };
      this.placa(g, p2, [c.v, c.vc, c.ve], c2, { camo: 'omb2' + n, n: 2 }); this.faixa(g, p2, -0.235, c.a, c2);
      this.placa(g, p1, [c.v, c.vc, c.ve], c1, { camo: 'omb1' + n, n: 5 }); this.faixa(g, p1, -0.03, c.a, c1);
      for (const [x, y] of [[-0.38, 0.06], [-0.02, 0.41], [0.33, 0.08], [-0.28, -0.15], [0.22, -0.15]]) rebite(g, x, y, 0.028, c.mc);
      this.linha(g, [-0.15, 0.46, -0.24, 0.12]);
      retArred(g, 0.12, 0.22, 0.12, 0.04, 0.015); g.fillStyle = escurecer(rb.corVisor, n ? this.mov.escurecerTras : 0); g.fill(); g.lineWidth = this.esp * 0.5; g.strokeStyle = contorno(); g.stroke();
    });
  }

  // Braço (ombro → cotovelo, pendurado), com a âncora do pistão na frente.
  pecaBraco(n) {
    const c = this.cor[n], L = this.E.braco;
    return this.pc('braco' + n, { x0: -0.24, y0: -L - 0.16, x1: 0.24, y1: 0.18 }, (g) => {
      const forma = (gg) => retArred(gg, -0.16, -L - 0.08, 0.32, L + 0.22, 0.12);
      this.placa(g, forma, [c.v, c.vc, c.ve], { x0: -0.16, y0: -L - 0.08, x1: 0.16, y1: 0.14 }, { camo: 'braco' + n, n: 3 });
      this.placa(g, (gg) => retArred(gg, -0.04, -L + 0.06, 0.18, L - 0.16, 0.06), [c.a, c.ac, c.ae], { x0: -0.04, y0: -L + 0.06, x1: 0.14, y1: -0.1 }, { camo: 'bracoA' + n, n: 1, areia: c.v, alfa: 0.4 });
      this.linha(g, [-0.12, -0.2, -0.06, -0.2]);
      rebite(g, 0.05, -0.16, 0.025, c.mc); rebite(g, 0.05, -L + 0.12, 0.025, c.mc);
      circulo(g, this.E.pistaoBraco[0], this.E.pistaoBraco[1], 0.045, c.me, this.esp * 0.6);
    });
  }

  // Cotovelo: junta escura com a tampa areia por fora (gira com o braço).
  pecaCotovelo(n) {
    const c = this.cor[n];
    return this.pc('cotovelo' + n, { x0: -0.3, y0: -0.28, x1: 0.24, y1: 0.24 }, (g) => {
      circulo(g, 0, 0, 0.15, c.me, this.esp); circulo(g, 0, 0, 0.06, c.m, this.esp * 0.6);
      const tampa = (gg) => poligono(gg, [-0.02, 0.19, -0.2, 0.14, -0.27, -0.02, -0.2, -0.18, -0.02, -0.23, -0.09, -0.02]);
      this.placa(g, tampa, [c.a, c.ac, c.ae], { x0: -0.27, y0: -0.23, x1: -0.02, y1: 0.19 }, { camo: 'cot' + n, n: 1, areia: c.v, alfa: 0.35 });
      rebite(g, -0.17, -0.02, 0.026, c.mc);
    });
  }

  // Antebraço (cotovelo → pulso, ao longo de +x). 0: placa areia, propulsores no pulso e
  // canhãozinho embaixo; 1: com o cilindro de faixas laranja e a mangueira.
  pecaAntebraco(n) {
    const c = this.cor[n], L = this.E.antebraco, esp = this.esp;
    return this.pc('antebraco' + n, { x0: -0.24, y0: -0.4, x1: L + 0.16, y1: 0.42 }, (g) => {
      if (n === 1) {
        g.lineWidth = 0.07; g.strokeStyle = contorno(); g.beginPath(); g.moveTo(0.06, 0.3); g.quadraticCurveTo(-0.16, 0.34, -0.12, 0.1); g.stroke();
        g.lineWidth = 0.04; g.strokeStyle = c.me; g.stroke();
      }
      const forma = (gg) => { gg.beginPath(); gg.moveTo(-0.15, 0.15); gg.lineTo(0.48, 0.21); gg.quadraticCurveTo(L - 0.06, 0.22, L - 0.06, 0.12);
        gg.lineTo(L - 0.06, -0.14); gg.quadraticCurveTo(L - 0.06, -0.23, 0.48, -0.23); gg.lineTo(-0.15, -0.16); gg.quadraticCurveTo(-0.2, 0, -0.15, 0.15); gg.closePath(); };
      if (n === 0) {   // canhãozinho embaixo (por trás do antebraço)
        this.placa(g, (gg) => retArred(gg, 0.2, -0.3, 0.52, 0.11, 0.04), [c.me, c.m, '#2c3033'], { x0: 0.2, y0: -0.3, x1: 0.72, y1: -0.19 }, { desgaste: false });
        circulo(g, 0.72, -0.245, 0.042, '#1c1c1c', esp * 0.7);
      }
      this.placa(g, forma, [c.v, c.vc, c.ve], { x0: -0.18, y0: -0.23, x1: L - 0.06, y1: 0.22 }, { camo: 'antebraco' + n, n: 3 });
      if (n === 0) {
        const pl = (gg) => poligono(gg, [0.04, 0.15, 0.5, 0.19, 0.55, 0.0, 0.5, -0.17, 0.08, -0.13]);
        this.placa(g, pl, [c.a, c.ac, c.ae], { x0: 0.04, y0: -0.17, x1: 0.55, y1: 0.19 }, { camo: 'pl' + n, n: 2, areia: c.v, alfa: 0.4 });
        this.linha(g, [0.29, 0.17, 0.3, -0.15]);
        for (const [x, y] of [[0.12, 0.1], [0.12, -0.08], [0.44, 0.12], [0.44, -0.1]]) rebite(g, x, y, 0.024, c.mc);
      } else {
        this.placa(g, (gg) => retArred(gg, 0.02, 0.12, 0.5, 0.24, 0.11), [c.m, c.mc, c.me], { x0: 0.02, y0: 0.12, x1: 0.52, y1: 0.36 }, { desgaste: false });
        for (const x of [0.14, 0.36]) { g.fillStyle = c.faixa; g.fillRect(x, 0.135, 0.06, 0.21); }
        circulo(g, 0.52, 0.24, 0.05, '#1c1c1c', esp * 0.6);
        this.linha(g, [0.1, -0.15, 0.5, -0.18]);
        rebite(g, 0.3, -0.06, 0.024, c.mc);
      }
      // anel do pulso com os propulsores (apontam para trás)
      this.placa(g, (gg) => retArred(gg, L - 0.1, -0.19, 0.13, 0.38, 0.05), [c.me, c.m, '#2c3033'], { x0: L - 0.1, y0: -0.19, x1: L + 0.03, y1: 0.19 }, { desgaste: false });
      if (n === 0) for (const y of [0.1, -0.1]) {   // propulsores do pulso (embutidos no anel)
        circulo(g, L - 0.035, y, 0.04, '#1d1b19', esp * 0.5); circulo(g, L - 0.035, y, 0.018, escurecer(this.rb.corChama[1], 0.35), 0);
      }
      circulo(g, this.E.pistaoAntebraco[0], this.E.pistaoAntebraco[1] - 0.02, 0.045, c.me, esp * 0.6);
    });
  }

  // Punho grande (0 = punho-foguete da frente; 1 = mão de trás): placas nos nós dos dedos.
  pecaMao(n) {
    const c = this.cor[n];
    return this.pc('mao' + n, { x0: -0.3, y0: -0.32, x1: 0.38, y1: 0.32 }, (g) => {
      this.placa(g, (gg) => retArred(gg, -0.25, -0.18, 0.14, 0.36, 0.04), [c.m, c.mc, c.me], { x0: -0.25, y0: -0.18, x1: -0.11, y1: 0.18 }, { desgaste: false });
      const palma = (gg) => retArred(gg, -0.15, -0.26, 0.4, 0.48, 0.11);
      this.placa(g, palma, [c.v, c.vc, c.ve], { x0: -0.15, y0: -0.26, x1: 0.25, y1: 0.22 }, { camo: 'mao' + n, n: 2 });
      for (const y of [0.07, -0.07, -0.21]) {
        const dedo = (gg) => retArred(gg, 0.13, y, 0.2, 0.14, 0.05);
        this.placa(g, dedo, [c.a, c.ac, c.ae], { x0: 0.13, y0: y, x1: 0.33, y1: y + 0.14 }, { desgaste: false, luz: 0.3 });
        this.linha(g, [0.22, y + 0.03, 0.22, y + 0.11]);
      }
      const polegar = (gg) => retArred(gg, -0.06, 0.13, 0.26, 0.13, 0.055);
      this.placa(g, polegar, [c.a, c.ac, c.ae], { x0: -0.06, y0: 0.13, x1: 0.2, y1: 0.26 }, { desgaste: false });
      rebite(g, -0.03, -0.04, 0.028, c.mc);
    });
  }
  get pecaPunho() { return this.pecaMao(0); }

  // Coxa (quadril → joelho, pendurada): grossa, placa areia na frente.
  pecaCoxa(n) {
    const c = this.cor[n], L = this.L1;
    return this.pc('coxa' + n, { x0: -0.38, y0: -L - 0.18, x1: 0.38, y1: 0.26 }, (g) => {
      const forma = (gg) => { gg.beginPath(); gg.moveTo(-0.27, 0.2); gg.lineTo(0.25, 0.2); gg.quadraticCurveTo(0.34, -0.15, 0.25, -L + 0.04);
        gg.quadraticCurveTo(0.22, -L - 0.12, 0.06, -L - 0.12); gg.lineTo(-0.14, -L - 0.12); gg.quadraticCurveTo(-0.24, -L - 0.06, -0.23, -L + 0.14);
        gg.quadraticCurveTo(-0.33, -0.12, -0.27, 0.2); gg.closePath(); };
      this.placa(g, forma, [c.v, c.vc, c.ve], { x0: -0.3, y0: -L - 0.12, x1: 0.3, y1: 0.2 }, { camo: 'coxa' + n, n: 4 });
      const pl = (gg) => poligono(gg, [0.0, -0.02, 0.29, -0.1, 0.26, -0.5, 0.12, -0.6, 0.0, -0.52]);
      this.placa(g, pl, [c.a, c.ac, c.ae], { x0: 0.0, y0: -0.6, x1: 0.29, y1: -0.02 }, { camo: 'coxaA' + n, n: 2, areia: c.v, alfa: 0.4 });
      this.linha(g, [-0.24, -0.32, -0.04, -0.32]);
      for (const [x, y] of [[-0.15, -0.1], [-0.15, -0.52], [0.08, -0.12]]) rebite(g, x, y, 0.026, c.mc);
      circulo(g, this.E.pistaoCoxa[0], this.E.pistaoCoxa[1], 0.045, c.me, this.esp * 0.6);
    });
  }

  // Joelheira (separada, por cima do joelho).
  pecaJoelheira(n) {
    const c = this.cor[n];
    return this.pc('joelheira' + n, { x0: -0.18, y0: -0.26, x1: 0.38, y1: 0.28 }, (g) => {
      const forma = (gg) => { gg.beginPath(); gg.moveTo(-0.04, 0.2); gg.lineTo(0.2, 0.17); gg.quadraticCurveTo(0.33, 0.06, 0.31, -0.03);
        gg.lineTo(0.23, -0.18); gg.lineTo(0.0, -0.17); gg.quadraticCurveTo(-0.12, -0.01, -0.04, 0.2); gg.closePath(); };
      this.placa(g, forma, [c.a, c.ac, c.ae], { x0: -0.1, y0: -0.18, x1: 0.33, y1: 0.2 }, { camo: 'joelho' + n, n: 2, areia: c.v, alfa: 0.4 });
      this.linha(g, [0.1, 0.17, 0.19, -0.16]);
      rebite(g, 0.23, 0.01, 0.028, c.mc); rebite(g, 0.01, 0.02, 0.024, c.mc);
    });
  }

  // Canela (joelho → tornozelo, pendurada): mais larga embaixo, placa areia na frente e o
  // propulsor na panturrilha (atrás).
  pecaCanela(n) {
    const c = this.cor[n], L = this.L2, esp = this.esp, [bx, by] = this.E.propulsorCanela;
    return this.pc('canela' + n, { x0: -0.52, y0: -L - 0.14, x1: 0.38, y1: 0.2 }, (g) => {
      // propulsor da panturrilha (atrás da canela)
      this.placa(g, (gg) => retArred(gg, bx - 0.12, by + 0.06, 0.24, 0.42, 0.07), [c.m, c.mc, c.me], { x0: bx - 0.12, y0: by + 0.06, x1: bx + 0.12, y1: by + 0.48 }, { desgaste: false });
      poligono(g, [bx - 0.07, by + 0.08, bx + 0.07, by + 0.08, bx + 0.09, by, bx - 0.09, by]); g.fillStyle = c.me; g.fill(); g.lineWidth = esp * 0.8; g.strokeStyle = contorno(); g.stroke();
      g.beginPath(); g.ellipse(bx, by, 0.075, 0.022, 0, 0, Math.PI * 2); g.fillStyle = '#1d1b19'; g.fill();
      for (const y of [by + 0.2, by + 0.32]) this.linha(g, [bx - 0.1, y, bx + 0.06, y]);
      const forma = (gg) => { gg.beginPath(); gg.moveTo(-0.22, 0.14); gg.lineTo(0.2, 0.14); gg.lineTo(0.27, -0.3); gg.lineTo(0.31, -L + 0.06);
        gg.quadraticCurveTo(0.3, -L - 0.02, 0.2, -L - 0.02); gg.lineTo(-0.22, -L - 0.02); gg.quadraticCurveTo(-0.31, -L, -0.3, -L + 0.1); gg.lineTo(-0.25, -0.2); gg.closePath(); };
      this.placa(g, forma, [c.v, c.vc, c.ve], { x0: -0.3, y0: -L - 0.02, x1: 0.31, y1: 0.14 }, { camo: 'canela' + n, n: 4 });
      const pl = (gg) => poligono(gg, [0.03, -0.12, 0.26, -0.16, 0.3, -L + 0.08, 0.05, -L + 0.12]);
      this.placa(g, pl, [c.a, c.ac, c.ae], { x0: 0.03, y0: -L + 0.08, x1: 0.3, y1: -0.12 }, { camo: 'canelaA' + n, n: 2, areia: c.v, alfa: 0.4 });
      this.linha(g, [0.04, -0.38, 0.28, -0.4]);
      this.linha(g, [-0.27, -L + 0.18, 0.04, -L + 0.16]);
      for (const [x, y] of [[-0.13, -0.12], [-0.15, -L + 0.08], [0.15, -0.26]]) rebite(g, x, y, 0.026, c.mc);
      circulo(g, this.E.pistaoCanela[0], this.E.pistaoCanela[1], 0.045, c.me, esp * 0.6);
    });
  }

  // Pé em 2 partes: calcanhar (no tornozelo) e dedos (na junta dos dedos), sola escura.
  pecaCalcanhar(n) {
    const c = this.cor[n], esp = this.esp, H = PE_ALTURA;
    return this.pc('calcanhar' + n, { x0: -0.5, y0: -H - 0.06, x1: 0.42, y1: 0.22 }, (g) => {
      retArred(g, -0.44, -H, 0.8, 0.07, 0.03); g.fillStyle = '#2e2e2e'; g.fill(); g.lineWidth = esp; g.strokeStyle = contorno(); g.stroke();
      const forma = (gg) => poligono(gg, [-0.44, -H + 0.06, 0.36, -H + 0.06, 0.36, 0.03, 0.16, 0.16, -0.2, 0.16, -0.42, 0.04]);
      this.placa(g, forma, [c.v, c.vc, c.ve], { x0: -0.44, y0: -H + 0.06, x1: 0.36, y1: 0.16 }, { camo: 'calc' + n, n: 2 });
      const pl = (gg) => poligono(gg, [-0.42, -0.06, -0.08, -0.06, -0.12, 0.14, -0.2, 0.15, -0.41, 0.03]);
      this.placa(g, pl, [c.a, c.ac, c.ae], { x0: -0.42, y0: -0.06, x1: -0.08, y1: 0.15 }, { desgaste: false });
      this.linha(g, [0.12, -0.08, 0.12, 0.1]);
      rebite(g, 0.22, -0.01, 0.024, c.mc);
    });
  }
  pecaDedos(n) {
    const c = this.cor[n], esp = this.esp;
    return this.pc('dedos' + n, { x0: -0.14, y0: -0.12, x1: 0.4, y1: 0.18 }, (g) => {
      retArred(g, -0.08, -0.05, 0.42, 0.06, 0.025); g.fillStyle = '#2e2e2e'; g.fill(); g.lineWidth = esp; g.strokeStyle = contorno(); g.stroke();
      const forma = (gg) => poligono(gg, [-0.08, 0.01, 0.33, 0.01, 0.34, 0.05, 0.22, 0.12, -0.08, 0.13]);
      this.placa(g, forma, [c.a, c.ac, c.ae], { x0: -0.08, y0: 0.01, x1: 0.34, y1: 0.13 }, { desgaste: false, luz: 0.3 });
      for (const x of [0.08, 0.2]) this.linha(g, [x, 0.02, x - 0.02, 0.12]);
    });
  }

  // Junta escura (tornozelo).
  pecaArticulacao(n) {
    const c = this.cor[n];
    return this.pc('junta' + n, { x0: -0.18, y0: -0.18, x1: 0.18, y1: 0.18 }, (g) => {
      circulo(g, 0, 0, 0.14, c.me, this.esp); circulo(g, 0, 0, 0.085, c.m, this.esp * 0.6); circulo(g, 0, 0, 0.03, c.mc, 0);
    });
  }
  // Pistão: cilindro (âncora numa junta, aponta para a outra) e haste cromada que desliza nele.
  pecaCilindro(n) {
    const c = this.cor[n];
    return this.pc('cilindro' + n, { x0: -0.1, y0: -0.11, x1: 0.42, y1: 0.11 }, (g) => {
      this.placa(g, (gg) => retArred(gg, -0.03, -0.05, 0.36, 0.1, 0.035), [c.me, c.m, '#2c3033'], { x0: -0.03, y0: -0.05, x1: 0.33, y1: 0.05 }, { desgaste: false });
      for (const x of [0.1, 0.27]) this.linha(g, [x, -0.045, x, 0.045]);
      circulo(g, 0, 0, 0.04, c.me, this.esp * 0.6);
    });
  }
  pecaHaste(n) {
    const c = this.cor[n];
    return this.pc('haste' + n, { x0: -0.08, y0: -0.07, x1: 0.46, y1: 0.07 }, (g) => {
      this.placa(g, (gg) => retArred(gg, 0, -0.022, 0.44, 0.044, 0.022), [c.mc, '#e6ecef', c.m], { x0: 0, y0: -0.022, x1: 0.44, y1: 0.022 }, { desgaste: false, luz: 0.4 });
      circulo(g, 0, 0, 0.04, c.me, this.esp * 0.6);
    });
  }

  // v0.14.4: peças da folha de repintura (os nomes são os de pc()).
  pecasParaRepintar() {
    const l = [['tronco', this.pecaTronco], ['mochila', this.pecaMochila], ['quadril', this.pecaQuadril], ['cabeca', this.pecaCabeca],
      ['lancador', this.pecaLancador(0)]];
    for (let n = 0; n < 3; n++) l.push(['saia' + n, this.pecaSaia(n)]);
    for (let n = 0; n < 2; n++) {
      l.push(['ombreira' + n, this.pecaOmbreira(n)], ['braco' + n, this.pecaBraco(n)], ['cotovelo' + n, this.pecaCotovelo(n)],
        ['antebraco' + n, this.pecaAntebraco(n)], ['mao' + n, this.pecaMao(n)], ['coxa' + n, this.pecaCoxa(n)], ['joelheira' + n, this.pecaJoelheira(n)],
        ['canela' + n, this.pecaCanela(n)], ['calcanhar' + n, this.pecaCalcanhar(n)], ['dedos' + n, this.pecaDedos(n)],
        ['junta' + n, this.pecaArticulacao(n)], ['cilindro' + n, this.pecaCilindro(n)], ['haste' + n, this.pecaHaste(n)]);
    }
    return l;
  }

  // ======================================================== animação
  atualizar(v, dt) {
    super.atualizar(v, dt);
    const s = v.anim, d = v.dados || {};
    if (s.noArAntes && !d.noAr) s.tPouso = 0;            // acabou de pousar
    else if (s.tPouso !== undefined) s.tPouso += dt;
    s.noArAntes = !!d.noAr;
    // v0.28.0: braços na linha da mira quando a arma é o punho-foguete; golpe = recuo de cada braço
    const pu = v.arma && v.arma.punho;
    s.guarda = pu ? 1 : 0;
    if (pu) { const gp = s.golpe || (s.golpe = [0, 0]); for (let n = 0; n < 2; n++) gp[n] = Math.max(0, gp[n] - dt / (this.rb.mira ? this.rb.mira.tempoRecuo : 0.2)); }
    // pé tocando o chão: a cada meia passada (s.pisadas conta; o som é do jogo)
    const meia = (this.outra() || this).rb.passo / 2, k = Math.floor((s.passo || 0) / meia);
    if (s.meia === undefined) s.meia = k;
    if (k !== s.meia) {
      s.meia = k;
      if (!(Math.abs((s.passo || 0) - (s.ultPisada ?? 1e9)) < meia * 0.5)) { s.pisadas = (s.pisadas || 0) + 1; s.ultPisada = s.passo; }
    }
    s.soco = (s.soco || 0) + ((d.punhoFora > 0 ? 1 : 0) - (s.soco || 0)) * Math.min(1, dt * 12);
  }

  // Quanto o corpo afunda na aterrissagem, t segundos depois de pousar.
  afundar(t) {
    const P = this.mov.pouso; if (!P || t < 0 || t >= P.duracao) return 0;
    const u = t / P.duracao; return P.afundar * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u);
  }

  pistao(ctx, A, B, n, flash) {
    const a = Math.atan2(B.y - A.y, B.x - A.x);
    this.dp(ctx, this.pecaHaste(n), B.x, B.y, a + Math.PI, flash);
    this.dp(ctx, this.pecaCilindro(n), A.x, A.y, a, flash);
  }

  // ---- chão e movimento (v0.28.0): as MESMAS contas servem ao desenho, às mãos e à altura do corpo

  // Prepara o chão embaixo do robô, nas coordenadas do corpo (q = v.corpo()): a reta entre o fundo das
  // duas rodas e, se o jogo informou o terreno (v.terreno), a altura real dele.
  prepararChao(v, q) {
    const S = this.S, C = this.ch, dir = v.direcao, ca = Math.cos(q.angulo), sa = Math.sin(q.angulo);
    const nx = -Math.sin(v.angulo) * this.r, ny = Math.cos(v.angulo) * this.r, rl = v.anim.rodasLocais, nr = v.rodas.length;
    for (let i = 0; i < nr; i++) {
      const p = v.rodas[i].getPosition(), dx = p.x - nx - q.x, dy = p.y - ny - q.y;
      rl[i * 2] = (dx * ca + dy * sa) * dir / S; rl[i * 2 + 1] = (-dx * sa + dy * ca) / S;
    }
    const t = rl[0] > rl[2] ? 2 : 0, o = 2 - t;
    C.ax = rl[t]; C.ay = rl[t + 1]; C.incl = (rl[o + 1] - rl[t + 1]) / Math.max(0.1, rl[o] - rl[t]);
    C.x = q.x; C.y = q.y; C.ca = ca; C.sa = sa; C.dir = dir; C.t = ca > 0.3 ? v.terreno || null : null;
  }
  // Altura do chão (m do desenho) embaixo do ponto px do corpo. Longe da reta das rodas (no ar, na beira
  // de um buraco), vale a reta.
  chao(px) {
    const C = this.ch, reta = C.ay + (px - C.ax) * C.incl;
    if (!C.t) return reta;
    const S = this.S, lx = px * C.dir * S;
    let y = reta;
    for (let i = 0; i < 2; i++) y = (C.t.alturaEm(C.x + C.ca * lx - C.sa * y * S) - C.y - C.sa * lx) / (C.ca * S);
    return reta + (y - reta) * (1 - degrau(Math.abs(y - reta), 0.3, 0.7));
  }

  // Passo e balanço deste quadro (em this.mv).
  movimento(v) {
    const s = v.anim, M = this.mov, m = this.mv, passo = this.rb.passo;
    const ar = m.ar = s.ar || 0, ritmo = m.ritmo = s.ritmo || 0;
    m.A = passo / 4 * ritmo; m.h = this.rb.alturaPasso * ritmo;
    const fase = m.fase = ((s.passo || 0) / passo) * Math.PI * 2;
    // corpo: sobe/desce e balança com o passo, afunda na aterrissagem
    const tp = s.tPouso ?? 99, c = this.afundar(tp), P = M.pouso || {};
    m.sacode = (c - this.afundar(tp - (P.atraso || 0))) * (P.sacudir || 0);
    const anda = m.anda = ritmo * (1 - ar);
    // v0.15.1: agachar = corpo mais baixo andando; apoio = desce quando os pés estão abertos (apoio)
    // e sobe na passagem (subirDescer faz o contrário: desce na passagem)
    const sf = Math.abs(Math.sin(fase));
    m.dy = -sf * (M.subirDescer || 0) * anda - ((M.agachar || 0) + (1 - sf) * (M.apoio || 0)) * anda - c;
    m.giro = -(M.inclinar || 0) * anda + (M.balancoTronco || 0) * Math.sin(2 * fase) * anda - c * (P.inclinar || 0);
    this.bracos(v, m);
    return m;
  }

  // Ângulos dos dois braços (0 = frente, 1 = trás), em m.a1 (braço), m.a2 (antebraço) e m.rec (recuo).
  // v0.28.0: com o punho-foguete como arma (s.guarda = 1), o antebraço fica na linha da mira.
  bracos(v, m) {
    const s = v.anim, d = v.dados || {}, B = this.mov.bracos || {}, E = this.E, anda = m.anda, g = s.guarda || 0;
    const soco = s.soco ?? (d.punhoFora > 0 ? 1 : 0), cot = (B.cotovelo || 0) * anda;
    const bal = Math.sin(m.fase - (B.atraso || 0)) * (B.balanco || 0) * anda;   // atraso (v0.15.1): o braço vem depois da perna
    m.a1[0] = E.bracoF - bal + (B.soco || 0) * soco;
    m.a2[0] = (E.antebracoF + cot * (0.5 + 0.5 * Math.sin(m.fase + 0.6))) * (1 - soco) + 0.04 * soco;
    m.a1[1] = E.bracoT + bal;
    m.a2[1] = E.antebracoT - cot * (0.5 + 0.5 * Math.sin(m.fase + Math.PI + 0.6));
    m.rec[0] = m.rec[1] = 0;
    const R = this.rb.mira;
    if (!(g > 0) || !R) return;
    const ac = v.anguloCano, gr = ac * 180 / Math.PI;
    for (let n = 0; n < 2; n++) {
      const k = s.golpe ? s.golpe[n] : 0, a1 = curva(n ? R.tras : R.frente, gr) * Math.PI / 180 + (n ? bal : -bal) * (R.balanco || 0) - k * (R.recuoBraco || 0);
      m.a1[n] += (a1 - m.a1[n]) * g;
      m.a2[n] += (ac - m.giro - m.a2[n]) * g;
      m.rec[n] = k * (R.recuo || 0) * g;
    }
  }
  // Centro do punho n (m do desenho, no corpo).
  punhoLocal(n, o) {
    const m = this.mv, E = this.E, sh = n ? E.ombroT : E.ombroF, G = E.giroTronco, L = E.antebraco + E.punho;
    const c2 = Math.cos(m.a2[n]), s2 = Math.sin(m.a2[n]);
    const x = sh.x + Math.cos(m.a1[n]) * E.braco + c2 * (L - m.rec[n]) - G.x, y = sh.y + Math.sin(m.a1[n]) * E.braco + s2 * (L - m.rec[n]) - G.y;
    const c = Math.cos(m.giro), s = Math.sin(m.giro);
    o.x = G.x + x * c - y * s; o.y = G.y + m.dy + x * s + y * c; return o;
  }
  // Mão n no mundo: de onde o punho sai e para onde ele volta (src/game/efeitos-tita.js).
  maoNoMundo(v, n, saida) {
    const o = this.outra(); if (o && o !== this) return o.maoNoMundo(v, n, saida);
    this.movimento(v);
    const p = this.punhoLocal(n, this.t5); p.x *= this.S; p.y *= this.S;
    return this.pontoNoMundo(v, p, saida);
  }

  // Quanto o corpo precisa descer (m de verdade) para os dois pés alcançarem o chão na passada inteira.
  alvoBaixar(v) {
    const o = this.outra(); if (o && o !== this) return o.alvoBaixar(v);
    const q = v.corpo(), s = v.anim, M = this.mov, E = this.E, ritmo = s.ritmo || 0, A = this.rb.passo / 4 * ritmo;
    this.prepararChao(v, q);
    const L = this.L1 + this.L2 - 0.01 - Math.min(0.04, Math.abs(this.ch.incl) * 0.12);
    let falta = -9;
    for (let n = 0; n < 2; n++) {
      const Q = n ? E.quadrilT : E.quadrilF;
      for (let i = -1; i <= 1; i++) {
        this.sola(Q.x + E.peX + i * A);
        const dx = this.pc0.x - Q.x, dy = Q.y - ((M.agachar || 0) + (i ? M.apoio || 0 : M.subirDescer || 0)) * ritmo - this.pc0.y;
        falta = Math.max(falta, dy - Math.sqrt(Math.max(0.04, L * L - dx * dx)));
      }
    }
    return Math.max(0, (v.postura.baixo + falta * this.S) * (1 - (s.ar || 0)));
  }

  // Sola apoiada no chão com o tornozelo em x0: posição do tornozelo, giro do pé e dobra dos dedos (this.pc0).
  sola(x0) {
    const E = this.E, T = E.dedos, o = this.pc0, h = E.peAltura, al = Math.atan(this.ch.incl), cx = x0 + Math.sin(al) * h, c = Math.cos(al);
    const y0 = this.chao(cx + E.sola[0] * c), y1 = this.chao(cx + T.x * c), y2 = this.chao(cx + E.sola[1] * c);
    const i0 = (y1 - y0) / ((T.x - E.sola[0]) * c), i1 = (y2 - y1) / ((E.sola[1] - T.x) * c);
    o.a = Math.atan(i0); o.d = Math.max(-0.6, Math.min(0.6, Math.atan(i1) - o.a));
    o.x = cx - Math.sin(o.a) * h; o.y = y0 - i0 * E.sola[0] * c + Math.cos(o.a) * h;
    return o;
  }

  // Passo de um pé: tornozelo, giro do pé e dobra dos dedos (em this.pernas[n]).
  passoDoPe(n, q, fase, A, h, ar, ritmo) {
    const M = this.mov.pe || {}, pe = this.pernas[n], T = this.E.dedos;
    let u = fase % (Math.PI * 2); if (u < 0) u += Math.PI * 2;
    let ox, lev, phi, dobra;
    const calc = (M.calcanhar || 0) * ritmo;
    if (u < Math.PI) {
      ox = A - 2 * A * u / Math.PI; lev = 0;
      const t = Math.max(0, (u - 0.6 * Math.PI) / (0.4 * Math.PI));
      phi = -calc * t * t; dobra = -phi;
    } else {
      const t = (u - Math.PI) / Math.PI;
      ox = -A + 2 * A * t; lev = h * Math.sin(Math.PI * t);
      phi = -calc * (1 - t) * (1 - t); dobra = calc * (1 - t) * (1 - t) - (M.dedos || 0) * ritmo * Math.sin(Math.PI * t);
    }
    const o = this.sola(q.x + this.E.peX + ox);
    // calcanhar sobe girando na junta dos dedos (os dedos ficam onde estavam)
    const a0 = o.a, a1 = a0 + phi, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    let px = o.x + T.x * c0 - T.y * s0 - (T.x * c1 - T.y * s1), py = o.y + lev + T.x * s0 + T.y * c0 - (T.x * s1 + T.y * c1);
    // no ar: pés encolhidos embaixo do quadril, pontas para baixo
    pe.p.x = px * (1 - ar) + (q.x + 0.15) * ar;
    pe.p.y = py * (1 - ar) + (q.y - 0.8) * ar;
    pe.aPe = a1 * (1 - ar) - 0.35 * ar;
    pe.aDedo = (dobra + o.d) * (1 - ar) - 0.3 * ar;
  }

  // Joelho e ângulos da perna n (depois de passoDoPe).
  calcularPerna(n, q) {
    const pe = this.pernas[n];
    pe.q.x = q.x; pe.q.y = q.y;
    const r = this.ik(q.x, q.y, pe.p.x, pe.p.y, pe.j);
    pe.p.x = r.px; pe.p.y = r.py;
    pe.aC = Math.atan2(pe.j.y - q.y, pe.j.x - q.x) + Math.PI / 2;
    pe.aK = Math.atan2(pe.p.y - pe.j.y, pe.p.x - pe.j.x) + Math.PI / 2;
    const b = pt(pe.j, pe.aK, this.E.propulsorCanela[0], this.E.propulsorCanela[1], this.t1);
    pe.bx = b.x; pe.by = b.y; pe.ba = pe.aK + this.E.angCanela;
  }

  desenharPernaNova(ctx, n, flash) {
    const pe = this.pernas[n], T = this.E.dedos;
    this.pistao(ctx, pt(pe.q, pe.aC, this.E.pistaoCoxa[0], this.E.pistaoCoxa[1], this.t2), pt(pe.j, pe.aK, this.E.pistaoCanela[0], this.E.pistaoCanela[1], this.t3), n, flash);
    const tj = pt(pe.p, pe.aPe, T.x, T.y, this.t4);
    this.dp(ctx, this.pecaDedos(n), tj.x, tj.y, pe.aPe + pe.aDedo, flash);
    this.dp(ctx, this.pecaCalcanhar(n), pe.p.x, pe.p.y, pe.aPe, flash);
    this.dp(ctx, this.pecaArticulacao(n), pe.p.x, pe.p.y, 0, flash);
    this.dp(ctx, this.pecaCanela(n), pe.j.x, pe.j.y, pe.aK, flash);
    this.dp(ctx, this.pecaCoxa(n), pe.q.x, pe.q.y, pe.aC, flash);
    this.dp(ctx, this.pecaJoelheira(n), pe.j.x, pe.j.y, (pe.aC + pe.aK) / 2, flash);
  }

  // Pulso sem punho: bocal escuro com o fogo aceso dentro (v0.28.0: maior, para aparecer na TV).
  bocalAceso(ctx, x, y, r, tempo) {
    const k = 0.5 + 0.5 * Math.sin(tempo * 40), co = this.rb.corChama;
    ctx.globalAlpha = 0.3 + 0.15 * k; circulo(ctx, x, y, r * 1.7, co[1], 0); ctx.globalAlpha = 1;
    circulo(ctx, x, y, r, '#2e2e2e', this.esp * 0.7);
    circulo(ctx, x, y, r * (0.68 + 0.08 * k), co[1], 0); circulo(ctx, x, y, r * (0.42 + 0.08 * k), co[0], 0);
  }

  // Braço n: ombro sh, ângulo do braço a1 e do antebraço a2 (direções), ombreira girada aO.
  desenharBracoNovo(ctx, n, sh, a1, a2, aO, flash, semPunho, tempo) {
    const eb = this.t1, R = this.recuoMao; eb.x = sh.x + Math.cos(a1) * this.E.braco - Math.cos(a2) * R; eb.y = sh.y + Math.sin(a1) * this.E.braco - Math.sin(a2) * R;
    const r1 = a1 + Math.PI / 2;
    this.pistao(ctx, pt(sh, r1, this.E.pistaoBraco[0], this.E.pistaoBraco[1], this.t2), pt(eb, a2, this.E.pistaoAntebraco[0], this.E.pistaoAntebraco[1] - 0.02, this.t3), n, flash);
    this.dp(ctx, this.pecaBraco(n), sh.x, sh.y, r1, flash);
    this.dp(ctx, this.pecaAntebraco(n), eb.x, eb.y, a2, flash);
    const c = Math.cos(a2), s = Math.sin(a2), L = this.E.antebraco;
    if (semPunho) {
      // punho voando: no pulso fica o bocal aceso
      this.bocalAceso(ctx, eb.x + c * (L + 0.06), eb.y + s * (L + 0.06), 0.13, tempo);
    } else this.dp(ctx, this.pecaMao(n), eb.x + c * (L + this.E.punho), eb.y + s * (L + this.E.punho), a2, flash);
    this.dp(ctx, this.pecaCotovelo(n), eb.x, eb.y, r1, flash);
    this.dp(ctx, this.pecaOmbreira(n), sh.x, sh.y, aO, flash);
  }

  desenharRobo(ctx, v, tempo, corDano) {
    const s = v.anim, dir = v.direcao, M = this.mov, d = v.dados || {}, q = v.corpo ? v.corpo() : v;   // corpo: v0.28.0
    const pd = v.ficha.piscarDano;
    const flash = v.piscar > 0 ? (pd ? { cor: corDano, alfa: pd.intensidade } : corDano) : null;
    ctx.save();
    ctx.translate(q.x, q.y);
    ctx.rotate(q.angulo);
    ctx.scale(dir * this.S, this.S);

    this.prepararChao(v, q);
    const { ar, ritmo, A, h, fase: fase0, dy, giro, sacode, anda, a1, a2, rec } = this.movimento(v);
    const onda = (atraso) => Math.sin(2 * fase0 - atraso) * anda;
    const G = this.E.giroTronco;

    // pernas: pés no chão (com o calcanhar e os dedos) e joelhos por cálculo
    const qF = this.t3, qT = this.t4;
    qT.x = this.E.quadrilT.x; qT.y = this.E.quadrilT.y + dy;
    this.passoDoPe(1, qT, fase0 + Math.PI, A, h, ar, ritmo); this.calcularPerna(1, qT);
    qF.x = this.E.quadrilF.x; qF.y = this.E.quadrilF.y + dy;
    this.passoDoPe(0, qF, fase0, A, h, ar, ritmo); this.calcularPerna(0, qF);
    const pF = this.pernas[0], pT = this.pernas[1];
    const jato = s.jato || 0;

    // ombreiras e saias acompanham o braço e a coxa; punhos fora (o da peça Soco ou os da arma)
    const O = M.ombreira || {}, Sa = M.saia || {}, fora = d.punhos, vazioF = d.punhoFora > 0 || !!(fora && fora[0]), vazioT = !!(fora && fora[1]);
    const aOF = (a1[0] - this.E.bracoF) * (O.acompanha || 0) + (O.giro || 0) * onda(O.atraso || 0) - sacode * 0.5 + 0.08 * ar;
    const aOT = (a1[1] - this.E.bracoT) * (O.acompanha || 0) + (O.giro || 0) * onda((O.atraso || 0) + 0.4) - sacode * 0.5 + 0.08 * ar;
    const turbo = v.visualAtivo('brilho');
    // braço n: recuo do disparo (o antebraço volta na linha da mira) e brilho do turbo no punho
    const braco = (n, aO, vazio) => {
      if (turbo && s.guarda > 0) {
        const eb = n ? this.E.ombroT : this.E.ombroF, L = this.E.antebraco + this.E.punho;
        ctx.globalAlpha = 0.45 + 0.25 * Math.sin(tempo * 20);
        circulo(ctx, eb.x + Math.cos(a1[n]) * this.E.braco + Math.cos(a2[n]) * L, eb.y + Math.sin(a1[n]) * this.E.braco + Math.sin(a2[n]) * L, 0.36, turbo.cor, 0);
        ctx.globalAlpha = 1;
      }
      this.recuoMao = rec[n];
      this.desenharBracoNovo(ctx, n, n ? this.E.ombroT : this.E.ombroF, a1[n], a2[n], aO, flash, vazio, tempo);
      this.recuoMao = 0;
    };

    // ---- atrás: perna de trás e chama, braço de trás, mochila, lançador
    this.desenharPernaNova(ctx, 1, flash);
    if (jato > 0) this.chama(ctx, pT.bx, pT.by, pT.ba, jato * 0.9, tempo, 1.3);
    ctx.save();
    ctx.translate(G.x, G.y + dy); ctx.rotate(giro); ctx.translate(-G.x, -G.y);
    braco(1, aOT, vazioT);
    if (jato > 0) for (const b of this.E.bocaisMochila) this.chama(ctx, b.x, b.y, -Math.PI / 2 - 0.2, jato * 1.1, tempo, b.x * 7);
    this.dp(ctx, this.pecaMochila, 0, 0, 0, flash);
    const am = this.vis.animacao || configVisual().animacao;
    const recuo = s.recuo * am.recuo * 0.4;
    const ac = v.anguloCano, cc = Math.cos(ac), sc = Math.sin(ac);
    const L0 = this.encaixeLancador();
    if (turbo && !(s.guarda > 0)) {
      ctx.save(); ctx.translate(L0.x, L0.y); ctx.rotate(ac);
      ctx.globalAlpha = 0.45 + 0.25 * Math.sin(tempo * 20); ctx.fillStyle = turbo.cor;
      ctx.fillRect(-0.8, this.d.oy - 0.42, this.d.cL + 0.95, 0.84); ctx.globalAlpha = 1; ctx.restore();
    }
    const lancador = () => this.dp(ctx, this.pecaLancador(d.pontasFora || 0), L0.x - cc * recuo, L0.y - sc * recuo, ac, flash);
    if (!this.lancadorNaFrente) lancador();
    ctx.restore();

    // ---- saia de trás e quadril (acompanham o quadril, sem o giro do tronco)
    const sT = this.E.saias[2];
    this.dp(ctx, this.pecaSaia(2), sT.x, sT.y + dy, Math.min(0, pT.aC) * (Sa.acompanha || 0) + (Sa.giro || 0) * onda((Sa.atraso || 0) + 0.5) - sacode - (Sa.abrirNoAr || 0) * ar, flash);
    this.dp(ctx, this.pecaQuadril, 0, dy, 0, flash);

    // ---- tronco, cabeça (acompanha um pouco a mira e fica firme), olhos do piloto
    ctx.save();
    ctx.translate(G.x, G.y + dy); ctx.rotate(giro); ctx.translate(-G.x, -G.y);
    const aCab = (ac + (v.olhar || 0)) * 0.12 - giro * 0.6, P0 = this.E.pescoco;
    if (this.cabecaAtras) this.dp(ctx, this.pecaCabeca, P0.x, P0.y, aCab, flash);
    this.dp(ctx, this.pecaTronco, 0, 0, 0, flash);
    if (!this.cabecaAtras) this.dp(ctx, this.pecaCabeca, P0.x, P0.y, aCab, flash);
    this.brilhoVisor(ctx, P0, aCab, tempo);
    this.olhos(ctx, s.piscar < 0, ac, flash);
    if (this.lancadorNaFrente) lancador();
    ctx.restore();

    // ---- frente: perna da frente e chama, saias da frente, braço da frente com o punho
    this.desenharPernaNova(ctx, 0, flash);
    if (jato > 0) this.chama(ctx, pF.bx, pF.by, pF.ba, jato * 0.9, tempo, 2.1);
    const s1 = this.E.saias[1], s0 = this.E.saias[0];
    this.dp(ctx, this.pecaSaia(1), s1.x, s1.y + dy, pF.aC * (Sa.acompanha || 0) + (Sa.giro || 0) * onda(Sa.atraso || 0) + sacode * 0.6, flash);
    this.dp(ctx, this.pecaSaia(0), s0.x, s0.y + dy, Math.max(0, pF.aC) * (Sa.acompanha || 0) + (Sa.giro || 0) * onda((Sa.atraso || 0) + 0.3) + sacode + (Sa.abrirNoAr || 0) * ar, flash);
    ctx.save();
    ctx.translate(G.x, G.y + dy); ctx.rotate(giro); ctx.translate(-G.x, -G.y);
    braco(0, aOF, vazioF);
    ctx.restore();

    if (s.clarao > 0) {
      const k = s.clarao / configVisual().animacao.tempoClarao;
      ctx.save();
      const b = this.bocaLocal(ac, this.t5);
      ctx.translate(b.x, b.y + dy);
      ctx.rotate(ac);
      ctx.scale((0.5 + 0.5 * k) * 0.6, (0.5 + 0.5 * k) * 0.6);
      ctx.globalAlpha = Math.min(1, k * 1.6);
      desenharPeca(ctx, this.pecaClarao, 0, 0, 0, null);
      ctx.restore();
    }
    ctx.restore();
  }

  // v0.15.1: onde o lançador gira e onde fica a boca (m do desenho, ângulo de mira ac).
  // O design por código usa a "torre" da ficha; o Titã pintado, o encaixe e a boca da arte.
  encaixeLancador() { return this.t6 || (this.t6 = { x: this.d.tx, y: this.d.ty }); }
  bocaLocal(ac, o) {
    const cc = Math.cos(ac), sc = Math.sin(ac), L = this.d.cL + 0.05;
    o.x = this.d.tx + cc * L - sc * this.d.oy; o.y = this.d.ty + sc * L + cc * this.d.oy; return o;
  }

  // brilho que passa no visor da cabeça
  brilhoVisor(ctx, P0, aCab, tempo) {
    ctx.save(); ctx.translate(P0.x, P0.y); ctx.rotate(aCab);
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(tempo * 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(0.12, 0.23, 0.26, 0.03);
    ctx.restore(); ctx.globalAlpha = 1;
  }

  preaquecer() {
    const o = this.outra(), a = o || this;
    const l = [a.pecaChama, a.pecaPunho, a.pecaClarao]; for (let i = 0; i <= 4; i++) l.push(a.pecaLancador(i)); if (a.pecaMao) l.push(a.pecaMao(1));
    return l;
  }

  // DESTRUIÇÃO: tronco em pedaços, cabeça, lançador, ombreira, braço, punho, pernas e o piloto.
  pecasDoVeiculo(v, cfg) {
    const ia = this.outra();
    if (ia && ia !== this) return ia.pecasDoVeiculo(v, cfg);
    const l = [], a = (v.corpo ? v.corpo() : v).angulo, d = v.direcao, RES = resolucao();
    const por = (nome, p, px, py, ang, modo) => {
      const base = this.pontoNoMundo(v, { x: px * this.S, y: py * this.S }, { x: 0, y: 0 });
      soltaDe(l, nome, p && figuraDaPeca(p, RES), base.x, base.y, ang, d, modo);
    };
    const o = this.pontoNoMundo(v, { x: 0, y: 0 }, { x: 0, y: 0 });
    for (const f of quebrar(figuraDaPeca(this.pecaTronco, RES), cfg.pedacos[0], cfg.pedacos[1], RES, 5)) soltaDe(l, 'casco', f, o.x, o.y, a, d);
    por('cabeca', this.pecaCabeca, this.E.pescoco.x, this.E.pescoco.y, a);
    const L0 = this.encaixeLancador();
    por('cano', this.pecaLancador(0), L0.x, L0.y, a + d * v.anguloCano);
    por('braco', this.pecaOmbreira(0), this.E.ombroF.x, this.E.ombroF.y, a);
    por('braco', this.pecaAntebraco(0), this.E.ombroF.x + 0.05, this.E.ombroF.y - 0.5, a);
    por('punho', this.pecaMao(0), this.punho.x / this.S, this.punho.y / this.S, a, REDONDO);
    por('coxa', this.pecaCoxa(0), this.E.quadrilF.x, this.E.quadrilF.y, a);
    por('canela', this.pecaCanela(1), this.E.quadrilT.x, this.E.quadrilT.y - this.L1, a);
    por('canela', this.pecaCalcanhar(0), this.E.quadrilF.x, this.E.quadrilF.y - 1.2, a);
    if (cfg.piloto) por('piloto', this.pecaPilotoSolto, this.E.cabine.x, this.E.cabine.y + 0.4, a, ROBO);
    return l;
  }
}
guardarPecas(ArteTitaNovo);

// A folha repintada do design novo (mesma ideia da v0.14.3).
const ArteTitaNovoRepintada = comRepintura(ArteTitaNovo);

// Escolhe o design pela ficha: visual.robo.design 'novo' (padrão) ou 'antigo'.
export function criarArteTita(ficha, estilo, design) {
  const qual = design || (ficha.visual && ficha.visual.robo && ficha.visual.robo.design) || 'novo';
  return qual === 'antigo' ? new ArteTita(ficha, estilo) : new ArteTitaNovo(ficha, estilo);
}
registrarDesenho('tita', (ficha, estilo) => criarArteTita(ficha, estilo));

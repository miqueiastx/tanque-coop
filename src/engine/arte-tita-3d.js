// ============================================================================
// TITÃ 3D NA PARTIDA: as peças saem do modelo 3D da garagem (tita-figuras.js), com o que foi comprado montado nele.
// O esqueleto, a caminhada e a suspensão são os do Titã pintado; mudam as figuras, os braços (CANHÕES DE ANTEBRAÇO) e a cabine.
// O desenho é de lado, um pouco virado para quem joga: o lado de trás tem peças próprias (não são as da frente escurecidas).
// ============================================================================
import { ArteTitaPintado } from './arte-tita-pintado.js';
import { registrarTita3d } from './arte-tita.js';
import { resolucaoPartida, guardarPecas } from './arte-veiculo.js';
import { pecasDoTita, QUADROS } from './tita-figuras.js';

const GIRO_LANCA = 0.35;
const xy = (a) => ({ x: a[0], y: a[1] });

export class ArteTita3D extends ArteTitaPintado {
  constructor(ficha, estilo, fig) {
    super({ ...ficha, visual: { ...ficha.visual, pintado: { ...ficha.visual.pintado, ...fig.ficha, arquivo: ficha.visual.pintado.arquivo } } }, estilo);
    this.fig = fig; this.design = '3d'; this.chave = 'tita3|' + this.id + '|' + fig.chave + '|';
    this.img = { img: fig.img, pronta: true };
    this.pontas = 4;
    this.mv.boca = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
  }
  get cabecaAtras() { return false; }
  criarEsqueleto() {
    this.P = this.vis.pintado; const e = this.P.esqueleto, Q = xy(e.quadrilSaia);
    return { ...e, ombroF: xy(e.ombroF), ombroT: xy(e.ombroT), quadrilF: xy(e.quadrilF), quadrilT: xy(e.quadrilT), pescoco: xy(e.pescoco), giroTronco: xy(e.giroTronco),
      antebraco: e.boca[0][0], punho: 0, bracoF: -1.69, antebracoF: -0.1, bracoT: -1.45, antebracoT: -0.1,
      dedos: { x: 0.3, y: -0.2 }, sola: [-0.3, 0.6], peX: 0, saias: [Q, Q, Q],
      bocaisMochila: [...e.bocaisMochila, ...e.asas].map(xy), lancador: xy(e.lancador), bocaLancador: xy(e.bocaLancador), cabine: { x: e.olho[0], y: e.olho[1] - 0.25 } };
  }
  // O lançador do ombro acompanha só parte da mira: girado inteiro, bateria no canhão erguido.
  pecaLancador(n) { return (this.pLanca = super.pecaLancador(n)); }
  dp(ctx, p, x, y, ang, flash) { super.dp(ctx, p, x, y, p === this.pLanca ? ang * GIRO_LANCA : ang, flash); }
  bocaLocal(ac, o) { return super.bocaLocal(ac * GIRO_LANCA, o); }
  tem(n) { return !!this.P.pecas[n]; }
  px(n) { return this.tem(n) ? this.pp(n, n) : this.vazio(n); }
  get pecaTronco() { return this.px('tronco'); }
  get pecaQuadril() { return this.px('quadril'); }
  get pecaCabeca() { return this.px('cabeca'); }
  pecaSaia(n) { return n === 0 ? this.px('saia') : this.vazio('saia' + n); }
  pecaOmbreira(n) { return this.px('ombreira' + n); }
  pecaBraco(n) { return this.px('braco' + n); }
  pecaAntebraco(n) { return this.px('antebraco' + n); }
  pecaCotovelo(n) { return this.vazio('cotovelo'); }
  pecaMao(n) { return this.vazio('mao'); }
  pecaCoxa(n) { return this.px('coxa' + n); }
  pecaCanela(n) { return this.px('canela' + n); }
  pecaCalcanhar(n) { return this.px('pe' + n); }

  desenharPernaNova(ctx, n, flash) {
    const pe = this.pernas[n];
    this.dp(ctx, this.pecaCalcanhar(n), pe.p.x, pe.p.y, pe.aPe, flash);
    this.dp(ctx, this.pecaCoxa(n), pe.q.x, pe.q.y, pe.aC, flash);
    this.dp(ctx, this.pecaCanela(n), pe.j.x, pe.j.y, pe.aK, flash);
  }
  // Braço: o canhão fica na ponta do antebraço e recua com ele no tiro.
  desenharBracoNovo(ctx, n, sh, a1, a2, aO, flash) {
    const E = this.E, R = this.recuoMao, d = E.desloc[n], c = Math.cos(a2), s = Math.sin(a2);
    this.dp(ctx, this.pecaBraco(n), sh.x, sh.y, a1 + Math.PI / 2, flash);
    const x = sh.x + Math.cos(a1) * E.braco + d[0] - c * R, y = sh.y + Math.sin(a1) * E.braco + d[1] - s * R;
    this.dp(ctx, this.pecaAntebraco(n), x, y, a2, flash);
    this.dp(ctx, this.pecaOmbreira(n), sh.x, sh.y, aO, flash);
    if (n === this.vezClarao && this.kClarao > 0) {
      const b = E.boca[n], k = (0.5 + 0.5 * this.kClarao) * 0.75;
      ctx.save(); ctx.translate(x + b[0] * c - b[1] * s, y + b[0] * s + b[1] * c); ctx.rotate(a2); ctx.scale(k, k); ctx.globalAlpha = Math.min(1, this.kClarao * 1.6);
      this.dp(ctx, this.pecaClarao, 0, 0, 0, null); ctx.restore();
    }
  }
  // Boca do canhão n (m do desenho, no corpo).
  punhoLocal(n, o) {
    const m = this.mv, E = this.E, sh = n ? E.ombroT : E.ombroF, G = E.giroTronco, b = E.boca[n], d = E.desloc[n], c2 = Math.cos(m.a2[n]), s2 = Math.sin(m.a2[n]), bx = b[0] - m.rec[n];
    const x = sh.x + Math.cos(m.a1[n]) * E.braco + d[0] + bx * c2 - b[1] * s2 - G.x, y = sh.y + Math.sin(m.a1[n]) * E.braco + d[1] + bx * s2 + b[1] * c2 - G.y;
    const c = Math.cos(m.giro), s = Math.sin(m.giro);
    o.x = G.x + x * c - y * s; o.y = G.y + m.dy + x * s + y * c; return o;
  }
  // Cotovelo da vez, no mundo: dali até a boca o tiro confere se há morro ou inimigo encostado (partida.js, desimpedir).
  pivoCano(v, saida) {
    if (!(v.arma && v.arma.antebraco)) return null;
    this.movimento(v);
    const n = v.dados.mao || 0, m = this.mv, E = this.E, sh = n ? E.ombroT : E.ombroF, G = E.giroTronco, d = E.desloc[n], o = this.t5;
    const x = sh.x + Math.cos(m.a1[n]) * E.braco + d[0] - G.x, y = sh.y + Math.sin(m.a1[n]) * E.braco + d[1] - G.y, c = Math.cos(m.giro), s = Math.sin(m.giro);
    o.x = (G.x + x * c - y * s) * this.S; o.y = (G.y + m.dy + x * s + y * c) * this.S; return this.pontoNoMundo(v, o, saida);
  }
  bocaMissil(v, saida) { return super.bocaLancador(v, saida); }   // a Salva sai do ombro
  desenharRobo(ctx, v, tempo, corDano) {
    const gp = v.anim.golpe, k = v.arma && v.arma.antebraco && gp ? Math.max(gp[0], gp[1]) : 0;
    this.vezClarao = gp && gp[1] > gp[0] ? 1 : 0; this.kClarao = Math.max(0, (k - 0.55) / 0.45);
    super.desenharRobo(ctx, v, tempo, corDano);
  }

  // Cabine: o robô do jogador, visto pelo vidro, em cada olhar (tita-figuras.js). Vem depois da cabeça: ela é desenhada de novo por cima.
  roboP(olhar, olhos) { for (const q of [olhar + olhos, olhar + 'aberto', '0aberto']) if (this.tem('cabine' + q)) return this.pp('cabine' + q, 'cabine' + q); return null; }
  brilhoVisor(ctx, P0, aCab) { this.aCab = aCab; }
  olhos(ctx, fechado, ac, flash) {
    if (this.vazia) return;
    super.olhos(ctx, fechado, ac, flash);
    this.dp(ctx, this.pecaCabeca, this.E.pescoco.x, this.E.pescoco.y, this.aCab || 0, flash);
  }
  preaquecer() {
    const l = [this.pecaChama, this.pecaClarao]; for (let i = 0; i <= 4; i++) l.push(this.pecaLancador(i));
    for (const [a, e] of QUADROS) { const r = this.roboP(a, e); if (r) l.push(r); }
    return l;
  }
}
guardarPecas(ArteTita3D);

// Sempre a resolução da partida: os menus desenham em outra, e cada uma mandaria fazer as peças de novo.
export const ppmTita = (S) => Math.min(120, Math.ceil(resolucaoPartida() * S * 1.1 / 10) * 10);
registrarTita3d((ficha, estilo, antes, S) => {
  const f = pecasDoTita(ficha.visual.montagem, ppmTita(S));
  return !f ? null : antes && antes.fig === f ? antes : new ArteTita3D(ficha, estilo, f);
});

// ============================================================================
// TITÃ PINTADO (v0.15.0) — visual.modo = 'pintado' (ou a chave "Titã pintado" do laboratório).
//
// As peças são RECORTADAS da arte pintada (estilo da vitrine), não desenhadas por código:
// vista lateral da folha de giro (braço) + a mesma vista editada sem o braço (o resto).
// Recorte, juntas e partes escondidas: data/veiculos/partes/tita-pintado.js, processados por
// ferramentas/processar_pintado.py -> atlas assets/veiculos/tita-pintado.webp + o esqueleto
// em metros (data/veiculos/pecas-pintadas.js, GERADO).
//
// O esqueleto, a animação e o movimento secundário são os do design novo (arte-tita-novo.js):
// só o esqueleto (juntas tiradas da arte) e as figuras mudam. Cada peça é pré-desenhada UMA
// vez (girada para o osso dela, como na arte); por quadro só se posicionam as peças.
// Braço e perna de TRÁS = as mesmas peças, mais escuras (movimento.escurecerTras), atrás do
// tronco. Sem pistões (a arte não tem). Continuam por código: chamas, clarão do tiro, ponta
// do lançador que sai (um bocal escuro por cima da ponta pintada) e o piscar do piloto.
// v0.15.1: joelheira presa na canela; bordas de corte com contorno (script); lançador gira no
// encaixe da arte e os mísseis saem da boca; caminhada própria (visual.robo.pintado).
// A física e a caixa de colisão são as mesmas.
// ============================================================================
import { guardarPecas, circulo, versaoArte } from './arte-veiculo.js';
import { imagem } from './imagens.js';
import { registrarPintado } from './arte-tita.js';
import { ArteTitaNovo } from './arte-tita-novo.js';
import { roboSolto } from './arte-tanque-pintado.js';
import { pilotoDe, pintarRobo, versaoRobo } from './robo.js';
import { QUADROS_LADO } from './robo-gerar.js';

const VAZIO = { x0: -0.01, y0: -0.01, x1: 0.01, y1: 0.01 };
const xy = (a) => ({ x: a[0], y: a[1] });
// cópia de a com os campos de b por cima (um nível de objetos dentro)
const mesclar = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? { ...(a[k] || {}), ...b[k] } : b[k]; return o; };

export class ArteTitaPintado extends ArteTitaNovo {
  constructor(ficha, estilo) {
    super(ficha, estilo);
    this.design = 'pintado';
    this.chave = 'titaP|' + this.id + '|';
    this.img = imagem(this.P.arquivo);
    this.L1 = this.E.coxa; this.L2 = this.E.canela;
    this.pontas = this.E.pontas.length;
    this.escuro = this.mov.escurecerTras ?? 0.24;
    // v0.15.1: caminhada própria (visual.robo.pintado na ficha): passo, altura do passo e movimento
    const MP = this.rb.pintado || {};
    this.rb = { ...this.rb, passo: MP.passo ?? this.rb.passo, alturaPasso: MP.alturaPasso ?? this.rb.alturaPasso };
    this.mov = mesclar(this.mov, MP.movimento || {});
  }
  outra() { return null; }
  pronta() { return this.img.pronta; }
  get cabecaAtras() { return true; }       // a cabeça fica encaixada atrás da gola do tronco
  get lancadorNaFrente() { return true; }  // o lançador fica por cima das costas do tronco

  // Esqueleto em metros (tirado da arte pelo script). Chamado pelo construtor do design novo.
  criarEsqueleto() {
    this.P = this.vis.pintado;
    const e = this.P.esqueleto;
    return {
      ombroF: xy(e.ombroF), ombroT: xy(e.ombroT), quadrilF: xy(e.quadrilF), quadrilT: xy(e.quadrilT),
      pescoco: xy(e.pescoco), giroTronco: xy(e.giroTronco),
      braco: e.braco, antebraco: e.antebraco, punho: e.punho,
      bracoF: e.bracoF, antebracoF: e.antebracoF, bracoT: e.bracoT, antebracoT: e.antebracoT,
      coxa: e.coxa, canela: e.canela, dedos: xy(e.dedos), sola: (this.rb.pintado || {}).sola || [-0.35, 0.93], peAltura: e.peAltura, peX: e.peX,
      saias: [xy(e.quadrilF), xy(e.quadrilF), xy(e.quadrilT)],   // placa do quadril (frente / - / trás)
      bocaisMochila: e.bocaisMochila.map(xy), propulsorCanela: e.propulsorCanela, angCanela: e.angCanela,
      olho: e.olho, pontas: e.pontas, raioPonta: e.raioPonta,
      lancador: xy(e.lancador), bocaLancador: xy(e.bocaLancador),
      cabine: { x: e.olho[0], y: e.olho[1] - 0.25 }     // de onde o piloto salta na destruição
    };
  }

  // v0.15.1: o lançador gira no encaixe da arte e os mísseis saem do centro da boca.
  encaixeLancador() { return this.E.lancador; }
  bocaLocal(ac, o) {
    const L = this.E.lancador, B = this.E.bocaLancador, a = ac - this.P.pecas.lancador.giro, c = Math.cos(a), s = Math.sin(a);
    const dx = B.x - L.x, dy = B.y - L.y;
    o.x = L.x + dx * c - dy * s; o.y = L.y + dx * s + dy * c; return o;
  }
  // Boca no mundo (para os tiros: src/engine/veiculo.js pontaCano).
  bocaLancador(v, saida) {
    const b = this.bocaLocal(v.anguloCano, this.tb || (this.tb = { x: 0, y: 0 }));
    return this.pontoNoMundo(v, { x: b.x * this.S, y: b.y * this.S }, saida);
  }

  // Peça da arte: a junta (pivo) vai na origem e a peça é desfeita do giro que tem na arte,
  // para o esqueleto girar como quiser. escuro = lado de trás; depois(g) = pintura por cima.
  pp(nome, chave, escuro = 0, depois = null) {
    const r = this.P.pecas[chave], k = this.P.escala, piv = r.pivo;
    const [ax, ay, w, h] = r.atlas, [ox, oy] = r.origem, g0 = r.giro, c = Math.cos(-g0), s = Math.sin(-g0);
    const cx = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (const [px, py] of [[ox, oy], [ox + w, oy], [ox, oy + h], [ox + w, oy + h]]) {
      const lx = (px - piv[0]) * k, ly = -(py - piv[1]) * k, X = lx * c - ly * s, Y = lx * s + ly * c;
      cx.x0 = Math.min(cx.x0, X); cx.y0 = Math.min(cx.y0, Y); cx.x1 = Math.max(cx.x1, X); cx.y1 = Math.max(cx.y1, Y);
    }
    return this.pc(nome, cx, (g) => {
      g.save(); g.rotate(-g0); g.scale(k, -k); g.translate(-piv[0], -piv[1]);
      if (escuro) g.filter = 'brightness(' + (1 - escuro).toFixed(3) + ')';
      g.drawImage(this.img.img, ax, ay, w, h, ox, oy, w, h);
      g.restore();
      if (depois) depois(g);
    });
  }
  vazio(nome) { return this.pc(nome, VAZIO, () => {}); }

  // v0.39.0: o piloto da pintura sai (a cabine fica vazia) e o robô do jogador entra no lugar, só dentro do vidro.
  get pecaTronco() { return this.pp('tronco', 'tronco', 0, (g) => this.pintarCabine(g, null)); }
  get pecaPilotoSolto() { const C = pilotoDe(this.id); return C ? roboSolto(C.escala * this.P.escala * this.S) : super.pecaPilotoSolto; }
  roboP(olhar, olhos) {
    const v = versaoRobo() + '|' + versaoArte();
    if (this.vRobo !== v) {
      this.vRobo = v; this.robos = null;
      const C = pilotoDe(this.id);
      if (C) {
        const k = this.P.escala, piv = this.P.pecas.tronco.pivo, xs = C.janela.filter((q, i) => i % 2 === 0), ys = C.janela.filter((q, i) => i % 2);
        const cx = { x0: (Math.min(...xs) - piv[0]) * k, x1: (Math.max(...xs) - piv[0]) * k, y0: (piv[1] - Math.max(...ys)) * k, y1: (piv[1] - Math.min(...ys)) * k };
        this.robos = new Map();
        for (const [a, e] of QUADROS_LADO) this.robos.set(a + e, this.pc('cabine|' + versaoRobo() + '|' + a + e, cx, (g) => this.pintarCabine(g, [a, e])));
      }
    }
    return this.robos && (this.robos.get(olhar + olhos) || this.robos.get(olhar + 'aberto'));
  }
  // Vidro da cabine por dentro (px da pintura): fundo, robô (quadro = [olhar, olhos]), painel na frente dele e o reflexo.
  pintarCabine(g, quadro) {
    const F = this.P.pecas.tronco.pivo, k = this.P.escala, C = pilotoDe(this.id), J = C && C.janela;
    if (!J) return;
    g.save(); g.scale(k, -k); g.translate(-F[0], -F[1]);
    g.beginPath(); for (let i = 0; i < J.length; i += 2) g.lineTo(J[i], J[i + 1]); g.closePath(); g.clip();
    const f = g.createLinearGradient(762, 300, 822, 235); f.addColorStop(0, '#3f6b7a'); f.addColorStop(0.55, '#7fabb9'); f.addColorStop(1, '#c2e0e8');
    g.fillStyle = f; g.fillRect(755, 210, 75, 120);
    if (quadro) { g.save(); g.translate(C.x, C.y); g.scale(C.escala, C.escala); pintarRobo(g, ...quadro); g.restore(); }
    g.beginPath(); g.moveTo(755, 294); g.lineTo(800, 294); g.lineTo(806, 290); g.lineTo(830, 290); g.lineTo(830, 330); g.lineTo(755, 330); g.closePath();   // painel: cobre o corte do busto
    g.fillStyle = '#4c5358'; g.fill(); g.lineWidth = 2.2; g.strokeStyle = '#2b1c14'; g.stroke();
    g.fillStyle = '#6f787d'; g.fillRect(768, 296.5, 32, 2.6);
    for (const [x, cor] of [[790, '#ffb13d'], [797, '#5cf0ff']]) { g.fillStyle = cor; g.beginPath(); g.arc(x, 304, 1.9, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(797, 216); g.quadraticCurveTo(815, 236, 816, 285); g.lineTo(823, 285); g.lineTo(823, 216); g.closePath(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
    g.beginPath(); g.moveTo(783, 216); g.lineTo(792, 216); g.lineTo(770, 262); g.lineTo(764, 256); g.closePath(); g.fillStyle = 'rgba(255,255,255,.16)'; g.fill();
    g.restore();
  }
  get pecaMochila() { return this.vazio('mochila'); }        // a mochila está no tronco
  get pecaQuadril() { return this.vazio('quadril'); }        // a cintura está no tronco
  pecaSaia(n) { return n === 1 ? this.vazio('saia1') : this.pp('saia' + n, 'saia', n === 2 ? this.escuro : 0); }
  get pecaCabeca() { return this.pp('cabeca', 'cabeca'); }
  // n = quantas pontas já saíram na salva (bocal escuro por cima; v0.28.0); 0 = todas no lugar
  pecaLancador(n) {
    const E = this.E, g0 = this.P.pecas.lancador.giro, c = Math.cos(-g0), s = Math.sin(-g0);
    return this.pp(this.nomeLancador(n), 'lancador', 0, n > 0 ? (g) => {
      for (let i = 0; i < n; i++) {
        const [px, py] = E.pontas[i], lx = px - E.lancador.x, ly = py - E.lancador.y;
        circulo(g, lx * c - ly * s, lx * s + ly * c, E.raioPonta * 1.25, '#26221f', 0);
      }
    } : null);
  }
  pecaOmbreira(n) { return this.pp('ombreira' + n, 'ombreira', n ? this.escuro : 0); }
  pecaBraco(n) { return this.pp('braco' + n, 'braco', n ? this.escuro : 0); }
  pecaCotovelo(n) { return this.pp('cotovelo' + n, 'cotovelo', n ? this.escuro : 0); }
  pecaAntebraco(n) { return this.pp('antebraco' + n, 'antebraco', n ? this.escuro : 0); }
  pecaMao(n) { return this.pp('mao' + n, 'punho', n ? this.escuro : 0); }
  get pecaPunho() { return this.pecaMao(0); }
  pecaCoxa(n) { return this.pp('coxa' + n, 'coxa', n ? this.escuro : 0); }
  pecaJoelho(n) { return this.pp('joelho' + n, 'joelho', n ? this.escuro : 0); }
  pecaJoelheira(n) { return this.pp('joelheira' + n, 'joelheira', n ? this.escuro : 0); }
  pecaCanela(n) { return this.pp('canela' + n, 'canela', n ? this.escuro : 0); }
  pecaTornozelo(n) { return this.pp('tornozelo' + n, 'tornozelo', n ? this.escuro : 0); }
  pecaCalcanhar(n) { return this.pp('calcanhar' + n, 'calcanhar', n ? this.escuro : 0); }
  pecaDedos(n) { return this.pp('dedos' + n, 'dedos', n ? this.escuro : 0); }

  // Perna: dedos, calcanhar, canela, tornozelo, coxa, joelho e joelheira (como na arte).
  desenharPernaNova(ctx, n, flash) {
    const pe = this.pernas[n], T = this.E.dedos;
    const c = Math.cos(pe.aPe), s = Math.sin(pe.aPe);
    this.dp(ctx, this.pecaDedos(n), pe.p.x + T.x * c - T.y * s, pe.p.y + T.x * s + T.y * c, pe.aPe + pe.aDedo, flash);
    this.dp(ctx, this.pecaCalcanhar(n), pe.p.x, pe.p.y, pe.aPe, flash);
    this.dp(ctx, this.pecaCanela(n), pe.j.x, pe.j.y, pe.aK, flash);
    this.dp(ctx, this.pecaTornozelo(n), pe.p.x, pe.p.y, pe.aK, flash);
    this.dp(ctx, this.pecaCoxa(n), pe.q.x, pe.q.y, pe.aC, flash);
    this.dp(ctx, this.pecaJoelho(n), pe.j.x, pe.j.y, pe.aK, flash);
    this.dp(ctx, this.pecaJoelheira(n), pe.j.x, pe.j.y, pe.aK, flash);   // v0.15.1: presa na canela (antes girava no meio e soltava)
  }

  // Braço: punho, antebraço, braço, cotovelo e a ombreira por cima (como na arte).
  desenharBracoNovo(ctx, n, sh, a1, a2, aO, flash, semPunho, tempo) {
    const E = this.E, eb = this.t1, R = this.recuoMao; eb.x = sh.x + Math.cos(a1) * E.braco - Math.cos(a2) * R; eb.y = sh.y + Math.sin(a1) * E.braco - Math.sin(a2) * R;
    const r1 = a1 + Math.PI / 2, c = Math.cos(a2), s = Math.sin(a2);
    if (!semPunho) this.dp(ctx, this.pecaMao(n), eb.x + c * (E.antebraco + E.punho), eb.y + s * (E.antebraco + E.punho), a2, flash);
    this.dp(ctx, this.pecaAntebraco(n), eb.x, eb.y, a2, flash);
    if (semPunho) {
      // punho voando: no pulso fica o bocal aceso
      this.bocalAceso(ctx, eb.x + c * (E.antebraco + 0.04), eb.y + s * (E.antebraco + 0.04), 0.135, tempo);
    }
    this.dp(ctx, this.pecaBraco(n), sh.x, sh.y, r1, flash);
    this.dp(ctx, this.pecaCotovelo(n), eb.x, eb.y, r1, flash);
    this.dp(ctx, this.pecaOmbreira(n), sh.x, sh.y, aO, flash);
  }

  brilhoVisor() {}    // o visor pintado já tem brilho

  // O piloto pisca: pálpebra por cima do olho pintado.
  desenharRobo(ctx, v, tempo, corDano) { this.vazia = !!v.semPiloto; this.olhar = v.olharRobo; super.desenharRobo(ctx, v, tempo, corDano); }
  olhos(ctx, fechado, ac, flash) {
    if (this.vazia) return;
    const ol = this.olhar, r = this.roboP(ol ? ol.vira : 0, ol && ol.sorri ? 'feliz' : fechado ? 'fechado' : 'aberto');
    if (r) { this.dp(ctx, r, 0, 0, 0, flash); return; }
    if (!fechado) return;
    const [x, y, rx, ry] = this.E.olho;
    ctx.fillStyle = '#2b3338'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = this.rb.corOlhos; ctx.fillRect(x - rx * 0.7, y - ry * 0.08, rx * 1.4, ry * 0.16);
  }

  preaquecer() {
    const l = [this.pecaChama, this.pecaPunho, this.pecaClarao]; for (let i = 0; i <= 4; i++) l.push(this.pecaLancador(i)); l.push(this.pecaMao(1)); if (this.roboP(0, 'aberto')) l.push(...this.robos.values());
    return l;
  }
}
guardarPecas(ArteTitaPintado);

registrarPintado((ficha, estilo) => new ArteTitaPintado(ficha, estilo));

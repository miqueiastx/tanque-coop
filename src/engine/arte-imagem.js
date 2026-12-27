// ============================================================================
// ARTE POR IMAGEM (motor) — desenha um veículo a partir de uma imagem recortada
// em partes (ferramentas/processar_chefes.py -> atlas + data/chefes/imagens.js),
// com animação para não parecer uma figura parada deslizando:
//   - rodas girando conforme o veículo anda e a faixa de baixo da esteira correndo;
//   - casco balançando na suspensão (parte de cima separada da de baixo);
//   - canhões com giro leve (só alguns graus, para não mostrar o recorte), coice e
//     clarão a cada tiro (os tiros se alternam entre os canhões que atiram);
//   - morteiro com coice e clarão ao lançar a bomba (a fumaça sai pelo jogo);
//   - olhos do robô brilhando e piscando; luzes de alerta piscando;
//   - torrinhas saindo dos nichos ao invocar;
//   - fúria (estágio > 0): tinta vermelha pulsando e aura em volta;
//   - piscada de dano: a folha tingida, pré-renderizada (sem custo por quadro).
//
// v0.22.0: durante a luta nada é desenhado direto da <img>. preparar() copia o atlas UMA vez para
// uma FOLHA (canvas) já no tamanho da tela, com folga para a aproximação da câmera ("nitidez"):
// peças normais, silhuetas da tinta da fúria (sem os trechos escondidos) e a aura, tudo na mesma
// origem. A piscada de dano é outra folha igual. A parte de baixo (esteira e rodas) vira UM desenho,
// refeito só quando o veículo anda ("rodagem"). Se a placa de vídeo perder tudo, ou a resolução
// mudar, esquecerGraficos() limpa e preparar() refaz a partir da imagem.
// Números da animação: ficha do chefe, visual.animacao.
//
// v0.24.0 (chefe visto exatamente de lado, ficha com "volta"): a esteira dá a volta inteira. Trechos retos =
// uma fita de elos que corre; curvas das pontas = elos soltos pelo caminho da ficha. Rodas de apoio e das
// pontas giram em discos inteiros, atrás da saia, presos ao chassi. O morteiro com "frente" fica entre os
// dois suportes: casco, tubo, suporte da frente.
//
// v0.26.0 (Mamute de lado): canhão com "porCima" é desenhado depois do casco; "luva" = anel preso ao mantelete, por
// cima do cano (gira, não recua); "atras" = chapa do casco por trás da esteira; morteiro com "bocas" solta uma bomba
// de cada tubo; luz com "cano" anda com o canhão.
//
// v0.32.0 (Polvo): "olho" = pálpebras que abrem e fecham (v.olho de 0 a 1), em quadros prontos na folha; "tentaculo" =
// uma imagem reta na mesma folha, desenhada em fatias por desenharTentaculo (a curva vem de src/engine/tentaculo.js).
//
// Sistema de coordenadas: os pontos das partes são pixels da imagem original
// (virada para a esquerda). Com ctx no sistema do casco (x para a frente, y para
// cima), translate + scale(-e, -e) leva para "pixels da imagem" — dá para
// desenhar o atlas direto, com os mesmos números da ficha de partes.
// ============================================================================
import { imagem, soltarImagens } from './imagens.js';
import { aoLimparGraficos, guardaGraficos } from './graficos.js';
import { guardar } from './atlas.js';
import { preRenderizar } from './desenho.js';
import { figura, quebrar, REDONDO } from './destrocos.js';
import { soltaDe, resolucao } from './arte-veiculo.js';
import { Rodagem } from './rodagem.js';

const grausRad = (g) => g * Math.PI / 180;
const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);

const VAZIA = [], NENHUMA = {};
const GIRO_MORTEIRO = 2.6;   // rad/s: do descanso até o alvo atrás leva 0,35 s (o menor preparo, já com a fúria, é 0,44 s)

const PADRAO = {
  balanco: 0.05,          // m: quanto o casco desce/sobe andando
  balancoParado: 0.01,    // m: vibração do motor parado
  frequencia: 15,         // balanço por segundo (rad/s)
  giroCanhao: 6,          // graus: o quanto o cano acompanha a mira (um número, ou [para baixo, para cima])
  coice: 0.3,             // m: recuo do cano a cada tiro
  tempoCoice: 0.25,       // s
  coiceMorteiro: 0.25,    // m
  tempoMorteiro: 0.45,    // s
  clarao: 0.1,            // s
  tamanhoClarao: 0.9,     // m
  piscarOlhos: [2, 5],    // s entre uma piscada e outra
  tempoPiscada: 0.12,
  brilhoOlhos: 1,         // raio do brilho (em raios do olho) a mais
  tempoNicho: 1.4,        // s: torrinha sai e volta
  nitidez: 1.4,           // folha pronta: vezes o tamanho no zoom normal (a apresentação aproxima até 1,14; o resto é folga)
  auraReducao: 3,         // a aura é um borrão: preparada em 1/3 do tamanho
  furia: { cor: '#ff2a1a', tinta: 0.35, aura: 0.55, raioAura: 14, pulso: 4, fumaca: 2.5 }
};

// Qualidade (data/qualidade.js): tinta = segunda passada vermelha da fúria.
// brilhos = olhos, luzes e clarões (somados com 'lighter'); o teste de desempenho desliga.
// direto = desenha as peças da <img>, como até a v0.21 (só para o teste de desempenho comparar).
let TINTA = true, AURA = true, BRILHOS = true, DIRETO = false;
export function configurarArteImagem(op) { TINTA = op.tinta !== false; AURA = op.aura !== false; BRILHOS = op.brilhos !== false; DIRETO = !!op.direto; }

// Fábrica (com cache por ficha), usada por arteDe em arte-veiculo.js.
export function criarArteImagem(ficha) { return new ArteImagem(ficha); }

// Chave "Chefões antigos" do laboratório: usa visual.imagemAntiga (carregada só quando ligada).
let ANTIGA = false;
export function chefesAntigos(sim) { ANTIGA = !!sim; }

// Curva suave pelos pontos [x, y, x, y...], medida em passos de 1 px: ponto(s) devolve a posição a s px do
// começo; antes do começo e depois do fim segue reto (dx0 e dx1 = para onde o trecho reto vai, em x).
class Caminho {
  constructor(pts, dx0, dx1) {
    const n = pts.length / 2, P = (i) => (i < 0 ? [pts[0] - dx0 * 30, pts[1]] : i >= n ? [pts[2 * n - 2] + dx1 * 30, pts[2 * n - 1]] : [pts[2 * i], pts[2 * i + 1]]);
    const xs = [pts[0]], ys = [pts[1]];
    let falta = 1, ax = pts[0], ay = pts[1];
    for (let i = 0; i < n - 1; i++) {
      const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
      for (let k = 1; k <= 60; k++) {
        const t = k / 60, t2 = t * t, t3 = t2 * t, f = (u) => 0.5 * (2 * b[u] + (c[u] - a[u]) * t + (2 * a[u] - 5 * b[u] + 4 * c[u] - d[u]) * t2 + (3 * b[u] - a[u] - 3 * c[u] + d[u]) * t3);
        const x = f(0), y = f(1);
        let l = Math.hypot(x - ax, y - ay);
        while (l >= falta) { ax += (x - ax) * falta / l; ay += (y - ay) * falta / l; l -= falta; falta = 1; xs.push(ax); ys.push(ay); }
        falta -= l; ax = x; ay = y;
      }
    }
    this.xs = Float32Array.from(xs); this.ys = Float32Array.from(ys); this.dx0 = dx0; this.dx1 = dx1;
    this.comp = xs.length - 1;
  }
  ponto(s, o) {
    const m = this.comp, i = s < 0 ? 0 : s >= m ? m : Math.floor(s);
    if (s <= 0) { o.x = this.xs[0] + this.dx0 * s; o.y = this.ys[0]; }
    else if (s >= m) { o.x = this.xs[m] + this.dx1 * (s - m); o.y = this.ys[m]; }
    else { const f = s - i; o.x = this.xs[i] + (this.xs[i + 1] - this.xs[i]) * f; o.y = this.ys[i] + (this.ys[i + 1] - this.ys[i]) * f; }
    return o;
  }
}

const QUADROS_OLHO = 4;   // passos da abertura das pálpebras, prontos na folha
const VAO = 2;        // px vazios entre as peças da folha (o filtro da placa lê o vizinho)

// Uma peça pronta (ver ArteImagem.montarFolha), deslocada (dx, dy) em pixels da imagem.
// folha = null: direto da <img> (caminho antigo).
function parte(ctx, arte, folha, q, dx, dy) {
  if (folha) ctx.drawImage(folha, q.x, q.y, q.w, q.h, q.ox + dx, q.oy + dy, q.dw, q.dh);
  else { const a = q.p.atlas; ctx.drawImage(arte.img.img, a[0], a[1], a[2], a[3], q.ox + dx, q.oy + dy, a[2], a[3]); }
}

const TINGE = { cor: '', alfa: 0 };   // piscada de dano deste quadro
const PA = { x: 0, y: 0 }, PB = { x: 0, y: 0 };
function poligono(g, f) {
  g.beginPath(); g.moveTo(f[0], f[1]);
  for (let i = 2; i < f.length; i += 2) g.lineTo(f[i], f[i + 1]);
  g.closePath();
}

class ArteImagem {
  constructor(ficha) {
    this.ficha = ficha;
    this.id = ficha.id;
    const vis = ficha.visual || {};
    const d = this.d = vis.imagem;
    this.an = { ...PADRAO, ...(vis.animacao || {}), furia: { ...PADRAO.furia, ...((vis.animacao || {}).furia || {}) } };
    this.e = d.escala;
    const r = ficha.rodas;
    this.yChao = r.alturaY - r.raio + (vis.ajusteY || 0);
    this.hw = ficha.chassi.largura / 2;
    this.hh = ficha.chassi.altura / 2;
    this.semRodas = !(d.rodas && d.rodas.length);
    // o que o jogo lê (fumaça do escapamento, fumaça preta, partes extras)
    this.vis = { detalhes: { escapamento: !!d.escapamento }, fumacaEscape: vis.fumacaEscape || { intervalo: 0.35, vida: 1.2, tamanho: 0.5, cor: '#8a8488' }, furia: this.an.furia };
    this.escape = d.escapamento ? this.local(d.escapamento[0], d.escapamento[1]) : { x: -this.hw * 0.8, y: this.hh };
    const ep = d.escapamento || VAZIA;   // mais de uma saída: as baforadas se alternam
    this.escapes = []; this.vezEscape = 0;
    for (let i = 0; i + 1 < ep.length; i += 2) this.escapes.push(this.local(ep[i], ep[i + 1]));
    this.olhoSolto = !!(d.olhos && d.olhos.some((o) => o.semPalpebra));
    this.motor = d.motor ? this.local(d.motor[0], d.motor[1]) : { x: 0, y: 0 };
    // canhões: ângulo de repouso (sistema do casco) e comprimento
    this.canhoes = (d.canhoes || []).map((c, i) => {
      const p = this.local(c.pivo[0], c.pivo[1]), b = this.local(c.boca[0], c.boca[1]);
      return { ...c, i, pl: p, bl: b, a0: Math.atan2(b.y - p.y, b.x - p.x), comp: Math.hypot(b.x - p.x, b.y - p.y) };
    });
    this.atiram = this.canhoes.filter((c) => c.atira);
    if (!this.atiram.length && this.canhoes.length) this.atiram = [this.canhoes[0]];
    const m = d.morteiro;
    if (m) {
      const p = this.local(m.pivo[0], m.pivo[1]), b = this.local(m.boca[0], m.boca[1]);
      // tubos: cada um gira no seu pivô, preso em "em" (sem "em", no próprio pivô). Uma peça só: um tubo.
      // elev0 = inclinação na pintura (grausTubo; sem ela, a linha do pivô à boca). bocas: uma por bomba, t = o tubo dela.
      const tubos = (m.tubos || [m]).map((t) => { const g = t.grausTubo === undefined ? m.grausTubo : t.grausTubo;
        return { pivo: t.pivo, em: (m.tubos && t.em) || t.pivo, corta: t.corta || null, elev0: g !== undefined ? grausRad(g) : Math.atan2(t.pivo[1] - t.boca[1], Math.abs(t.boca[0] - t.pivo[0])) }; });
      const bocas = [], l = m.bocas || m.boca;
      if (m.tubos) m.tubos.forEach((t, i) => bocas.push({ px: t.boca[0], py: t.boca[1], t: i })); else for (let i = 0; i < l.length; i += 2) bocas.push({ px: l[i], py: l[i + 1], t: 0 });
      this.morteiro = { ...m, pl: p, bl: b, tubos, bocas };
      const lanca = Math.max(0, ...(ficha.ataques || []).map((a) => a.anguloLancamento || 0)) || 70;
      this.morteiro.lanca = grausRad(lanca); this.morteiro.descanso = this.morteiro.lanca - 0.26;
    }
    const vt = d.volta;
    if (vt) {   // curvas da esteira: elos em número inteiro (o passo estica um pouco para fechar)
      this.curvas = [new Caminho(vt.direita, 1, -1), new Caminho(vt.esquerda, -1, 1)];
      for (const c of this.curvas) { c.n = Math.round(c.comp / vt.passo); c.passo = c.comp / c.n; }
    }
    this.url = d.arquivo;
    this.img = imagem(this.url);
    this.pronto = false;
    // assim que o atlas chegar, já pré-renderiza (fúria e aura): nada pesado durante a luta
    if (!this.img.pronta) this.img.img.addEventListener('load', () => this.preparar(), { once: true });
    this.piscando = new Map();   // cor|alfa -> folha tingida (piscada de dano)
    this.folha = null; this.aura = null; this.q = null;
    this.rodagem = new Rodagem();
    guardaGraficos(this);
  }

  // Joga fora o que foi pré-renderizado (o desenho se perdeu, ou a luta é de outro chefe).
  // Volta sozinho em preparar(). soltarImagem: solta também o atlas (baixa de novo quando precisar).
  esquecerGraficos(soltarImagem) {
    this.piscando.clear(); this.folha = null; this.aura = null; this.q = null; this.figuras = null; this.pronto = false;
    this.rodagem.esquecer(); this.tintaTubos = null;
    if (!soltarImagem) return;
    if (this.velha) this.velha.esquecerGraficos(true);
    soltarImagens([this.url]);
    this.solta = true;
  }
  // A arte de reserva (visual.imagemAntiga), quando a chave do laboratório está ligada e ela já chegou.
  emUso() {
    const v = this.ficha.visual;
    if (!ANTIGA || !v.imagemAntiga) return this;
    if (!this.velha) this.velha = new ArteImagem({ ...this.ficha, visual: { ...v, imagem: v.imagemAntiga, imagemAntiga: null } });
    return this.velha.preparar() ? this.velha : this;
  }
  // O atlas de volta (se tinha sido solto): começa a baixar já.
  pedirImagem() {
    if (this.solta || !this.img) { this.solta = false; this.img = imagem(this.url); }
    return this.img;
  }

  // Ponto da imagem original (pixels) -> sistema do casco (metros).
  local(px, py) {
    return { x: (this.d.origemX - px) * this.e, y: this.yChao + (this.d.chao - py) * this.e };
  }

  // Canvases guardados (conta de memória).
  telas() { return [this.folha, ...this.piscando.values(), this.rodagem.canvas, this.tintaTubos && this.tintaTubos.canvas, ...(this.velha ? this.velha.telas() : VAZIA)].filter(Boolean); }

  // Copia o atlas para a folha e prepara a fúria. Chame antes da luta; se a imagem ainda não
  // chegou, faz quando chegar (no primeiro desenho).
  preparar() {
    if (this.pronto || !this.pedirImagem().pronta) return this.pronto;
    this.montarFolha();
    this.pronto = true;
    return true;
  }

  montarFolha() {
    const d = this.d, an = this.an, im = this.img.img, k = this.k = Math.min(1, this.e * resolucao() * an.nitidez);
    // peça: p = parte da ficha; (sx, sy, sw, sh) = o que copiar do atlas; ox, oy = onde fica na imagem
    this.piscando.clear(); this.rodagem.esquecer(); this.figuras = null; this.tintaTubos = null;   // apontavam para a folha antiga
    const nova = (p, em, corte = 0) => {
      const a = p.atlas, sh = a[3] - corte;
      return { p, sx: a[0], sy: a[1] + corte, sw: a[2], sh, ox: em[0], oy: em[1] + corte, w: Math.ceil(a[2] * k), h: Math.ceil(sh * k), dw: 0, dh: 0, x: 0, y: 0 };
    };
    const tubo = (t) => {   // um tubo do morteiro: a peça inteira ou só o que está dentro de "corta"
      const o = nova(d.morteiro, d.morteiro.em); if (!t.corta) return o;
      const xs = t.corta.filter((v, i) => i % 2 === 0), ys = t.corta.filter((v, i) => i % 2), x0 = Math.max(o.ox, Math.min(...xs)), y0 = Math.max(o.oy, Math.min(...ys)), x1 = Math.min(o.ox + o.sw, Math.max(...xs)), y1 = Math.min(o.oy + o.sh, Math.max(...ys)), A = d.morteiro.atlas;
      return { pintar: (g) => { poligono(g, t.corta); g.clip(); g.drawImage(im, A[0], A[1], A[2], A[3], o.ox, o.oy, A[2], A[3]); }, p: d.morteiro, ox: x0, oy: y0, sw: x1 - x0, sh: y1 - y0, w: Math.ceil((x1 - x0) * k), h: Math.ceil((y1 - y0) * k), dw: 0, dh: 0, x: 0, y: 0 };
    };
    const q = this.q = {
      baixo: d.baixo ? nova(d.baixo, d.baixo.em) : null, cima: nova(d.cima, d.cima.em),
      canos: this.canhoes.map((c) => nova(c, c.em)), fundos: this.canhoes.map((c) => (c.fundo ? nova(c.fundo, c.fundo.em) : null)), tubos: d.morteiro ? this.morteiro.tubos.map((t) => tubo(t)) : VAZIA,
      luvas: this.canhoes.map((c) => (c.luva ? nova(c.luva, c.luva.em) : null)), atras: d.atras ? nova(d.atras, d.atras.em) : null,
      nichos: (d.nichos || VAZIA).map((n) => nova(n, n.em)),
      olho: [], tentaculo: d.tentaculo ? nova(d.tentaculo, [0, 0]) : null,
      rodas: [], dentes: null, elo: null, fita: null, suporte: d.morteiro && d.morteiro.frente ? nova(d.morteiro.frente, d.morteiro.frente.em) : null,
      // esteira com um passo repetido no fim: correr a textura vira UM desenho
      esteiras: (d.esteiras || VAZIA).map((t) => { const n = nova(t, t.em); n.passo = t.passo; n.sobra = Math.ceil(t.passo * k); n.w += n.sobra; return n; })
    };
    // olho: os quadros da abertura (o último é ele todo aberto). As pálpebras são a própria imagem fechada, deslizando.
    if (d.olho) for (let i = 1; i <= QUADROS_OLHO; i++) q.olho.push({ pintar: (g) => this.pintarOlho(g, i / QUADROS_OLHO), ox: d.olho.em[0], oy: d.olho.em[1], sw: d.olho.atlas[2], sh: d.olho.atlas[3], w: Math.ceil(d.olho.atlas[2] * k), h: Math.ceil(d.olho.atlas[3] * k) });
    // rodas com o mesmo pedaço do atlas usam a mesma peça
    const iguais = new Map(), centrada = (r) => { const c = r.atlas.join(); if (!iguais.has(c)) iguais.set(c, nova(r, [-r.atlas[2] / 2, -r.atlas[3] / 2])); return iguais.get(c); };
    for (const r of d.rodas || VAZIA) { q.rodas.push(centrada(r)); if (r.dentes) q.dentes = centrada(r.dentes); }
    const vt = d.volta;
    if (vt) { q.elo = nova(vt.elo, [-vt.pino[0] - vt.elo.sobra, -vt.pino[1]]); q.fita = nova(vt.fita, [-vt.pino[0], -vt.pino[1]]); }
    // caixa da parte de baixo, em pixels da imagem (a camada da rodagem)
    const b = [Infinity, Infinity, -Infinity, -Infinity], junta = (x0, y0, x1, y1) => { b[0] = Math.min(b[0], x0); b[1] = Math.min(b[1], y0); b[2] = Math.max(b[2], x1); b[3] = Math.max(b[3], y1); };
    if (q.baixo) junta(q.baixo.ox, q.baixo.oy, q.baixo.ox + q.baixo.sw, q.baixo.oy + q.baixo.sh);
    for (const o of q.esteiras) junta(o.ox, o.oy, o.ox + o.sw, o.oy + o.sh);
    if (vt) for (const c of this.curvas) for (let i = 0; i <= c.comp; i += 8) junta(c.xs[i] - 15, c.ys[i] - 15, c.xs[i] + 15, c.ys[i] + 15);
    else for (const r of d.rodas || VAZIA) { const m = Math.hypot(r.atlas[2], r.atlas[3]) / 2; junta(r.x - m, r.y - m, r.x + m, r.y + m); }
    this.caixaBaixo = b[0] < b[2] ? b : null;
    // curvas da esteira prontas, em cada posição (fase): refazer a rodagem copia 2 desenhos, não uns 20 elos
    q.curvas = [];
    if (vt) for (const c of this.curvas) {
      const m = 17, x = Math.min(...c.xs) - m, y = Math.min(...c.ys) - m, sw = Math.max(...c.xs) + m - x, sh = Math.max(...c.ys) + m - y, l = [];
      for (let i = 0; i < vt.fases; i++) l.push({ pintar: (g) => this.pintarCurva(g, c, i / vt.fases), ox: x, oy: y, sw, sh, w: Math.ceil(sw * k), h: Math.ceil(sh * k) });
      q.curvas.push(l);
    }
    const casco = [q.cima, q.atras, ...q.canos, ...q.fundos, ...q.luvas, ...q.tubos, q.suporte, ...q.nichos, ...q.olho, q.tentaculo], roda = [q.baixo, ...iguais.values(), ...q.esteiras, q.fita, ...q.curvas.flat()].filter(Boolean);
    // na piscada de dano, a rodagem em volta inteira é tingida já montada: fica fora da folha tingida
    const normais = (vt ? casco : [q.baixo, ...casco, ...roda.slice(q.baixo ? 1 : 0)]).filter(Boolean), soltas = vt ? roda : VAZIA;
    // silhuetas da tinta: a de baixo sem a sobra que repete a parte de cima; os canos sem o trecho dentro do casco
    let tintas = [];
    q.tinta = null;
    if (TINTA && an.furia.tinta > 0) {
      const c = q.canos.map((o, i) => { const n = nova(this.canhoes[i], this.canhoes[i].em); n.fora = this.canhoes[i].mantelete ? null : this.canhoes[i].estender; return n; });
      q.tinta = { baixo: d.baixo ? nova(d.baixo, d.baixo.em, Math.max(0, d.corte - d.baixo.em[1])) : null, cima: nova(d.cima, d.cima.em), canos: c, tubos: d.morteiro ? this.morteiro.tubos.map((t) => tubo(t)) : VAZIA };
      if (vt) {   // a rodagem parada inteira (e a chapa de trás), sem o que o casco cobre
        const x0 = q.atras ? Math.min(b[0], q.atras.ox) : b[0];
        q.tinta.baixo = { pintar: (g) => { if (q.atras) parte(g, this, null, q.atras, 0, 0); this.pintarRodagem(g, { distancia: 0 }, null); }, ox: x0, oy: b[1], sw: b[2] - x0, sh: b[3] - b[1], w: Math.ceil((b[2] - x0) * k), h: Math.ceil((b[3] - b[1]) * k), semCasco: true };
      }
      tintas = [q.tinta.baixo, q.tinta.cima, ...c, ...q.tinta.tubos].filter(Boolean);
    }
    const aura = this.criarAura(an.furia.cor, an.furia.raioAura, k / an.auraReducao);
    const qa = { w: aura.canvas.width, h: aura.canvas.height, x: 0, y: 0 };
    // prateleiras: normais em cima (a folha da piscada só tem essa parte), depois tintas e aura
    const L = Math.max(qa.w, ...normais.map((o) => o.w)) + VAO * 2;
    let y = VAO;
    const arrumar = (lista) => {
      let x = VAO, alt = 0;
      for (const o of [...lista].sort((m, n) => n.h - m.h)) {
        if (x + o.w + VAO > L) { x = VAO; y += alt + VAO; alt = 0; }
        o.x = x; o.y = y; x += o.w + VAO; alt = Math.max(alt, o.h);
      }
      y += alt + VAO;
    };
    arrumar(normais);
    this.altNormais = y;
    arrumar([...soltas, ...tintas, qa]);
    const c = this.folha = document.createElement('canvas');
    c.width = L; c.height = y;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    const dentro = (o, fn) => {   // desenha em pixels da imagem, dentro do lugar da peça na folha
      g.save();
      g.beginPath(); g.rect(o.x, o.y, o.w, o.h); g.clip();
      g.translate(o.x, o.y); g.scale(k, k); g.translate(-o.ox, -o.oy);
      fn();
      g.restore();
    };
    const copiar = (o) => {
      if (o.pintar) dentro(o, () => o.pintar(g));
      else g.drawImage(im, o.sx, o.sy, o.sw, o.sh, o.x, o.y, o.sw * k, o.sh * k);
      if (o.semCasco) dentro(o, () => { g.globalCompositeOperation = 'destination-out'; g.drawImage(im, ...d.cima.atlas, d.cima.em[0], d.cima.em[1], d.cima.atlas[2], d.cima.atlas[3]); });
    };
    for (const o of [...normais, ...soltas, ...tintas]) { copiar(o); o.dw = o.w / k; o.dh = o.h / k; }
    for (const o of q.esteiras) {   // o fim da textura de novo, um passo adiante
      const n = o.sobra / k;
      g.drawImage(im, o.sx + o.sw - n, o.sy, n, o.sh, o.x + o.sw * k, o.y, o.sobra, o.sh * k);
    }
    if (tintas.length) {
      for (const o of tintas) if (o.fora && o.fora.length) {
        const f = o.fora;
        dentro(o, () => {
          poligono(g, f);
          g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill();
        });
      }
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = an.furia.cor;
      for (const o of tintas) g.fillRect(o.x, o.y, o.w, o.h);
      g.globalCompositeOperation = 'source-over';
    }
    g.drawImage(aura.canvas, qa.x, qa.y);
    this.aura = { ...qa, ox: aura.x, oy: aura.y, dw: qa.w / aura.k, dh: qa.h / aura.k };
  }

  // Um quadro do olho (u: 0 = fechado, 1 = aberto), em pixels da imagem.
  pintarOlho(g, u) {
    const o = this.d.olho, a = o.atlas, im = this.img.img, c = this.d.cima, [cx, cy, rx, ry] = o.vidro;
    g.drawImage(im, a[0], a[1], a[2], a[3], o.em[0], o.em[1], a[2], a[3]);
    if (u >= 1) return;
    g.save();
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.clip();
    for (const lado of [-1, 1]) {   // cada pálpebra: a metade dela, deslizando para fora
      const y0 = lado < 0 ? cy - ry : o.divisa, h = lado < 0 ? o.divisa - y0 : cy + ry - o.divisa, x0 = cx - rx;
      g.drawImage(im, c.atlas[0] + x0 - c.em[0], c.atlas[1] + y0 - c.em[1], rx * 2, h, x0, y0 + lado * o.abre * u, rx * 2, h);
    }
    g.restore();
  }

  // A folha com as peças tingidas (piscada de dano), uma por cor.
  tingida(cor, alfa) {
    const chave = cor + '|' + alfa;
    let c = this.piscando.get(chave);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = this.folha.width; c.height = this.altNormais;
    const g = c.getContext('2d');
    g.drawImage(this.folha, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = alfa;
    g.fillStyle = cor;
    g.fillRect(0, 0, c.width, c.height);
    this.piscando.set(chave, c);
    return c;
  }

  // Silhueta inteira (casco e rodagem) borrada, na cor da fúria, em k px por pixel da imagem.
  criarAura(cor, raio, k) {
    const d = this.d, im = this.img.img, pad = raio * 3;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    // só o que não gira (canos e morteiro se movem: o buraco da aura apareceria como sombra)
    const partes = [d.cima, d.baixo, ...(d.nichos || []), ...(d.esteiras || []),
      ...(d.rodas || []).map((r) => ({ atlas: r.atlas, em: [r.x - r.atlas[2] / 2, r.y - r.atlas[3] / 2] }))].filter(Boolean);
    if (d.volta) { [x0, y0, x1, y1] = this.caixaBaixo; partes.length = 1; }   // rodagem de perfil: desenhada inteira, parada
    for (const p of partes) {
      x0 = Math.min(x0, p.em[0]); y0 = Math.min(y0, p.em[1]);
      x1 = Math.max(x1, p.em[0] + p.atlas[2]); y1 = Math.max(y1, p.em[1] + p.atlas[3]);
    }
    const w = Math.ceil((x1 - x0 + pad * 2) * k), h = Math.ceil((y1 - y0 + pad * 2) * k);
    const sil = document.createElement('canvas');
    sil.width = w; sil.height = h;
    const g = sil.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.save(); g.scale(k, k);
    if (d.volta) { g.save(); g.translate(pad - x0, pad - y0); this.pintarRodagem(g, { distancia: 0 }, null); g.restore(); }
    for (const p of partes) g.drawImage(im, p.atlas[0], p.atlas[1], p.atlas[2], p.atlas[3], p.em[0] - x0 + pad, p.em[1] - y0 + pad, p.atlas[2], p.atlas[3]);
    g.restore();
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = cor;
    g.fillRect(0, 0, w, h);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g2 = c.getContext('2d');
    g2.filter = 'blur(' + raio * k + 'px)';
    g2.drawImage(sil, 0, 0);
    g2.filter = 'none';
    g2.globalCompositeOperation = 'destination-out';   // só a borda de fora (o meio fica vazio)
    g2.drawImage(sil, 0, 0);
    return { canvas: c, x: x0 - pad, y: y0 - pad, k };
  }

  // ---------------------------------------------------------- animação
  atualizar(v, dt) {
    const s = v.anim, an = this.an;
    if (s.recuos === undefined) {
      s.recuos = new Float32Array(Math.max(1, this.canhoes.length));
      s.claroes = new Float32Array(Math.max(1, this.canhoes.length));
      s.canoTiro = 0; s.distancia = 0; s.olho = an.piscarOlhos[0]; s.invocar = 0; s.claraoMorteiro = 0;
    }
    for (let i = 0; i < s.recuos.length; i++) {
      s.recuos[i] = Math.max(0, s.recuos[i] - dt / an.tempoCoice);
      s.claroes[i] = Math.max(0, s.claroes[i] - dt);
    }
    if (s.morteiro) { s.morteiro = Math.max(0, s.morteiro - dt / an.tempoMorteiro); }
    s.claraoMorteiro = Math.max(0, s.claraoMorteiro - dt);
    if (this.tuboGira) {   // levanta quando vai lançar; alvo atrás do chefe: vira para trás
      const at = v.ataque, bomba = at && at.def.tipo === 'bomba_gigante', lancando = bomba || s.morteiro > 0, m = this.morteiro;
      if (bomba) s.lancaMorteiro = grausRad(at.def.anguloLancamento);
      const lanca = s.lancaMorteiro || m.lanca;
      if (s.dirMorteiro !== v.direcao) { if (s.dirMorteiro && s.elevacao !== undefined) { s.elevacao = Math.PI - s.elevacao; s.ladoMorteiro *= -1; } s.dirMorteiro = v.direcao; }   // o chefe virou: o tubo continua apontando para o mesmo lado
      // desconta a inclinação do chefe na ladeira: no mundo o tubo fica no ângulo exato do lançamento
      const alvo = (lancando ? (s.ladoMorteiro === -1 ? Math.PI - lanca : lanca) : m.descanso) - v.direcao * v.angulo;
      if (s.elevacao === undefined) s.elevacao = m.descanso;
      s.elevacao += limitar(alvo - s.elevacao, -GIRO_MORTEIRO * dt, GIRO_MORTEIRO * dt);
    }
    s.invocar = Math.max(0, s.invocar - dt / an.tempoNicho);
    s.olho -= dt;
    if (s.olho < -an.tempoPiscada) s.olho = an.piscarOlhos[0] + Math.random() * (an.piscarOlhos[1] - an.piscarOlhos[0]);
    // distância andada para a frente (gira rodas e corre a esteira)
    s.distancia += v.vx * v.direcao * dt;
    s.clarao = Math.max(0, (s.clarao || 0) - dt);
  }

  // Um tiro saiu: o canhão da vez recua e clareia; o próximo tiro sai do outro.
  marcarTiro(v) {
    const s = v.anim;
    if (s.recuos === undefined) this.atualizar(v, 0);
    const c = this.atiram[s.canoTiro % this.atiram.length];
    if (!c) return;
    s.recuos[c.i] = 1;
    s.claroes[c.i] = this.an.clarao;
    s.canoTiro = (s.canoTiro + 1) % this.atiram.length;
  }

  marcarMorteiro(v, qual = 0) { v.anim.morteiro = 1; v.anim.tubo = qual; v.anim.claraoMorteiro = this.an.clarao * 1.5; }
  marcarInvocar(v) { v.anim.invocar = 1; }

  // Ângulo de desenho do cano i (sistema do casco): segue a mira só alguns graus.
  anguloCano(v, c) {
    const g = this.an.giroCanhao, baixo = grausRad(g.length ? g[0] : g), cima = grausRad(g.length ? g[1] : g);
    return c.a0 + limitar((v.anguloCano || 0) - c.a0, -baixo, cima);
  }

  // Boca do canhão que atira na próxima vez, no sistema do casco (com o giro leve e o coice).
  bocaCanhao(v, saida) {
    const s = v.anim, c = this.atiram[(s.canoTiro || 0) % this.atiram.length];
    if (!c) { saida.x = 0; saida.y = 0; return saida; }
    const a = this.anguloCano(v, c);
    saida.x = c.pl.x + Math.cos(a) * c.comp;
    saida.y = c.pl.y + Math.sin(a) * c.comp;
    return saida;
  }

  // Boca do morteiro no sistema do casco (as bombas gigantes saem daqui); qual = número da bomba.
  bocaMorteiro(saida, qual = 0, v = null) {
    const m = this.morteiro, b = m.bocas[qual % m.bocas.length], q = this.pontoMorteiro(v, b.px, b.py, PA, b.t), l = this.local(q.x, q.y);
    saida.x = l.x; saida.y = l.y; saida.angulo = this.anguloTubo(v);
    return saida;
  }
  // MORTEIRO VIRADO PARA O ALVO: na arte ele aponta para trás. O jogo espelha cada tubo no pivô dele e o levanta até o
  // ângulo do lançamento: a bomba sai da boca, na direção em que o tubo aponta.
  // elevação = radianos acima da horizontal, para a FRENTE do chefe (mais de 90 graus = para trás).
  anguloTubo(v) { return this.morteiro.fixo ? this.morteiro.tubos[0].elev0 : Math.PI - this.elevacao(v); }
  elevacao(v) { const m = this.morteiro; return v && v.anim && v.anim.elevacao !== undefined ? v.anim.elevacao : m.descanso; }
  // fixo (artes de reserva do laboratório, com o berço pintado no casco): fica como na pintura e a bomba sai dali.
  get tuboGira() { return !!this.morteiro && !this.morteiro.fixo; }
  giroMorteiro(v, t = 0) { return this.elevacao(v) - this.morteiro.tubos[t].elev0; }
  pontoMorteiro(v, px, py, saida, t = 0) {
    if (this.morteiro.fixo) { saida.x = px; saida.y = py; return saida; }
    const { pivo: p, em } = this.morteiro.tubos[t], a = this.giroMorteiro(v, t), c = Math.cos(a), s = Math.sin(a), x = p[0] - px, y = py - p[1];
    saida.x = em[0] + x * c - y * s; saida.y = em[1] + x * s + y * c; return saida;
  }
  parteMorteiro(ctx, v, folha, q, dx, dy, t) {
    if (this.morteiro.fixo) { parte(ctx, this, folha, q, dx, dy); return; }
    const { pivo: p, em } = this.morteiro.tubos[t]; ctx.save(); ctx.translate(em[0] + dx, em[1] + dy); ctx.rotate(this.giroMorteiro(v, t)); ctx.scale(-1, 1); ctx.translate(-p[0], -p[1]);
    parte(ctx, this, folha, q, 0, 0); ctx.restore();
  }
  // Silhueta vermelha dos tubos já sem o que o casco repete (a cor não dobra). Só é refeita quando eles giram ou um se solta.
  tintaDosTubos(v, fora) {
    const M = this.morteiro, d = this.d.morteiro, k = this.k, q = this.q.tinta;
    let T = this.tintaTubos;
    if (!T) {
      const r = Math.hypot(d.atlas[2], d.atlas[3]) + 4, xs = M.tubos.map((t) => t.em[0]), ys = M.tubos.map((t) => t.em[1]), x = Math.min(...xs) - r, y = Math.min(...ys) - r;
      const c = document.createElement('canvas'); c.width = Math.ceil((Math.max(...xs) + r - x) * k); c.height = Math.ceil((Math.max(...ys) + r - y) * k);
      T = this.tintaTubos = { canvas: c, g: c.getContext('2d'), x, y, w: c.width / k, h: c.height / k, el: NaN, solta: -1 };
    }
    const el = Math.round(this.elevacao(v) * 150); let solta = 0;
    for (let i = 0; i < M.tubos.length; i++) if (fora['m' + i]) solta |= 1 << i;
    if (el === T.el && solta === T.solta) return T;
    T.el = el; T.solta = solta;
    const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, T.canvas.width, T.canvas.height); g.setTransform(k, 0, 0, k, -T.x * k, -T.y * k);
    for (let i = M.tubos.length - 1; i >= 0; i--) if (!(solta & 1 << i)) this.parteMorteiro(g, v, this.folha, q.tubos[i], 0, 0, i);
    g.globalCompositeOperation = 'destination-out'; parte(g, this, this.folha, q.cima, 0, 0); g.globalCompositeOperation = 'source-over';
    return T;
  }

  // v0.16.3: o jogo pede o escapamento por aqui (nos tanques pintados ele vem da arte)
  escapeAtual() { return this.escape; }
  escapeFumaca() { const l = this.escapes; return l.length > 1 ? l[this.vezEscape = (this.vezEscape + 1) % l.length] : this.escape; }
  pontoNoMundo(v, p, saida) {
    const a = v.angulo, ca = Math.cos(a), sa = Math.sin(a), lx = p.x * v.direcao;
    saida.x = v.x + lx * ca - p.y * sa;
    saida.y = v.y + lx * sa + p.y * ca;
    return saida;
  }

  // ---------------------------------------------------------- destruição
  // Partes inteiras que se soltam uma a uma enquanto o chefe explode, na ordem do show:
  // canhões e morteiro entremeados com as rodas e torrinhas. Depois de solta, a parte
  // some do desenho (v.anim.fora).
  partesSoltas(cfg) {
    const grandes = this.canhoes.map((c) => 'c' + c.i), pequenas = [];
    if (this.d.morteiro) this.morteiro.tubos.forEach((t, i) => grandes.push('m' + i));
    (this.d.nichos || []).forEach((n, i) => pequenas.push('n' + i));
    (this.d.rodas || []).slice(0, cfg.rodas).forEach((r, i) => pequenas.push('r' + i));
    const l = [], passo = Math.max(1, Math.round(pequenas.length / (grandes.length + 1)));
    while (grandes.length || pequenas.length) {
      l.push(...pequenas.splice(0, passo));
      if (grandes.length) l.push(grandes.shift());
    }
    return l;
  }

  // Figura de uma parte (q = peça da folha), para os destroços.
  figuraParte(id, q) {
    if (!this.figuras) this.figuras = new Map();
    if (!this.figuras.has(id)) this.figuras.set(id, figura(this.folha, q.x, q.y, q.w, q.h, this.e / this.k));
    return this.figuras.get(id);
  }

  // Uma parte como destroço { nome, fig, x, y, ang, sx, modo }, no lugar em que está agora.
  soltarParte(v, id) {
    if (!this.preparar()) return null;
    const d = this.d, q = this.q, i = +id.slice(1), l = [];
    const qp = id[0] === 'c' ? q.canos[i] : id[0] === 'm' ? q.tubos[i] : id[0] === 'n' ? q.nichos[i] : q.rodas[i];
    const p = id[0] === 'c' ? this.canhoes[i] : id[0] === 'm' ? d.morteiro : id[0] === 'n' ? d.nichos[i] : d.rodas[i];
    const em = id[0] === 'r' ? [p.x - p.atlas[2] / 2, p.y - p.atlas[3] / 2] : p.em;
    const meio = [em[0] + p.atlas[2] / 2, em[1] + p.atlas[3] / 2];
    if (id[0] === 'm' && this.tuboGira) {   // o tubo está espelhado e girado no pivô: cai do jeito que estava
      const b = this.pontoMorteiro(v, qp.ox + qp.sw / 2, qp.oy + qp.sh / 2, PA, i), o = this.pontoNoMundo(v, this.local(b.x, b.y), { x: 0, y: 0 });
      soltaDe(l, id, this.figuraParte(id, qp), o.x, o.y, v.angulo + v.direcao * this.giroMorteiro(v, i), v.direcao, 0);
      return l[0] || null;
    }
    const c = this.pontoNoMundo(v, this.local(meio[0], meio[1]), { x: 0, y: 0 });
    // a imagem olha para a esquerda: o espelho é o contrário da direção
    const giro = id[0] === 'c' ? v.direcao * (this.anguloCano(v, p) - p.a0) : 0;
    soltaDe(l, id, this.figuraParte(id, qp), c.x, c.y, v.angulo + giro, -v.direcao, id[0] === 'r' ? REDONDO : 0);
    return l[0] || null;
  }

  // O que sobrou para a explosão final: o corpo em pedaços + as partes ainda presas.
  pecasDoVeiculo(v, cfg) {
    if (!this.preparar()) return [];
    const l = [], R = resolucao(), fora = (v.anim && v.anim.fora) || {};
    for (const [id, p, col, lin] of [['cima', this.d.cima, cfg.pedacos[0], cfg.pedacos[1]], ['baixo', this.d.baixo, cfg.pedacos[0], 1]]) {
      if (!p) continue;
      const c = this.pontoNoMundo(v, this.local(p.em[0] + p.atlas[2] / 2, p.em[1] + p.atlas[3] / 2), { x: 0, y: 0 });
      for (const f of quebrar(this.figuraParte(id, this.q[id]), col, lin, R, 11)) soltaDe(l, 'casco', f, c.x, c.y, v.angulo, -v.direcao);
    }
    for (const id of this.partesSoltas(cfg)) { if (fora[id]) continue; const s = this.soltarParte(v, id); if (s) l.push(s); }
    return l;
  }

  // ---------------------------------------------------------- desenho
  desenhar(ctx, v, tempo, corDano) {
    if (!this.pronto && !this.preparar()) return;
    const furia = v.estagio > 0 ? this.an.furia : null;
    if (furia && TINTA && furia.tinta > 0 && !this.q.tinta) this.montarFolha();   // a tinta foi ligada depois
    const d = this.d, s = v.anim, an = this.an, e = this.e;
    if (s.recuos === undefined) this.atualizar(v, 0);
    const pd = v.ficha.piscarDano, pisca = v.piscar > 0 && corDano;
    const alfaDano = pd ? pd.intensidade : 0.45, folha = pisca ? this.tingida(corDano, alfaDano) : DIRETO ? null : this.folha;
    const pulso = furia ? 0.5 + 0.5 * Math.sin(tempo * furia.pulso * Math.PI * 2 / 2) : 0;

    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(v.angulo);
    ctx.scale(v.direcao, 1);
    // sistema do casco -> pixels da imagem
    ctx.translate(d.origemX * e, this.yChao + d.chao * e);
    ctx.scale(-e, -e);

    if (furia && this.aura && AURA) {
      ctx.globalAlpha = furia.aura * (0.55 + 0.45 * pulso);
      parte(ctx, this, this.folha, this.aura, 0, 0);
      ctx.globalAlpha = 1;
    }

    // balanço do casco: andando (seno) + vibração parado; px para baixo = positivo
    const vel = Math.min(1, Math.abs(v.vx) / 3);
    const bal = ((an.balanco * vel) * Math.sin(tempo * an.frequencia + this.hw) + an.balancoParado * Math.sin(tempo * 41)) / e;

    if (pisca) { TINGE.cor = corDano; TINGE.alfa = alfaDano; }
    this.camadas(ctx, v, folha, tempo, bal, pisca ? TINGE : null);
    if (furia && furia.tinta > 0 && TINTA) {
      // tinta da fúria: silhueta vermelha lisa por cima, sem repetir o que se sobrepõe
      ctx.globalAlpha = furia.tinta * (0.4 + 0.6 * pulso);
      this.tinta(ctx, v, bal);
      ctx.globalAlpha = 1;
    }

    if (BRILHOS) {
      ctx.translate(0, bal);
      this.desenharOlhos(ctx, v, tempo, furia);
      this.desenharLuzes(ctx, v, tempo);
      this.desenharClaroes(ctx, v);
    }
    ctx.restore();
  }

  // Passada da tinta da fúria: só casco, morteiro e canos, sem os trechos escondidos (já
  // tirados na folha), para a cor não dobrar onde as peças se sobrepõem.
  tinta(ctx, v, bal) {
    const q = this.q.tinta, fora = v.anim.fora || NENHUMA;
    if (q.baixo) parte(ctx, this, this.folha, q.baixo, 0, 0);
    if (q.tubos.length) { const T = this.tintaDosTubos(v, fora); ctx.drawImage(T.canvas, T.x, T.y + bal, T.w, T.h); }
    for (let i = 0; i < this.canhoes.length; i++) {
      const c = this.canhoes[i], m = c.mantelete;
      if (fora['c' + i]) continue;
      if (m) {   // cano que entra atrás do mantelete: a tinta para na borda dele
        const n = m.length - 1, x = c.boca[0] - 60;
        ctx.save(); ctx.beginPath(); ctx.moveTo(x, m[1] - 130 + bal); ctx.lineTo(m[0], m[1] - 130 + bal);
        for (let j = 0; j < n; j += 2) ctx.lineTo(m[j], m[j + 1] + bal);
        ctx.lineTo(m[n - 1], m[n] + 130 + bal); ctx.lineTo(x, m[n] + 130 + bal); ctx.clip();
      }
      this.cano(ctx, v, c, this.folha, q.canos[i], bal);
      if (m) ctx.restore();
    }
    parte(ctx, this, this.folha, q.cima, 0, bal);
  }

  // Elos de uma ponta da esteira, um a um, pelo caminho da ficha (fase de 0 a 1 = quanto andou de um elo).
  pintarCurva(ctx, c, fase) {
    const A = PA, B = PB;
    for (let i = -1; i <= c.n; i++) {
      const s = (i + fase) * c.passo;
      c.ponto(s, A); c.ponto(s + c.passo, B);
      ctx.save();
      ctx.translate(A.x, A.y);
      ctx.rotate(Math.atan2(B.y - A.y, B.x - A.x));
      parte(ctx, this, null, this.q.elo, 0, 0);
      ctx.restore();
    }
  }

  // Parte de baixo, presa ao chassi: chapa, faixa da esteira correndo para trás (está parada em
  // relação ao chão) e rodas girando (para a frente = para a esquerda na imagem = anti-horário).
  // Com ctx em pixels da imagem.
  pintarRodagem(ctx, s, folha) {
    const d = this.d, q = this.q, distPx = s.distancia / this.e, fora = s.fora || NENHUMA, k = this.k, im = this.img.img;
    if (d.volta) this.pintarVolta(ctx, distPx, folha);
    if (q.baixo) parte(ctx, this, folha, q.baixo, 0, 0);
    for (let i = 0; i < q.esteiras.length; i++) {
      const t = q.esteiras[i], p = t.passo, anda = ((distPx % p) + p) % p, ini = anda ? p - anda : 0;
      if (folha) ctx.drawImage(folha, t.x + ini * k, t.y, t.sw * k, t.h, t.ox, t.oy, t.sw, t.dh);
      else {
        const a = t.p.atlas, w = a[2], h = a[3];
        if (w - anda > 0) ctx.drawImage(im, a[0], a[1], w - anda, h, t.ox + anda, t.oy, w - anda, h);
        if (w - ini > 0) ctx.drawImage(im, a[0] + ini, a[1], w - ini, h, t.ox, t.oy, w - ini, h);
      }
    }
    const rodas = d.rodas || VAZIA;
    for (let i = 0; i < rodas.length; i++) {
      if (rodas[i].ponta || (s.fora && fora['r' + i])) continue;
      this.girar(ctx, rodas[i], q.rodas[i], -distPx / rodas[i].r, folha);
    }
  }

  girar(ctx, r, o, ang, folha) {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(ang);
    parte(ctx, this, folha, o, 0, 0);
    ctx.restore();
  }

  // Esteira em volta inteira (d.volta), as sombras de trás e as rodas das pontas. Ordem: sombra, dentes da
  // roda motriz, elos, discos das pontas (tampam os dentes dos elos por dentro) e a fita de baixo.
  pintarVolta(ctx, distPx, folha) {
    const d = this.d, q = this.q, vt = d.volta, p = vt.passo, solta = ((distPx % p) + p) % p, fase = Math.floor(solta / p * vt.fases), anda = folha ? fase / vt.fases * p : solta;
    ctx.fillStyle = vt.corSombra;
    for (const s of vt.sombras) { poligono(ctx, s); ctx.fill(); }
    const reta = (t, ang) => {   // t = [x do primeiro pino, y, elos]
      const f = q.fita, a = f.p.atlas, ini = anda ? p - anda : 0, w = t[2] * p;
      ctx.save();
      ctx.translate(t[0], t[1]);
      if (ang) ctx.rotate(ang);
      if (folha) ctx.drawImage(folha, f.x + ini * this.k, f.y, w * this.k, f.h, f.ox, f.oy, w, f.dh);
      else ctx.drawImage(this.img.img, a[0] + ini, a[1], w, a[3], f.ox, f.oy, w, a[3]);
      ctx.restore();
    };
    reta(vt.cima, Math.PI);
    const pontas = d.rodas;
    for (let i = 0; i < pontas.length; i++) if (pontas[i].dentes) this.girar(ctx, pontas[i], q.dentes, -distPx / (pontas[i].r + 7), folha);
    for (let i = 0; i < this.curvas.length; i++) {
      if (folha) parte(ctx, this, folha, q.curvas[i][fase], 0, 0);
      else this.pintarCurva(ctx, this.curvas[i], anda / p);
    }
    for (let i = 0; i < pontas.length; i++) if (pontas[i].ponta) this.girar(ctx, pontas[i], q.rodas[i], -distPx / (pontas[i].r + 7), folha);
    reta(vt.baixo, 0);
  }

  // Todas as partes (uma passada). bal = balanço do casco em px; folha = normal, piscando ou null (<img>).
  camadas(ctx, v, folha, tempo, bal, pisca) {
    const d = this.d, q = this.q, s = v.anim, fora = s.fora || NENHUMA;   // fora: partes que já voaram (chefe morrendo)
    const b = this.caixaBaixo;
    if (q.atras) parte(ctx, this, folha, q.atras, 0, bal);
    if (b && !folha) this.pintarRodagem(ctx, s, null);
    else if (b) {
      const r = this.rodagem, k = this.k, soltas = s.fora ? Object.keys(fora).length : 0;
      if (r.precisa((pisca ? 'p' : 'n') + soltas, tempo, s.distancia, 0)) {
        const g = r.abrir(Math.ceil((b[2] - b[0]) * k) + 2, Math.ceil((b[3] - b[1]) * k) + 2);
        g.setTransform(k, 0, 0, k, 1 - b[0] * k, 1 - b[1] * k);
        const tingir = pisca && d.volta;
        this.pintarRodagem(g, s, tingir ? this.folha : folha);
        if (tingir) {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.globalCompositeOperation = 'source-atop'; g.globalAlpha = pisca.alfa; g.fillStyle = pisca.cor;
          g.fillRect(0, 0, r.canvas.width, r.canvas.height);
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        }
      }
      const c = r.canvas;
      ctx.drawImage(c, b[0] - 1 / k, b[1] - 1 / k, c.width / k, c.height / k);
    }
    // canhões e morteiro atrás do casco (o mantelete e o suporte escondem a emenda); tudo balança com o casco
    for (let i = 0; i < this.canhoes.length; i++) if (this.canhoes[i].porCima) continue; else if (s.fora && fora['c' + i]) this.toco(ctx, this.canhoes[i], folha, q.canos[i], q.fundos[i], bal); else { if (q.fundos[i]) parte(ctx, this, folha, q.fundos[i], 0, bal); this.cano(ctx, v, this.canhoes[i], folha, q.canos[i], bal); }
    const m = d.morteiro, meio = m && m.frente;   // frente: o tubo fica entre os dois suportes
    if (meio) parte(ctx, this, folha, q.cima, 0, bal);
    if (m) {
      const k = s.morteiro || 0, coice = Math.sin(Math.min(1, k) * Math.PI) * this.an.coiceMorteiro / this.e;
      const el = this.morteiro.fixo ? Math.PI - this.morteiro.tubos[0].elev0 : this.elevacao(v), M = this.morteiro, atira = M.bocas[(s.tubo || 0) % M.bocas.length].t;   // o coice é só do tubo que atirou
      for (let i = M.tubos.length - 1; i >= 0; i--) { if (fora['m' + i]) continue; const r = i === atira ? coice : 0; this.parteMorteiro(ctx, v, folha, q.tubos[i], Math.cos(el) * r, Math.sin(el) * r + bal, i); }
    }
    parte(ctx, this, folha, meio ? q.suporte : q.cima, 0, bal);
    for (let i = 0; i < this.canhoes.length; i++) {   // canhão por fora do mantelete: o cano e, por cima, a luva
      const c = this.canhoes[i];
      if (!c.porCima || (s.fora && fora['c' + i])) continue;
      this.cano(ctx, v, c, folha, q.canos[i], bal);
      if (q.luvas[i]) this.cano(ctx, v, c, folha, q.luvas[i], bal, 0);
    }
    if (d.olho && v.olho > 0) parte(ctx, this, folha || this.folha, q.olho[Math.max(1, Math.round(v.olho * QUADROS_OLHO)) - 1], 0, bal);
    // torrinhas dos nichos: saem e voltam ao invocar
    const nichos = d.nichos || VAZIA, kn = s.invocar > 0 ? Math.sin(Math.PI * (1 - s.invocar)) : 0;
    for (let i = 0; i < nichos.length; i++) {
      if (s.fora && fora['n' + i]) continue;
      const n = nichos[i];
      parte(ctx, this, folha, q.nichos[i], n.direcao[0] * n.sair * kn, n.direcao[1] * n.sair * kn + bal);
    }
  }

  // Um cano (o = a peça da folha): giro leve em volta do pivô e coice para trás (recua: 0 = só gira).
  cano(ctx, v, c, folha, o, bal, recua = 1) {
    const a = this.anguloCano(v, c) - c.a0;   // no sistema do casco (+ = para cima)
    const rec = recua * v.anim.recuos[c.i] * this.an.coice / this.e;
    const ux = (c.pivo[0] - c.boca[0]), uy = (c.pivo[1] - c.boca[1]), L = Math.hypot(ux, uy) || 1;
    ctx.save();
    ctx.translate(c.pivo[0], c.pivo[1] + bal);
    ctx.rotate(a);           // pixels da imagem: + gira a boca (à esquerda) para cima
    parte(ctx, this, folha, o, -c.pivo[0] + ux / L * rec, -c.pivo[1] + uy / L * rec);
    ctx.restore();
  }

  // Cano que já voou (destruição): a raiz dele continua tampando a boca do mantelete.
  toco(ctx, c, folha, o, fundo, bal) {
    if (!c.mantelete) return;
    if (fundo) parte(ctx, this, folha, fundo, 0, bal);
    const x = c.mantelete[0] - 6, corta = x - o.ox, l = o.sw - corta;
    if (folha) ctx.drawImage(folha, o.x + corta * this.k, o.y, l * this.k, o.h, x, o.oy + bal, l, o.dh);
    else ctx.drawImage(this.img.img, o.p.atlas[0] + corta, o.p.atlas[1], l, o.sh, x, o.oy + bal, l, o.sh);
  }

  desenharOlhos(ctx, v, tempo, furia) {
    const d = this.d, s = v.anim, an = this.an;
    if (d.olho && v.olho > 0.5 && v.vivo) {   // olho aberto: brilho pulsando, para chamar a atenção
      const o = d.olho, b = brilho(o.cor, false), R = o.raio * (1.25 + 0.25 * Math.sin(tempo * 9));
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + 0.25 * Math.sin(tempo * 9);
      ctx.drawImage(b.canvas, b.x, b.y, b.w, b.h, o.vidro[0] - R, o.vidro[1] - R, R * 2, R * 2);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    if (!d.olhos) return;
    const fechado = s.olho < 0;
    if (fechado && d.palpebra) {
      const [x0, y0, x1, y1] = d.palpebra;
      ctx.fillStyle = d.corPalpebra || '#555';
      ctx.beginPath();
      const r = (y1 - y0) / 2;
      ctx.moveTo(x0 + r, y0); ctx.lineTo(x1 - r, y0); ctx.arc(x1 - r, y0 + r, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(x0 + r, y1); ctx.arc(x0 + r, y0 + r, r, Math.PI / 2, Math.PI * 1.5);
      ctx.fill();
      if (!this.olhoSolto) return;
    }
    const k = 0.6 + 0.4 * Math.sin(tempo * (furia ? 9 : 3));
    const spr = brilho(d.corOlhos || '#ff4030', true);   // pré-desenhado (sem gradiente por quadro)
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = k;
    for (const o of d.olhos) {
      if (fechado && d.palpebra && !o.semPalpebra) continue;   // a pálpebra é só do robô
      const R = o.r * (1.5 + an.brilhoOlhos * k);
      ctx.drawImage(spr.canvas, spr.x, spr.y, spr.w, spr.h, o.x - R, o.y - R, R * 2, R * 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  // Luzes de alerta: primeiro as apagadas (escurecem a lâmpada), depois todas as acesas num bloco só
  // (uma troca de modo de mistura).
  desenharLuzes(ctx, v, tempo) {
    const lista = this.d.luzes;
    if (!lista) return;
    const furia = v.estagio > 0 ? 2 : 1;
    let acesas = false;
    for (const l of lista) {
      if (l.cano !== undefined) { this.luzDoCano(ctx, v, l, tempo, furia); l.k = 0; continue; }
      const k = l.piscar ? 0.5 + 0.5 * Math.sin((tempo * l.piscar * furia + (l.fase || 0)) * Math.PI * 2) : 1;
      l.k = k;
      if (k >= 0.35) { acesas = true; continue; }
      ctx.globalAlpha = 0.55 * (1 - k / 0.35);
      ctx.fillStyle = '#2a0c08';
      ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2); ctx.fill();
    }
    if (acesas) {
      ctx.globalCompositeOperation = 'lighter';
      for (const l of lista) {
        if (l.k < 0.35) continue;
        const R = l.r * (2.2 + 1.4 * l.k), b = brilho(l.cor, false);
        ctx.globalAlpha = l.k;
        ctx.drawImage(b.canvas, b.x, b.y, b.w, b.h, l.x - R, l.y - R, R * 2, R * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
  }

  // Luz presa a um canhão (bobina do Mamute): UM brilho oval, no lugar em que o cano está agora.
  luzDoCano(ctx, v, l, tempo, furia) {
    const c = this.canhoes[l.cano], s = v.anim;
    if (!c || (s.fora && s.fora['c' + l.cano])) return;
    const a = this.anguloCano(v, c) - c.a0, ca = Math.cos(a), sa = Math.sin(a), b = brilho(l.cor, false);
    const dx = l.x - c.pivo[0] + s.recuos[l.cano] * this.an.coice / this.e, dy = l.y - c.pivo[1];
    ctx.save();
    ctx.translate(c.pivo[0] + dx * ca - dy * sa, c.pivo[1] + dx * sa + dy * ca);
    ctx.rotate(a);
    ctx.globalAlpha = l.minimo + (l.maximo - l.minimo) * (0.5 + 0.5 * Math.sin(tempo * l.piscar * furia * Math.PI * 2));
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(b.canvas, b.x, b.y, b.w, b.h, -l.rx, -l.ry, l.rx * 2, l.ry * 2);
    ctx.restore();
  }

  // Clarão nas bocas: canhões (a cada tiro) e morteiro (ao lançar).
  desenharClaroes(ctx, v) {
    const s = v.anim, an = this.an, raio = an.tamanhoClarao / this.e;
    for (const c of this.canhoes) {
      const t = s.claroes[c.i];
      if (t <= 0) continue;
      const a = this.anguloCano(v, c) - c.a0;
      const ca = Math.cos(a), sa = Math.sin(a), bx = c.boca[0] - c.pivo[0], by = c.boca[1] - c.pivo[1];
      const x = c.pivo[0] + bx * ca - by * sa, y = c.pivo[1] + bx * sa + by * ca;
      const dir = Math.atan2(c.boca[1] - c.pivo[1], c.boca[0] - c.pivo[0]) + a;
      clarao(ctx, x, y, dir, raio * (0.6 + 0.6 * t / an.clarao), Math.min(1, t / an.clarao * 1.6));
    }
    const m = this.d.morteiro;
    if (m && s.claraoMorteiro > 0) {
      const t = s.claraoMorteiro / (an.clarao * 1.5), b = this.morteiro.bocas[(s.tubo || 0) % this.morteiro.bocas.length];
      const o = this.pontoMorteiro(v, b.px, b.py, PA, b.t);
      clarao(ctx, o.x, o.y, this.morteiro.fixo ? -this.morteiro.tubos[0].elev0 : Math.PI + this.elevacao(v), raio * (0.7 + 0.7 * t), Math.min(1, t * 1.6));
    }
  }
}

// Tentáculo: fatias da imagem reta ao longo da curva. L = lista de fatias { x, y, a } (o começo de cada uma, no mundo, e
// para onde ela aponta), de "de" até "ate". lado = 1 quando a ponta vai para a direita. Cada fatia leva um pedaço da
// vizinha da frente ("sobra"), que fica por baixo dela: na curva não aparece fresta.
export function desenharTentaculo(ctx, arte, L, de, ate, lado, pisca, sobra) {
  if (!arte.pronto && !arte.preparar()) return;
  const t = arte.d.tentaculo, q = arte.q.tentaculo, k = arte.k, e = arte.e, folha = pisca ? arte.tingida(pisca.cor, pisca.alfa) : arte.folha, C = t.cortes;
  for (let i = de; i < ate; i++) {
    const p = L[i], larg = C[i + 1] - C[i], w = Math.min(q.sw - C[i], larg + (i < ate - 1 || ate < C.length - 1 ? larg * sobra : 0));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.a);
    ctx.scale(e, -e * lado);
    ctx.drawImage(folha, q.x + C[i] * k, q.y, w * k, q.h, 0, -t.eixo, w, q.dh);
    ctx.restore();
  }
}

// Clarão de tiro em (x, y) apontando para "ang" (pixels da imagem): figura pronta no atlas.
const R_CLARAO = 96, CL = { x0: -0.15, x1: 1.35, y: 1.0 };   // raio de desenho e caixa (em raios)
let figuraClarao = null;
function clarao(ctx, x, y, ang, r, alfa) {
  if (!figuraClarao) {
    const R = R_CLARAO;
    figuraClarao = guardar(preRenderizar((CL.x1 - CL.x0) * R, CL.y * 2 * R, (g) => {
      g.translate(-CL.x0 * R, CL.y * R);
      const gr = g.createRadialGradient(R * 0.3, 0, 0, R * 0.3, 0, R);
      gr.addColorStop(0, 'rgba(255,250,215,1)');
      gr.addColorStop(0.35, 'rgba(255,200,70,0.9)');
      gr.addColorStop(1, 'rgba(255,110,20,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(-R * 0.1, 0);
      for (let i = 0; i <= 10; i++) {
        const t = i / 10, aa = (t - 0.5) * 1.6, rr = (i % 2 ? 0.55 : 1) * R * 1.3;
        g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
      }
      g.closePath();
      g.fill();
    }));
  }
  const f = figuraClarao;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.globalAlpha = alfa;
  ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(f.canvas, f.x, f.y, f.w, f.h, CL.x0 * r, -CL.y * r, (CL.x1 - CL.x0) * r, CL.y * 2 * r);
  ctx.restore();
}

// O atlas foi refeito (resolução nova): brilhos e clarão também precisam ser.
export function limparFigurasChefe() { brilhos.clear(); figuraClarao = null; }
aoLimparGraficos(() => limparFigurasChefe());

// Brilho redondo pré-desenhado por cor (olhos: miolo claro; luzes: cor lisa).
const brilhos = new Map();
export function brilho(cor, olho) {
  const chave = cor + (olho ? '|o' : '|l');
  let c = brilhos.get(chave);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, olho ? 0 : 3, 32, 32, 32);
  if (olho) { gr.addColorStop(0, 'rgba(255,240,220,0.55)'); gr.addColorStop(0.35, hexAlfa(cor, 0.5)); }
  else gr.addColorStop(0, hexAlfa(cor, 0.75));
  gr.addColorStop(1, hexAlfa(cor, 0));
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  c = guardar(c);
  brilhos.set(chave, c);
  return c;
}

function hexAlfa(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
}
